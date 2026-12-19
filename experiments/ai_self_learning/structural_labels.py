import argparse,json,time,math
from pathlib import Path
from history import fetch,INTERVALS
from wave_transition import describe

def label(rows,scale):
    pending=[];up=None;out=[];last=None
    for e in describe(rows,scale):
        t=e["observed_at"];d=e["direction"];f=e["features"]
        if d=="LONG":
            if up is not None:
                # Missing confirmation after a data interruption is not a negative label.
                up=None;pending=[]
            if e["completed_waves"]>=10 and e["status"]=="watch":
                band=min(4,int(f["depth_rank"]*5))
                if not any(r["wave_start"]==e["wave_start"] and r["band"]==band for r in pending):
                    pending.append(dict(wave_start=e["wave_start"],observed_at=t,band=band,features=f,depth=e["depth_log"]))
            if e["status"]=="reversal_observed":
                up=dict(down_depth=e["depth_log"],turn=t)
        elif up is not None and e["status"]=="reversal_observed":
            ratio=e["depth_log"]/max(up["down_depth"],1e-12)
            for r in pending:
                out.append(dict(r,resolved_at=t,turn=up["turn"],recovery_ratio=ratio,label="strong_reversal" if ratio>=1 else "partial_recovery" if ratio>=.5 else "weak_recovery"))
            pending=[];up=None
    return out,len(pending)

def run(symbol,days):
    end=int(time.time()*1000);results={};errors=[]
    for tf in ("15m","30m","1h","4h"):
        try:
            rows=sorted((r for r in fetch("usdm",symbol,tf,end-days*86400000,end) if int(r[6])<end),key=lambda r:int(r[0]))
            if len(rows)<300 or any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("history gap")
            for scale in (2,4,6,8):
                records,censored=label(rows,scale);cut=int(rows[int(.8*len(rows))][0])
                for r in records:r["split"]="train" if r["resolved_at"]<cut else "holdout" if r["wave_start"]>=cut else "purged"
                results[tf+"/"+str(scale)]=dict(records=records,censored=censored,counts={k:sum(r["label"]==k for r in records) for k in ("strong_reversal","partial_recovery","weak_recovery")})
        except Exception as e:errors.append(dict(interval=tf,error=str(e)))
    return dict(symbol=symbol,models=results,errors=errors,execution="disabled",note="Structural proxy: completed next upswing relative to completed down wave; not entry profitability. Close-based adaptive pivots, incomplete waves censored.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",required=True);p.add_argument("--days",type=int,default=730);p.add_argument("--out",required=True);a=p.parse_args();r=run(a.symbol,a.days);Path(a.out).write_text(json.dumps(r));print(json.dumps(dict(symbol=r["symbol"],errors=r["errors"],models={k:{f:v[f] for f in ("counts","censored")} for k,v in r["models"].items()})))
