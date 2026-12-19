"""Evaluate net paper performance; never promote or execute models."""
import argparse,json,math
from pathlib import Path

def metrics(rows):
    p=[float(t["pnl"]) for t in rows]
    if not all(math.isfinite(x) for x in p): raise ValueError("Invalid PnL")
    n=len(p); wins=sum(x>0 for x in p); gross=sum(x for x in p if x>0); loss=-sum(x for x in p if x<0)
    return dict(count=n,net_pnl=sum(p),expectancy=sum(p)/n if n else None,win_rate=wins/n if n else None,profit_factor=gross/loss if loss else None,fees=sum(float(t["fees"]) for t in rows))

def evaluate(report):
    if report.get("mode")!="offline_paper" or report.get("execution")!="disabled": raise ValueError("Offline paper report required")
    rows=sorted(report["trades"],key=lambda t:t["asof"])
    groups={}
    for t in rows: groups.setdefault(t["model"],[]).append(t)
    out={}
    for model,items in groups.items():
        if len(items)<100:
            out[model]=dict(status="insufficient_data",overall=metrics(items));continue
        cut=items[int(.7*len(items))]["asof"]
        fit=[t for t in items if t["closed_at"]<cut]
        test=[t for t in items if t["asof"]>=cut]
        a,b=metrics(fit),metrics(test)
        # Descriptive gates only; not evidence of independent profitability.
        eligible=len(fit)>=60 and len(test)>=30 and a["net_pnl"]>0 and b["net_pnl"]>0 and b["profit_factor"] is not None and b["profit_factor"]>=1.2
        out[model]=dict(status="candidate_for_review" if eligible else "unconfirmed",development=a,holdout=b,cut=cut)
    return dict(mode="pnl_research",report=out,portfolio_drawdown=report.get("max_drawdown"),promotion="disabled",execution="disabled")
def main():
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(evaluate(json.loads(Path(a.input).read_text())),indent=2))
if __name__=="__main__": main()
