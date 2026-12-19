import argparse,json,math
from pathlib import Path

def review(report):
    out={}
    for key,m in report["models"].items():
        reasons=[]
        if m.get("status")!="research_only": reasons.append("insufficient_training")
        else:
            if m["test_count"]<100: reasons.append("small_holdout")
            if not all(math.isfinite(m[k]) for k in ("brier","baseline_brier")) or m["brier"]>=m["baseline_brier"]: reasons.append("no_baseline_improvement")
        out[key]={"status":"abstain" if reasons else "research_review_only","reasons":reasons,"entry_enabled":False,"model":m}
    return {"models":out,"execution":"disabled","promotion":"disabled","note":"No entry threshold or cost-adjusted profitability validated."}
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(review(json.loads(Path(a.input).read_text())),indent=2))
