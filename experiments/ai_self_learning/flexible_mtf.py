"""Matched causal multiframe comparison; structural outcome research."""
import argparse,json,math,bisect
from pathlib import Path
from history import fetch,INTERVALS
from flexible_bottom import detect
from wave_multiscale_train import model
FRAMES=("15m","30m","1h","4h")
def context(rows):
    peak=low=prev=float(rows[0][4]);var=1e-6;pressure=0.;out=[]
    for r in rows:
        p=float(r[4]);v=float(r[5]);flow=2*float(r[9])/v-1 if v>0 else 0.;ret=math.log(p/prev);s=max(1e-5,math.sqrt(var))
        peak=max(peak,p);low=min(low,p);pressure=.3*flow+.7*pressure
        if math.log(p/low)>4*s:peak=p;low=p
        out.append(dict(depth=math.log(peak/p)/s,rebound=math.log(p/low)/s,flow=pressure,return_z=ret/s))
        var=.98*var+.02*ret*ret;prev=p
    return out
def collect(symbol,end):
    data={};ctx={};times={}
    for tf in FRAMES:
        rows=sorted((r for r in fetch("usdm",symbol,tf,end-365*86400000,end) if int(r[6])<end),key=lambda r:int(r[0]))
        if len(rows)<300 or any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("history gap "+tf)
        data[tf]=rows;ctx[tf]=context(rows);times[tf]=[int(r[6]) for r in rows]
    rows=data["15m"];out=[];seen=set()
    for e in detect(rows):
        i=bisect.bisect_left(times["15m"],e["t"])
        if i<100 or i+1>=len(rows) or e["start"] in seen:continue
        seen.add(e["start"]);f=dict(e["features"]);ok=True
        for tf in FRAMES:
            j=bisect.bisect_right(times[tf],e["t"])-1
            if j<100 or e["t"]-times[tf][j]>=INTERVALS[tf]:ok=False;break
            f.update({tf+"_"+k:v for k,v in ctx[tf][j].items()})
        if not ok:continue
        start=bisect.bisect_left(times["15m"],e["start"]);low=min(float(r[3]) for r in rows[start:i+1]);peak=max(float(r[2]) for r in rows[start:i+1]);entry=float(rows[i+1][1]);span=max(peak-low,entry*.001)
        target=entry+span;stop=low-span*.1
        if stop>=entry:continue
        for r in rows[i+1:]:
            h,l=map(float,r[2:4])
            if l<=stop or h>=target:
                if not (l<=stop and h>=target):out.append(dict(e,symbol=symbol,features=f,y=int(h>=target),end=int(r[6])))
                break
    return out
def compare(rows,end):
    cut=end-int(365*.35*86400000);tr=[r for r in rows if r["end"]<cut];te=[r for r in rows if r["start"]>=cut]
    if len(tr)<100 or len(te)<60 or len({r["y"] for r in tr})<2:return dict(status="insufficient",train=len(tr),test=len(te))
    keys=list(tr[0]["features"]);single=[k for k in keys if not any(k.startswith(tf+"_") for tf in FRAMES)]
    p=sum(r["y"] for r in tr)/len(tr);base=sum((p-r["y"])**2 for r in te)/len(te)
    return dict(status="research_only",train=len(tr),test=len(te),positives=sum(r["y"] for r in te),baseline=base,single=model(tr,te,single),multiframe=model(tr,te,keys),execution="disabled",note="Variable duration first barrier structural proxy; unresolved and ambiguous excluded; not PnL.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol");p.add_argument("--input");p.add_argument("--end",type=int,required=True);p.add_argument("--out",required=True);a=p.parse_args()
    if a.symbol:r=collect(a.symbol,a.end)
    else:
        files=list(Path(a.input).rglob("samples.json"));assert len(files)==16
        r=compare([x for f in files for x in json.loads(f.read_text())],a.end);print(json.dumps(r))
    Path(a.out).write_text(json.dumps(r))
