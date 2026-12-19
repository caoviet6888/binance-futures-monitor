import argparse,json,math
from pathlib import Path
from collections import Counter,defaultdict
def run(root,model_path):
    models=json.loads(Path(model_path).read_text())["models"]
    groups=defaultdict(lambda:defaultdict(Counter));funnel=Counter();labels=Counter();seeds=[]
    for path in Path(root).rglob("paths.json"):
        data=json.loads(path.read_text());assert not data["errors"]
        for r in data["records"]:
            if r["split"]!="holdout":continue
            k="/".join(map(str,(r["symbol"],r["interval"],r["scale"])))
            m=models.get(k,{});label=r["label"];labels[label]+=1;funnel["all"]+=1
            if label=="ambiguous":funnel["ambiguous"]+=1;continue
            if label=="strong_reversal":funnel["M03"]+=1
            if r["paper"]["status"]!="simulated":funnel["margin_excluded"]+=1
            p=m.get("model")
            if not p:funnel["no_model"]+=1;continue
            funnel["scored"]+=1
            if m.get("threshold") is None:funnel["no_calibrated_threshold"]+=1
            score=1/(1+math.exp(-max(-35,min(35,p["bias"]+sum(w*max(-10,min(10,float(r["features"][f]))) for w,f in zip(p["weights"],p["features"]))))))
            band=str(min(9,int(score*10)))
            for key in ("ALL",k):
                c=groups[key][band];c["count"]+=1;c["M03"]+=int(label=="strong_reversal")
                if r["paper"]["status"]=="simulated":
                    c["simulated"]+=1;c["wins"]+=int(r["paper"]["pnl"]>0);c["pnl"]+=r["paper"]["pnl"]
            if m.get("threshold") is not None and score>=m["threshold"]:funnel["passed_threshold"]+=1
    return dict(labels=dict(labels),funnel=dict(funnel),model_status=dict(Counter(m["status"] for m in models.values())),bands=groups,execution="disabled",note="Retrospective diagnostic on previously reviewed holdout, not fresh validation. Overlapping samples; scores not calibrated probabilities; PnL independent fixed capital, not portfolio. Screenshot seed alignment not verified by this audit.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--root",required=True);p.add_argument("--model",required=True);p.add_argument("--out",required=True);a=p.parse_args();r=run(a.root,a.model);Path(a.out).write_text(json.dumps(r));print(json.dumps({k:v for k,v in r.items() if k!="bands"}));print("ALL bands",json.dumps(r["bands"].get("ALL",{})))
