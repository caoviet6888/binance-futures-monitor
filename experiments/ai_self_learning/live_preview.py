"""Read-only provisional intrabar radar. Never routes orders or scores partial candles as trained data."""
import argparse,json,time
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import urlencode
from history import INTERVALS
from patterns import describe
from train import extract
from scoring import score

def preview(symbol,interval):
    url="https://fapi.binance.com/fapi/v1/klines?"+urlencode(dict(symbol=symbol,interval=interval,limit=121))
    with urlopen(url,timeout=15) as f: rows=json.load(f)
    now=int(time.time()*1000)
    if len(rows)<121: raise ValueError("Insufficient candles")
    live=rows[-1]; closed=rows[-121:-1]
    if not int(live[0])<=now<=int(live[6]): raise ValueError("No current candle")
    if any(int(b[0])-int(a[0])!=INTERVALS[interval] for a,b in zip(rows,rows[1:])): raise ValueError("Candle gap")
    elapsed=max(0,min(1,(now-int(live[0]))/INTERVALS[interval]))
    w=closed[-119:]+[live]
    vol=float(live[5]); baseline=sum(float(r[5]) for r in closed[-20:])/20
    flow=(2*float(live[9])-vol)/vol if vol else 0
    return dict(symbol=symbol,interval=interval,open_time=int(live[0]),observed_at=now,elapsed=elapsed,price=float(live[4]),volume_ratio=vol/baseline if baseline else None,taker_delta_ratio=flow,closed_features=extract(closed),preview_features=extract(w),patterns={name:describe(w,d) for name,d in (("LONG",1),("SHORT",-1))},components={name:score(w,d)["components"] for name,d in (("LONG",1),("SHORT",-1))},status="provisional",score=None,execution="disabled")

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--group",default="SEED")
    p.add_argument("--out",required=True)
    a=p.parse_args()
    groups=json.loads(Path(__file__).with_name("universe.json").read_text())["groups"]
    if a.group!="ALL" and a.group not in groups: p.error("Unknown group")
    symbols=list(dict.fromkeys(s for g in (groups.values() if a.group=="ALL" else [groups[a.group]]) for s in g))
    items=[]
    for symbol in symbols:
        for interval in ("15m","30m","1h","4h"):
            try: items.append(preview(symbol,interval))
            except Exception as e: items.append(dict(symbol=symbol,interval=interval,status="data_error",error=str(e)))
            time.sleep(.25)
    Path(a.out).write_text(json.dumps(dict(mode="intrabar_research",items=items),indent=2))
if __name__=="__main__": main()
