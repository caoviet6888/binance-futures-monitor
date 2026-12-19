"""Descriptive post-holdout review, never modifies a model."""
import argparse,json,math
from collections import defaultdict
from pathlib import Path

def review(report):
    groups=defaultdict(list);signals={}
    for key,m in report["models"].items():
        for s in m.get("signals",[]):signals[(key,int(s["asof"]))]=s
    unmatched=0
    for t in report["paper"]["trades"]:
        key=t["model"];s=signals.get((key,int(t["asof"])))
        if s is None:unmatched+=1;continue
        pnl=float(t["pnl"]);score=float(s["score"])
        if not math.isfinite(pnl) or not 0<=score<=1:raise ValueError("invalid trade")
        stop=s["stop_diagnostic"]["status"]
        for group in ("ALL",key,"score/"+str(min(9,int(score*10))),"stop/"+stop,"exit/"+str(t["reason"])):
            groups[group].append(pnl)
    result={}
    for key,values in groups.items():
        profit=sum(max(0,x) for x in values);loss=sum(max(0,-x) for x in values)
        result[key]=dict(count=len(values),wins=sum(x>0 for x in values),losses=sum(x<0 for x in values),net_pnl=sum(values),mean_pnl=sum(values)/len(values),profit_factor=profit/loss if loss else None,small_sample=len(values)<30)
    return dict(mode="descriptive_failure_review",groups=result,unmatched_trades=unmatched,unexecuted_signals=max(0,len(signals)-len(report["paper"]["trades"])),execution="disabled",promotion="disabled",note="Associations only, not causal explanations. Do not tune and revalidate on this same holdout. Structural stop status is diagnostic; trades use ATR stops.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(review(json.loads(Path(a.input).read_text())),indent=2))
