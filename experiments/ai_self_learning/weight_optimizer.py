"""Offline weight challenger. Input JSON samples with causal component scores and time bounds."""
import argparse,json,math
from pathlib import Path
from scoring import WEIGHTS

def evaluate(rows):
    keys=list(WEIGHTS)
    rows=sorted(rows,key=lambda r:r["observed_at"])
    if len(rows)<300: return {"status":"insufficient_data","count":len(rows)}
    # Missing similarity is held at zero weight, not fabricated.
    active=[k for k in keys if all(r["components"].get(k) is not None for r in rows)]
    if len(active)<5: return {"status":"insufficient_coverage"}
    for r in rows:
        if r["label"] not in (0,1) or not r["window_start"]<=r["observed_at"]<r["resolved_at"]: raise ValueError("Invalid sample")
        if any(not math.isfinite(r["components"][k]) or not 0<=r["components"][k]<=1 for k in active): raise ValueError("Invalid component")
    cut=rows[int(.7*len(rows))]["observed_at"]
    fit=[r for r in rows if r["resolved_at"]<cut]
    test=[r for r in rows if r["window_start"]>=cut]
    if len(fit)<150 or len(test)<60 or len({r["label"] for r in fit})<2: return {"status":"insufficient_split","fit":len(fit),"test":len(test)}
    base={k:WEIGHTS[k] for k in active}
    mass=sum(base.values())
    w=base.copy()
    def predict(r,w): return sum(w[k]*r["components"][k] for k in active)
    for epoch in range(40):
        grad={k:sum(2*(predict(r,w)-r["label"])*r["components"][k] for r in fit)/len(fit)+.1*(w[k]-base[k]) for k in active}
        w={k:max(.02,w[k]-.05*grad[k]) for k in active}
        scale=mass/sum(w.values()); w={k:v*scale for k,v in w.items()}
    def loss(weights): return sum((predict(r,weights)-r["label"])**2 for r in test)/len(test)
    old,new=loss(base),loss(w)
    return dict(status="research_only",fit=len(fit),test=len(test),baseline_mse=old,challenger_mse=new,improved=new<old,weights={k:w.get(k,0) for k in keys},coverage=mass,promotion="disabled")
def main():
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    groups={}
    for r in json.loads(Path(a.input).read_text())["samples"]:
        groups.setdefault((r["symbol"],r["interval"],r["direction"]),[]).append(r)
    report={"/".join(k):evaluate(v) for k,v in groups.items()}
    Path(a.out).write_text(json.dumps({"report":report,"mode":"offline_only"},indent=2))
if __name__=="__main__": main()
