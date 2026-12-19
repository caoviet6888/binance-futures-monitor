import argparse,json,math
from pathlib import Path
from collections import defaultdict
def stats(rows):
    p=[r["paper"]["pnl"] for r in rows];w=[x for x in p if x>0];l=[x for x in p if x<0]
    return dict(n=len(p),wins=len(w),losses=len(l),flat=len(p)-len(w)-len(l),pnl=sum(p),mean_win=sum(w)/len(w) if w else None,mean_loss=sum(l)/len(l) if l else None,profit_factor=sum(w)/-sum(l) if l else None,mean_adverse_pct=sum(r["adverse_pct"] for r in rows)/len(rows) if rows else None)
def run(root):
    files=list(Path(root).rglob("review.json"));assert len(files)==7
    groups=defaultdict(list);seen=set()
    for f in files:
        data=json.loads(f.read_text())
        for config,v in data.items():
            key=(config,v["symbol"]);assert key not in seen;seen.add(key)
            for model,m in v["models"].items():
                rows=[r for r in m.get("records",[]) if r.get("paper",{}).get("status")=="simulated"]
                assert len(rows)==m["trades"] and math.isclose(sum(r["paper"]["pnl"] for r in rows),m["pnl"],abs_tol=1e-6)
                for r in rows:
                    p=r["paper"];ex=p["exits"];assert p["filled"] in (1,2,3)
                    exit_type=ex[-1] if ex else "unknown"
                    for k in ("all","fill/"+str(p["filled"]),"exit/"+exit_type,"label/"+r["label"],"fill_exit/"+str(p["filled"])+"/"+exit_type,"exit_label/"+exit_type+"/"+r["label"],"model/"+v["symbol"]+"/"+model,"tp1/"+str("TP1" in ex)):
                        groups[config+"/"+k].append(r)
    assert len(seen)==42
    return dict(groups={k:stats(v) for k,v in sorted(groups.items())},execution="disabled",note="Exact retrospective V4.80 artifacts. Structural label is not proof of post-exit recovery; exit timestamps and post-exit prices unavailable. No counterfactual missed profit estimate.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--root",required=True);p.add_argument("--out",required=True);a=p.parse_args();r=run(a.root);Path(a.out).write_text(json.dumps(r));print(json.dumps({k:v for k,v in r["groups"].items() if k.startswith("adaptive_5_15_80/") or k.endswith("/all")}))
