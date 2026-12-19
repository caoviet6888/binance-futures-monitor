"""One-shot offline research orchestration. No live execution or promotion."""
import argparse,json,time
from pathlib import Path
from history import fetch,INTERVALS
from wave_scale_selection import select as select_group
from wave_sensitivity import select as select_sensitivity
from wave_entry_gate import evaluate as entry_gate
from wave_cost_backtest import run as cost_backtest

def run(symbols,days):
    end=int(time.time()*1000);data={"symbols":{}};errors=[];coverage={};groups={};sensitivity={}
    for s in symbols:
        data["symbols"][s]={}
        for tf in ("15m","30m","1h","4h"):
            try:
                rows=sorted((r for r in fetch("usdm",s,tf,end-days*86400000,end) if int(r[6])<end),key=lambda r:int(r[0]))
                if len(rows)<300 or any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("insufficient or discontinuous history")
                data["symbols"][s][tf]=rows;coverage[f"{s}/{tf}"]=len(rows)
            except Exception as e:errors.append(dict(symbol=s,interval=tf,stage="history",error=str(e)));continue
            for d in ("LONG","SHORT"):
                key=f"{s}/{tf}/{d}"
                for name,fn,target in (("scale_group",select_group,groups),("sensitivity",select_sensitivity,sensitivity)):
                    try:target[key]=fn(rows,tf,d)
                    except Exception as e:errors.append(dict(key=key,stage=name,error=str(e)))
    gate=None;paper=None
    try:gate=entry_gate(data)
    except Exception as e:errors.append(dict(stage="entry_gate",error=str(e)))
    try:paper=cost_backtest(data)
    except Exception as e:errors.append(dict(stage="cost_backtest",error=str(e)))
    return dict(mode="integrated_wave_research",status="incomplete" if errors or not coverage else "diagnostic_complete",coverage=coverage,errors=errors,scale_groups=groups,sensitivity=sensitivity,entry_gate=gate,cost_diagnostic=paper,execution="disabled",promotion="disabled",note="Scale and sensitivity selection are parallel diagnostics; entry and paper modules still use original single-scale features. No independent final holdout.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",action="append",required=True);p.add_argument("--days",type=int,default=365);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(run(a.symbol,a.days),indent=2))
