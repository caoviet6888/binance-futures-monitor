"""Exploratory feedback learner on previously reviewed paper trades."""
import argparse,json
from pathlib import Path
from history import fetch
from wave_exhaustion import observations
from wave_multiscale_train import model
from wave_early_train import KEYS

def run(report):
    trades=sorted(report["bands"]["D"]["paper"]["trades"],key=lambda t:t["asof"])
    groups={};errors=[];records=[]
    for t in trades:groups.setdefault((t["symbol"],t["interval"]),[]).append(t)
    for (s,tf),ts in groups.items():
        try:
            start=min(t["asof"] for t in ts)-365*86400000
            end=max(t["asof"] for t in ts)
            rows=sorted((r for r in fetch("usdm",s,tf,start,end) if int(r[6])<end),key=lambda r:int(r[0]))
            obs={int(o["observed_at"]):o for o in observations(rows,3)}
            for t in ts:
                o=obs.get(t["asof"]-1)
                if not o or o["direction"]!=t["direction"]:continue
                records.append(dict(t=t["asof"],start=o["wave_start"],end=t["closed_at"],features=o["features"],y=int(t["pnl"]>0),pnl=t["pnl"],direction=t["direction"]))
        except Exception as e:errors.append(dict(symbol=s,interval=tf,error=str(e)))
    results={}
    for d in ("LONG","SHORT"):
        z=sorted((r for r in records if r["direction"]==d),key=lambda r:r["t"])
        if len(z)<100:results[d]=dict(status="insufficient_samples",count=len(z));continue
        cut=z[int(.7*len(z))]["t"]
        tr=[r for r in z if r["end"]<cut];te=[r for r in z if r["start"]>=cut]
        if len(tr)<60 or len(te)<30 or len({r["y"] for r in tr})<2:results[d]=dict(status="insufficient_split",train=len(tr),test=len(te));continue
        m=model(tr,te,list(KEYS));base=sum(r["y"] for r in tr)/len(tr)
        results[d]=dict(status="exploratory_only",train=len(tr),test=len(te),baseline_brier=sum((r["y"]-base)**2 for r in te)/len(te),model=m)
    return dict(mode="historical_feedback_research",matched=len(records),original=len(trades),errors=errors,models=results,execution="disabled",promotion="disabled",note="Reconstructed wave features may differ from original history start. Previously reviewed trades, selection bias, no independent profitability test.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(run(json.loads(Path(a.input).read_text())),indent=2))
