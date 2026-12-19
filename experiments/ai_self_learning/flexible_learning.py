import argparse,json,time
from pathlib import Path
from history import fetch,INTERVALS
from flexible_bottom import detect
from wave_multiscale_train import model
def collect(symbol,tf,end,days):
    rows=sorted((r for r in fetch("usdm",symbol,tf,end-days*86400000,end) if int(r[6])<end),key=lambda r:int(r[0]))
    if len(rows)<300 or any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("history gap")
    idx={int(r[6]):i for i,r in enumerate(rows)};seen=set();out=[]
    for e in detect(rows):
        i=idx[e["t"]]
        if e["start"] in seen or i<14 or i+12>=len(rows):continue
        seen.add(e["start"])
        atr=sum(max(float(rows[j][2])-float(rows[j][3]),abs(float(rows[j][2])-float(rows[j-1][4])),abs(float(rows[j][3])-float(rows[j-1][4]))) for j in range(i-13,i+1))/14
        if atr<=0:continue
        entry=float(rows[i+1][1]);y=0;amb=False
        for r in rows[i+1:i+13]:
            h,l,c=map(float,r[2:5])
            if l<=entry-atr:amb=h>=entry+atr;break
            if h>=entry+3*atr and c>=entry+2*atr:y=1;break
        if not amb:out.append(dict(e,symbol=symbol,y=y,end=int(rows[i+12][6])))
    return out
def pooled(rows,cut):
    tr=[r for r in rows if r["end"]<cut];te=[r for r in rows if r["start"]>=cut]
    if len(tr)<100 or len(te)<60 or len({r["y"] for r in tr})<2:return dict(status="insufficient",train=len(tr),test=len(te))
    p=sum(r["y"] for r in tr)/len(tr);m=model(tr,te,list(tr[0]["features"]));base=sum((p-r["y"])**2 for r in te)/len(te)
    return dict(status="research_only",train=len(tr),test=len(te),positives=sum(r["y"] for r in te),baseline=base,model=m,by_symbol={s:dict(n=sum(r["symbol"]==s for r in te),positives=sum(r["symbol"]==s and r["y"] for r in te)) for s in sorted({r["symbol"] for r in te})})
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol");p.add_argument("--input");p.add_argument("--out",required=True);p.add_argument("--end",type=int,required=True);a=p.parse_args()
    if a.symbol:r={tf:collect(a.symbol,tf,a.end,365) for tf in ("15m","30m","1h","4h")}
    else:
        files=list(Path(a.input).rglob("samples.json"));assert len(files)==16
        data=[json.loads(f.read_text()) for f in files];r={tf:pooled([x for d in data for x in d[tf]],a.end-int(365*.35*86400000)) for tf in ("15m","30m","1h","4h")}
        print(json.dumps(r))
    Path(a.out).write_text(json.dumps(r))
