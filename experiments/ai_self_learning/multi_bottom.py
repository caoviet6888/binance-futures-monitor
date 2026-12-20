import argparse,json,math,time,statistics
from pathlib import Path
from seed_exhaustion import describe
from history import fetch,INTERVALS
from wave_multiscale_train import model

def samples(rows,scale):
    events=list(describe(rows,scale)); out=[]; pending={}
    prices={int(r[6]):float(r[4]) for r in rows}
    for e in events:
        k=e["wave_start"]; t=e["observed_at"]; f=e["features"]
        if e["completed_waves"]<10: continue
        if k not in pending and e["status"]=="watch" and e["historical_rank"]>=.5:
            pending[k]=dict(t=t,start=k,price=prices[t],depth=e["depth_log"],features=dict(f,depth_rank=e["historical_rank"],depth=e["depth_log"]))
        if e["status"]=="reversal_observed" and k in pending:
            a=pending.pop(k); a["end"]=t
            # Recovery of at least half the observed decline, measured from candidate price.
            a["y"]=int(math.log(prices[t]/a["price"])>=.5*a["depth"])
            a["delay_minutes"]=(t-a["t"])/60000
            out.append(a)
    return out

GROUPS={"M01":["sell_weakening","flow_recovery","depth_rank","depth"],
"M02":["sell_share","impact_reduction","rejection","depth_rank","depth"],
"M03":["sell_share","rejection","flow_recovery","depth_rank","depth"]}
def evaluate(z,cut):
    tr=[r for r in z if r["end"]<cut]; te=[r for r in z if r["start"]>=cut]
    if len(tr)<100 or len(te)<40 or len({r["y"] for r in tr})<2:return dict(status="insufficient",train=len(tr),test=len(te))
    base=sum(r["y"] for r in tr)/len(tr); result={}
    for name,keys in GROUPS.items():
        m=model(tr,te,keys); tp=fp=fn=0; delays=[]
        for r in te:
            score=m["bias"]+sum(w*max(-10,min(10,r["features"][k])) for w,k in zip(m["weights"],keys))
            pred=score>=0
            tp+=int(pred and r["y"]);fp+=int(pred and not r["y"]);fn+=int(not pred and r["y"])
            if pred and r["y"]:delays.append(r["delay_minutes"])
        result[name]=dict(brier=m["brier"],tp=tp,fp=fp,fn=fn,precision=tp/(tp+fp) if tp+fp else None,recall=tp/(tp+fn) if tp+fn else None,minutes_to_structural_confirmation=statistics.median(delays) if delays else None)
    return dict(status="research_only",train=len(tr),test=len(te),baseline_brier=sum((base-r["y"])**2 for r in te)/len(te),models=result)
def run(symbol,days):
    end=int(time.time()*1000);start=end-days*86400000;cut=start+int(.7*(end-start));out={};errors=[]
    for tf in ("15m","30m","1h","4h"):
        try:
            rows=sorted((r for r in fetch("usdm",symbol,tf,start,end) if int(r[6])<end),key=lambda r:int(r[0]))
            if len(rows)<200 or any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("missing or discontinuous history")
            for scale in (2,4,8):out[f"{tf}/{scale}"]=evaluate(samples(rows,scale),cut)
        except Exception as e:errors.append(dict(interval=tf,error=str(e)))
    return dict(symbol=symbol,results=out,errors=errors,execution="disabled",note="Three feature hypotheses, not verified morphology classes. Outcome is variable-duration recovery at directional-change confirmation; unresolved waves excluded. Threshold 0.5 fixed for diagnostic only; not PnL or entry delay from true trough.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",required=True);p.add_argument("--days",type=int,default=365);a=p.parse_args()
    r=run(a.symbol,a.days);Path("multi-bottom.json").write_text(json.dumps(r,indent=2));print(json.dumps(r));assert not r["errors"],r["errors"]
