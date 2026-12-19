"""Research comparison of frozen strategy variants on matched replay windows."""
import argparse,json,math
from pathlib import Path
from pnl_evaluation import metrics

def compare(data):
    cut=int(data["holdout_start"]); end=int(data["holdout_end"])
    if end<=cut: raise ValueError("Invalid holdout")
    variants=data["variants"]; base=data["baseline"]
    if base not in variants: raise ValueError("Missing baseline")
    results={}
    for name,v in variants.items():
        if v["dataset_id"]!=data["dataset_id"] or v["holdout_start"]!=cut or v["holdout_end"]!=end or v["frozen_at"]>=cut: raise ValueError("Unmatched or unfrozen variant")
        r=v["paper"]
        if r.get("mode")!="offline_paper" or r.get("execution")!="disabled": raise ValueError("Offline reports only")
        if r["initial_capital"]!=variants[base]["paper"]["initial_capital"] or v["settings"]!=variants[base]["settings"]: raise ValueError("Unmatched replay settings")
        rows=r["trades"]
        if any(t["asof"]<cut or t["closed_at"]>=end for t in rows): raise ValueError("Trade outside holdout")
        m=metrics(rows); dd=float(r["max_drawdown"])
        if not math.isfinite(dd) or dd<0: raise ValueError("Invalid drawdown")
        results[name]=dict(**m,max_drawdown=dd)
    b=results[base]
    for name,m in results.items():
        m["delta_pnl"]=m["net_pnl"]-b["net_pnl"]
        m["status"]="baseline" if name==base else "candidate_for_review" if b["count"]>=30 and m["count"]>=30 and m["net_pnl"]>max(0,b["net_pnl"]) and m["max_drawdown"]<=b["max_drawdown"] and m["profit_factor"] is not None and m["profit_factor"]>=1.2 else "unconfirmed"
    return dict(mode="matched_holdout_comparison",baseline=base,report=results,promotion="disabled",execution="disabled",provenance="caller_supplied_not_independently_verified")
def main():
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(compare(json.loads(Path(a.input).read_text())),indent=2))
if __name__=="__main__": main()
