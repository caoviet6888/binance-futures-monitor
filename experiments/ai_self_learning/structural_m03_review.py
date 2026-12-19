import argparse,json,math
from pathlib import Path
def score(r,m):
    z=m["bias"]+sum(w*max(-10,min(10,r["features"][f])) for w,f in zip(m["weights"],m["features"]))
    return 1/(1+math.exp(-max(-35,min(35,z))))
def metrics(rows,models,threshold):
    pairs=[]
    for r in rows:
        p={k:score(r,m) for k,m in models.items()}
        pairs.append((p["strong_reversal"]/sum(p.values()),r["label"]=="strong_reversal"))
    tp=sum(p>=threshold and y for p,y in pairs);fp=sum(p>=threshold and not y for p,y in pairs);fn=sum(p<threshold and y for p,y in pairs)
    return dict(count=len(pairs),selected=tp+fp,tp=tp,fp=fp,fn=fn,precision=tp/(tp+fp) if tp+fp else None,recall=tp/(tp+fn) if tp+fn else None,base_rate=sum(y for p,y in pairs)/len(pairs) if pairs else None,brier=sum((p-y)**2 for p,y in pairs)/len(pairs) if pairs else None)
def run(root,model_path):
    trained=json.loads(Path(model_path).read_text())["models"];out={}
    files=list(Path(root).rglob("comparison.json"));assert len(files)==16
    for p in files:
        report=json.loads(p.read_text())
        for key,g in report["models"].items():
            k=report["symbol"]+"/"+key;m=trained.get(k,{})
            if m.get("status")!="research_only":continue
            unique={}
            for r in sorted(g["records"],key=lambda r:r["observed_at"]):unique.setdefault(r["wave_start"],r)
            dev=[r for r in unique.values() if r["split"]=="train"];hold=[r for r in unique.values() if r["split"]=="holdout"]
            cut=dev[int(.7*len(dev))]["observed_at"];val=[r for r in dev if r["wave_start"]>=cut]
            candidates=[]
            for th in (.35,.4,.45,.5,.55,.6,.65,.7):
                v=metrics(val,m["models"],th)
                if v["selected"]>=30 and v["precision"]>v["base_rate"]:candidates.append((v["precision"]-v["base_rate"],th))
            if not candidates:out[k]=dict(status="abstain",holdout=len(hold));continue
            th=max(candidates)[1];out[k]=dict(status="research_only",threshold=th,validation=metrics(val,m["models"],th),holdout=metrics(hold,m["models"],th))
    return dict(models=out,execution="disabled",note="Retrospective reserved structural split, not fresh independent market data; no trade or timing claim.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--root",required=True);p.add_argument("--model",required=True);p.add_argument("--out",required=True);a=p.parse_args();r=run(a.root,a.model);Path(a.out).write_text(json.dumps(r));print(json.dumps(r))
