import argparse,json,time
from pathlib import Path
from history import fetch,INTERVALS
from wave_learning import evaluate

def run(symbols,days):
    end=int(time.time()*1000); start=end-days*86400000
    data={"symbols":{}}; errors=[]; coverage={}
    for s in symbols:
        data["symbols"][s]={}
        for tf in ("15m","30m","1h","4h"):
            try:
                rows=[r for r in fetch("usdm",s,tf,start,end) if int(r[6])<end]
                rows=sorted(rows,key=lambda r:int(r[0]))
                if len(rows)<150: raise ValueError("insufficient candles")
                if any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])): raise ValueError("history gaps")
                data["symbols"][s][tf]=rows;coverage[s+"/"+tf]=len(rows)
            except Exception as e:errors.append(dict(symbol=s,interval=tf,error=str(e)))
    models=evaluate(data)
    return dict(mode="offline_wave_research",execution="disabled",promotion="disabled",coverage=coverage,errors=errors,models=models,trained=sum(m["status"]=="research_only" for m in models.values()))
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",action="append",required=True);p.add_argument("--days",type=int,default=365);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(run(a.symbol,a.days),indent=2))
