"""Research only: learn a score filter from realized paper PnL, never place orders."""
import argparse,json,math
from pathlib import Path

def evaluate(records):
    rows=sorted(records,key=lambda r:r["asof"])
    if any(not all(math.isfinite(float(r[k])) for k in ("asof","closed_at","score","pnl")) or r["closed_at"]<r["asof"] or not 0<=r["score"]<=1 for r in rows):raise ValueError("invalid record")
    if len(rows)<200:return dict(status="insufficient_samples",count=len(rows))
    cut=rows[int(.7*len(rows))]["asof"]
    train=[r for r in rows if r["closed_at"]<cut];test=[r for r in rows if r["asof"]>=cut]
    if len(train)<100 or len(test)<60:return dict(status="insufficient_split")
    def metrics(z):
        p=[r["pnl"] for r in z];equity=peak=dd=0.
        for x in p:
            equity+=x;peak=max(peak,equity);dd=max(dd,peak-equity)
        return dict(count=len(p),net_pnl=sum(p),mean_pnl=sum(p)/len(p) if p else None,drawdown=dd)
    options=[]
    for threshold in [i/100 for i in range(0,96,5)]:
        m=metrics([r for r in train if r["score"]>=threshold])
        if m["count"]>=50:options.append((m["net_pnl"]-m["drawdown"],-threshold,threshold))
    if not options:return dict(status="abstain")
    _,_,threshold=max(options)
    baseline=metrics(test);challenger=metrics([r for r in test if r["score"]>=threshold])
    ok=challenger["count"]>=30 and challenger["net_pnl"]>max(0,baseline["net_pnl"]) and challenger["drawdown"]<=baseline["drawdown"]
    return dict(status="research_review_only" if ok else "abstain_holdout",threshold=threshold,cut=cut,train_count=len(train),baseline=baseline,challenger=challenger,execution="disabled",promotion="disabled",note="Fixed realized trade PnL subset diagnostic, not portfolio replay. Requires new unseen trades; do not reuse previously reviewed holdout.")
def run(data):
    if data.get("provenance")!="new_unreviewed_paper_trades":raise ValueError("new unseen paper dataset required")
    groups={}
    for r in data["records"]:groups.setdefault(r["model"],[]).append(r)
    return dict(mode="pnl_threshold_challenger",models={k:evaluate(v) for k,v in groups.items()},execution="disabled",promotion="disabled")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(run(json.loads(Path(a.input).read_text())),indent=2))
