import argparse,json,time
from pathlib import Path
from history import fetch,INTERVALS
from wave_multiscale_entry import evaluate
from paper_trade import replay

def run(symbols,days):
    end=int(time.time()*1000);models={};candles={};signals=[];errors=[]
    for s in symbols:
        for tf in ("15m","30m","1h","4h"):
            try:
                rows=sorted((r for r in fetch("usdm",s,tf,end-days*86400000,end) if int(r[6])<end),key=lambda r:int(r[0]))
                if len(rows)<300 or any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("history gap or insufficient data")
                candles[f"{s}/{tf}"]=rows;idx={int(r[6])+1:i for i,r in enumerate(rows)}
                for d in ("LONG","SHORT"):
                    key=f"{s}/{tf}/{d}";m=evaluate(rows,tf,d);models[key]=m
                    for sig in m.get("signals",[]):
                        i=idx[sig["asof"]]
                        if i<14:continue
                        atr=sum(max(float(rows[j][2])-float(rows[j][3]),abs(float(rows[j][2])-float(rows[j-1][4])),abs(float(rows[j][3])-float(rows[j-1][4]))) for j in range(i-13,i+1))/14
                        if atr>0:signals.append(dict(symbol=s,interval=tf,direction=d,asof=sig["asof"],atr=atr,status="research_candidate",model=key))
            except Exception as e:errors.append(dict(symbol=s,interval=tf,error=str(e)))
    stops=[s["stop_diagnostic"] for m in models.values() for s in m.get("signals",[])]
    return dict(mode="multiscale_paper_diagnostic",models=models,errors=errors,signal_count=len(signals),structural_feasible=sum(s["status"]=="research_feasible" for s in stops),structural_count=len(stops),paper=replay(signals,candles),execution="disabled",promotion="disabled",note="ATR paper replay; structural x100 stop feasibility separate. All selected holdout signals included regardless of model review outcome.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",action="append",required=True);p.add_argument("--days",type=int,default=365);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(run(a.symbol,a.days),indent=2))
