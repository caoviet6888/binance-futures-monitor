import argparse,json,time
from pathlib import Path
from history import fetch,INTERVALS
from wave_early_train import evaluate

def run(symbols,days):
    end=int(time.time()*1000);start=end-days*86400000
    data={"symbols":{}};errors=[];coverage={}
    for s in symbols:
        data["symbols"][s]={}
        for tf in ("15m","30m","1h","4h"):
            try:
                rows=sorted((r for r in fetch("usdm",s,tf,start,end) if int(r[6])<end),key=lambda r:int(r[0]))
                if len(rows)<200 or any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("insufficient or discontinuous history")
                data["symbols"][s][tf]=rows;coverage[s+"/"+tf]=len(rows)
            except Exception as e:errors.append(dict(symbol=s,interval=tf,error=str(e)))
    models=evaluate(data)
    trained={k:m for k,m in models.items() if m["status"]=="research_only"}
    return dict(mode="early_wave_research",coverage=coverage,errors=errors,models=models,trained=len(trained),beats_baseline=sum(m["brier"]<m["baseline_brier"] for m in trained.values()),execution="disabled",promotion="disabled")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",action="append",required=True);p.add_argument("--days",type=int,default=365);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(run(a.symbol,a.days),indent=2))
