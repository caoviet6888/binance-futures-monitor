"""V5.06 causal variable-length drawdown research, LONG only."""
import argparse,json,math
from pathlib import Path
from history import fetch,INTERVALS
from adaptive_wave import Wave
from wave_multiscale_train import model

KEYS=["depth_rank","depth_sigma","age","sell_impact","impact_recovery","buy_flow","flow_recovery","rebound"]
def samples(rows,tf):
    w=Wave(4); state=None; out=[]; prev=None; step=INTERVALS[tf]
    for i,r in enumerate(rows):
        t=int(r[0]); p=float(r[4]); v=float(r[5]); buy=float(r[9])
        if prev is not None and t-int(rows[i-1][0])!=step:
            w=Wave(4); state=None; prev=None
        e=w.update(r)
        ret=math.log(p/prev) if prev else 0.; prev=p
        if not e or e["direction"]!="LONG":
            state=None; continue
        key=e["wave_start"]
        if state is None or state["key"]!=key:
            state=dict(key=key,n=0,sell=0.,impact=0.,fast=0.,flow=0.,minflow=0.,peakimpact=0.,seen=set())
        s=state; s["n"]+=1
        f=(2*buy-v)/v if v else 0.
        sell=max(0.,-f); impact=max(0.,-ret)
        s["sell"]+=sell; s["impact"]+=impact
        s["fast"]=.25*impact+.75*s["fast"]
        s["flow"]=.25*f+.75*s["flow"]; s["minflow"]=min(s["minflow"],s["flow"])
        sigma=math.sqrt(max(w.var or 0,1e-10))
        s["peakimpact"]=max(s["peakimpact"],s["fast"]/sigma)
        rank=e["historical_rank"]
        if rank is None or e["completed_waves"]<10 or i+12>=len(rows) or i<14: continue
        band=min(4,int(rank*5))
        if band in s["seen"]: continue
        s["seen"].add(band)
        future=rows[i+1:i+13]
        if any(int(b[0])-int(a[0])!=step for a,b in zip(rows[i-14:i+12],rows[i-13:i+13])): continue
        atr=sum(max(float(rows[j][2])-float(rows[j][3]),abs(float(rows[j][2])-float(rows[j-1][4])),abs(float(rows[j][3])-float(rows[j-1][4]))) for j in range(i-13,i+1))/14
        if atr<=0: continue
        entry=float(future[0][1]); y=0
        for q in future:
            if float(q[3])<=entry-atr: break
            if float(q[2])>=entry+2*atr: y=1; break
        x=dict(depth_rank=rank,depth_sigma=e["depth_log"]/sigma,age=math.log1p(s["n"]),sell_impact=s["impact"]/max(s["sell"],1e-6)/sigma,impact_recovery=s["peakimpact"]-s["fast"]/sigma,buy_flow=s["flow"],flow_recovery=s["flow"]-s["minflow"],rebound=e["reversal_log"]/sigma)
        out.append(dict(start=key,t=int(r[6]),end=int(future[-1][6]),features=x,y=y))
    return out

def evaluate(rows,cut1,cut2):
    tr=[r for r in rows if r["end"]<cut1]; va=[r for r in rows if r["start"]>=cut1 and r["end"]<cut2]; te=[r for r in rows if r["start"]>=cut2]
    result=dict(train=len(tr),validation=len(va),test=len(te),execution="disabled")
    if len(tr)<100 or min(len(va),len(te))<30 or len({r["y"] for r in tr})<2: return dict(result,status="insufficient")
    base=sum(r["y"] for r in tr)/len(tr)
    a=model(tr,va,KEYS[:3]); b=model(tr,va,KEYS)
    keys=KEYS if b["brier"]<a["brier"] else KEYS[:3]
    final=model(tr,te,keys)
    return dict(result,status="research_only",selected_features=keys,validation_depth_brier=a["brier"],validation_full_brier=b["brier"],test_brier=final["brier"],baseline_brier=sum((r["y"]-base)**2 for r in te)/len(te),test_positive=sum(r["y"] for r in te))
def main():
    p=argparse.ArgumentParser(); p.add_argument("--symbol",required=True); p.add_argument("--end",type=int,required=True); p.add_argument("--out",required=True); a=p.parse_args()
    start=a.end-365*86400000; c1=start+int(.6*(a.end-start)); c2=start+int(.8*(a.end-start))
    result={}
    for tf in ("15m","30m","1h","4h"):
        rows=fetch("usdm",a.symbol,tf,start,a.end)
        result[tf]=evaluate(samples(rows,tf),c1,c2)
    report=dict(symbol=a.symbol,models=result,execution="disabled",label="next-open 2ATR before 1ATR within 12 bars; proxy only")
    Path(a.out).write_text(json.dumps(report,indent=2)); print(json.dumps(report))
if __name__=="__main__": main()
