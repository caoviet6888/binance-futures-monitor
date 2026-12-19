"""Offline early-wave research. Sample causally, group by wave at split."""
import math,json,argparse
from pathlib import Path
from wave_exhaustion import observations
from history import INTERVALS

KEYS=("depth_rank","depth_volatility","deceleration","directional_flow","flow_recovery","wave_flow","absorption_proxy","rejection","rebound_volatility")
def samples(rows,tf):
    idx={int(r[6]):i for i,r in enumerate(rows)}; step=INTERVALS[tf]; seen=set(); out=[]
    for e in observations(rows):
        if e["completed_waves"]<10:continue
        i=idx[e["observed_at"]]; rank=e["historical_rank"]
        if i<15 or i+12>=len(rows):continue
        # One observation per wave and depth band, not a fixed wave length.
        key=(e["wave_start"],e["direction"],min(4,int(rank*5)),e["status"])
        if key in seen:continue
        seen.add(key)
        if any(int(rows[j][0])-int(rows[j-1][0])!=step for j in range(i-13,i+13)):continue
        atr=sum(max(float(rows[j][2])-float(rows[j][3]),abs(float(rows[j][2])-float(rows[j-1][4])),abs(float(rows[j][3])-float(rows[j-1][4]))) for j in range(i-13,i+1))/14
        entry=float(rows[i+1][1]);d=1 if e["direction"]=="LONG" else -1
        if atr<=0 or entry<=0:continue
        y=0
        for r in rows[i+1:i+13]:
            stop=d*(float(r[3] if d==1 else r[2])-entry)<=-atr
            target=d*(float(r[2] if d==1 else r[3])-entry)>=2*atr
            if stop or target:y=int(target and not stop);break
        x=[max(-10,min(10,float(e["features"][k]))) for k in KEYS]
        out.append(dict(t=e["observed_at"],start=e["wave_start"],end=int(rows[i+12][6]),direction=e["direction"],x=x,y=y,stage=e["status"]))
    return out
def fit(rows):
    rows=sorted(rows,key=lambda r:r["t"])
    if len(rows)<200:return dict(status="insufficient_data",count=len(rows))
    cut=rows[int(.7*len(rows))]["t"]
    tr=[r for r in rows if r["end"]<cut];te=[r for r in rows if r["start"]>=cut]
    if len(tr)<100 or len(te)<60 or len({r["y"] for r in tr})<2:return dict(status="insufficient_split")
    w=[0.]*len(KEYS);b=0.
    def p(x):return 1/(1+math.exp(-max(-35,min(35,b+sum(a*c for a,c in zip(w,x))))))
    for _ in range(100):
        g=[0.]*len(w);gb=0.
        for r in tr:
            err=p(r["x"])-r["y"];gb+=err
            for j in range(len(w)):g[j]+=err*r["x"][j]
        for j in range(len(w)):w[j]-=.05*(g[j]/len(tr)+.01*w[j])
        b-=.05*gb/len(tr)
    base=sum(r["y"] for r in tr)/len(tr)
    stages={}
    for stage in ("watch","reversal_observed"):
        z=[r for r in te if r["stage"]==stage]
        stages[stage]=dict(count=len(z),success_rate=sum(r["y"] for r in z)/len(z) if z else None,brier=sum((p(r["x"])-r["y"])**2 for r in z)/len(z) if z else None)
    return dict(status="research_only",features=KEYS,weights=w,bias=b,fit_count=len(tr),test_count=len(te),brier=sum((p(r["x"])-r["y"])**2 for r in te)/len(te),baseline_brier=sum((base-r["y"])**2 for r in te)/len(te),stages=stages,execution="disabled")
def evaluate(data):
    out={}
    for symbol,frames in data["symbols"].items():
        for tf,rows in frames.items():
            s=samples(rows,tf)
            for d in ("LONG","SHORT"):out[f"{symbol}/{tf}/{d}"]=fit([r for r in s if r["direction"]==d])
    return out
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(evaluate(json.loads(Path(a.input).read_text())),indent=2))
