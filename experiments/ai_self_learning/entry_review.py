"""Descriptive review of entry backtest; no automatic strategy selection."""
import argparse,json,math
from pathlib import Path
from pnl_evaluation import metrics

def review(report):
    if report.get("mode")!="offline_entry_comparison" or report.get("execution")!="disabled": raise ValueError("Research report required")
    coverage=report.get("status")=="research_only" and not report.get("errors") and set(report.get("covered_symbols",[]))==set(report.get("requested_symbols",[])) and bool(report.get("covered_symbols"))
    result={}
    for name in ("early","ema","macd","both"):
        p=report["reports"][name]
        if p.get("mode")!="offline_paper" or p.get("execution")!="disabled": raise ValueError("Paper report required")
        rows=p["trades"]; m=metrics(rows)
        count=len(rows); net=sum(float(r["pnl"]) for r in rows)
        wins=sum(float(r["pnl"])>0 for r in rows)
        z=1.96
        q=wins/count if count else 0
        lower=(q+z*z/(2*count)-z*math.sqrt(q*(1-q)/count+z*z/(4*count*count)))/(1+z*z/count) if count else None
        result[name]=dict(metrics=m,trade_count=count,net_pnl=net,win_rate=q if count else None,win_rate_wilson_lower=lower,max_drawdown=p.get("max_drawdown"),by_direction={d:metrics([r for r in rows if r["direction"]==d]) for d in ("LONG","SHORT")},status="descriptive_only" if coverage and count>=30 else "insufficient_evidence")
    return dict(mode="entry_research_review",coverage=coverage,strategies=result,promotion="disabled",execution="disabled",note="Overlapping signals and serial dependence limit Wilson interpretation. Independent portfolios are not matched trade pairs. Fresh holdout required before selection.")
def main():
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(review(json.loads(Path(a.input).read_text())),indent=2))
if __name__=="__main__": main()
