"""Public Binance historical collector and seed similarity search; offline only."""
import argparse, json, time, math
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import urlencode
from urllib.error import HTTPError
from learner import features

INTERVALS={"15m":900000,"30m":1800000,"1h":3600000,"4h":14400000,"6h":21600000,"8h":28800000,"12h":43200000,"1d":86400000}
BASE={"spot":"https://api.binance.com/api/v3/klines","usdm":"https://fapi.binance.com/fapi/v1/klines"}

def fetch_api(market,symbol,interval,start,end):
    step=INTERVALS[interval]
    end=min(end,int(time.time()*1000))
    rows=[]
    while start<end:
        url=BASE[market]+"?"+urlencode(dict(symbol=symbol,interval=interval,startTime=start,endTime=end-1,limit=499))
        for attempt in range(4):
            try:
                with urlopen(url,timeout=25) as response: batch=json.load(response)
                break
            except HTTPError as e:
                if e.code not in (429,500,502,503,504) or attempt==3: raise
                time.sleep(max(2**attempt,int(e.headers.get("Retry-After","0"))))
        if not isinstance(batch,list): raise ValueError("Unexpected API response")
        if not batch: break
        rows.extend(r for r in batch if int(r[6])<end)
        nxt=int(batch[-1][0])+step
        if nxt<=start: raise ValueError("Pagination stalled")
        start=nxt
        time.sleep(.25)
    return sorted({int(r[0]):r for r in rows}.values(),key=lambda r:int(r[0]))

# Public historical archive, independent of trading API.
def fetch_archive(market,symbol,interval,start,end):
    import csv,io,zipfile
    from datetime import timedelta
    day=datetime.fromtimestamp(start/1000,timezone.utc).date()
    last=datetime.fromtimestamp((end-1)/1000,timezone.utc).date()
    prefix="spot" if market=="spot" else "futures/um"
    rows={}
    def load(period,stamp):
        name=f"{symbol}-{interval}-{stamp}.zip"
        url=f"https://data.binance.vision/data/{prefix}/{period}/klines/{symbol}/{interval}/{name}"
        try:
            with urlopen(url,timeout=15) as response: payload=response.read()
            with zipfile.ZipFile(io.BytesIO(payload)) as z:
                with z.open(z.namelist()[0]) as f:
                    for r in csv.reader(io.TextIOWrapper(f)):
                        if len(r)<12 or not r[0].isdigit(): continue
                        for j in (0,6):
                            t=int(r[j]); r[j]=t//1000 if t>=10**15 else t
                        if start<=r[0] and r[6]<end: rows[r[0]]=r
            return True
        except HTTPError as e:
            if e.code!=404: raise
            return False
    today=datetime.now(timezone.utc).date()
    attempted=set()
    while day<=last and day<today:
        month=day.strftime("%Y-%m")
        next_month=(day.replace(day=28)+timedelta(days=4)).replace(day=1)
        if next_month<=today and month not in attempted:
            attempted.add(month)
            if load("monthly",month):
                day=next_month
                continue
        load("daily",day.isoformat())
        day+=timedelta(days=1)
    if not rows: raise ValueError("No public archive candles available")
    return [rows[k] for k in sorted(rows)]

def fetch(market,symbol,interval,start,end):
    try:
        return fetch_api(market,symbol,interval,start,end)
    except HTTPError as e:
        if e.code not in (403,451): raise
        return fetch_archive(market,symbol,interval,start,end)

def vector(rows,i,interval):
    window=rows[i-119:i+1]
    if len(window)!=120 or any(int(b[0])-int(a[0])!=INTERVALS[interval] for a,b in zip(window,window[1:])): return None
    return features([r[1:6] for r in window])

def align(seed,rows):
    day=int(datetime.fromisoformat(seed["approximate_date"]).replace(tzinfo=timezone.utc).timestamp()*1000)
    candidates=[(abs(float(r[3])/seed["reference_low"]-1),i) for i,r in enumerate(rows) if day-86400000<=int(r[0])<day+172800000]
    if not candidates: return None
    error,i=min(candidates)
    if error>(.02 if seed["approximate_price"] else .001): return None
    x=vector(rows,i,seed["interval"])
    if x is None: return None
    return dict(seed_id=seed["id"],open_time=rows[i][0],low=rows[i][3],relative_error=error,features=x,status="candidate_requires_review")

def search(rows,interval,templates,limit=50):
    matches=[]
    for i in range(119,len(rows)):
        x=vector(rows,i,interval)
        if x is None: continue
        d=min(math.sqrt(sum(((a-b)/s)**2 for a,b,s in zip(x,t,[.05,.02,.01,.005,.01,.02,2,.02]))) for t in templates)
        matches.append(dict(open_time=rows[i][0],distance=d))
    return sorted(matches,key=lambda r:r["distance"])[:limit]

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--out",required=True)
    p.add_argument("--days",type=int,default=90)
    p.add_argument("--symbols",nargs="+",default=["BTCUSDT","ENSOUSDT"])
    a=p.parse_args()
    if not 10<=a.days<=365: p.error("days must be 10..365")
    seeds=json.loads(Path(__file__).with_name("seeds.json").read_text())["samples"]
    end=int(time.time()*1000)
    cache={}; aligned=[]; errors=[]
    for s in seeds:
        key=(s["market"],s["symbol"],s["interval"])
        try:
            if key not in cache:
                day=int(datetime.fromisoformat(s["approximate_date"]).replace(tzinfo=timezone.utc).timestamp()*1000)
                cache[key]=fetch(*key,min(end-a.days*86400000,day-7*86400000-120*INTERVALS[s["interval"]]),end)
            aligned.append(align(s,cache[key]) or dict(seed_id=s["id"],status="unmatched"))
        except Exception as e: errors.append(dict(seed_id=s["id"],error=str(e)))
    matches=[]
    for symbol in a.symbols:
        for interval in ("30m","1h","4h"):
            try:
                templates=[r["features"] for r in aligned if "features" in r and seeds[r["seed_id"]-1]["interval"]==interval]
                if not templates: continue
                rows=fetch("usdm",symbol,interval,end-a.days*86400000,end)
                matches.append(dict(symbol=symbol,interval=interval,candidates=search(rows,interval,templates)))
            except Exception as e: errors.append(dict(symbol=symbol,interval=interval,error=str(e)))
    Path(a.out).write_text(json.dumps(dict(aligned=aligned,matches=matches,errors=errors),indent=2))
if __name__=="__main__": main()
