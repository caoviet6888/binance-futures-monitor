import argparse,json
from pathlib import Path
from collections import Counter
def review(root):
    reports=[json.loads(p.read_text()) for p in Path(root).rglob("comparison.json")]
    assert len(reports)==16 and len({r["symbol"] for r in reports})==16,"incomplete matrix"
    counts=Counter();rows=[];errors=[]
    for r in reports:
        errors.extend(dict(symbol=r["symbol"],**e) for e in r["errors"])
        for k,m in r["models"].items():
            counts[m["status"]]+=1
            if m["status"]!="research_only":continue
            b=m["baseline_brier"];v=m["multiframe_brier"]
            better=v<min(m["static_brier"],m["dynamic_brier"],b)
            counts["mtf_beats_all"]+=int(better)
            counts["mtf_beats_dynamic"]+=int(v<m["dynamic_brier"])
            counts["mtf_beats_baseline"]+=int(v<b)
            rows.append(dict(symbol=r["symbol"],model=k,test=m["test"],positives=m["positives"],skill=1-v/b if b else None,review_candidate=better and m["test"]>=100 and m["positives"]>=20,**{f:m[f] for f in ("static_brier","dynamic_brier","multiframe_brier","baseline_brier")}))
    return dict(counts=dict(counts),errors=errors,rows=rows,execution="disabled",note="Development comparison only; candidate gate is descriptive, not trading approval. No PnL test.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--root",required=True);p.add_argument("--out",required=True);a=p.parse_args();r=review(a.root);Path(a.out).write_text(json.dumps(r));print(json.dumps(r))
