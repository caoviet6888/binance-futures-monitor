import argparse,json,math
from pathlib import Path
from collections import defaultdict,Counter
from wave_early_train import KEYS
def run(root):
    groups=defaultdict(dict);symbols=set()
    for path in Path(root).rglob("paths.json"):
        data=json.loads(path.read_text());assert not data["errors"]
        for r in data["records"]:
            symbols.add(r["symbol"])
            if r["split"]!="train" or r["label"]=="ambiguous":continue
            key=(r["symbol"],r["interval"],r["scale"],r["wave_start"])
            group=r["interval"]+"/"+str(r["scale"])
            old=groups[group].get(key)
            if old is None or r["asof"]<old["asof"]:groups[group][key]=r
    assert len(symbols)==16
    out={}
    for group,items in groups.items():
        rows=list(items.values());pos=[r for r in rows if r["label"]=="strong_reversal"];neg=[r for r in rows if r["label"]!="strong_reversal"]
        if min(len(pos),len(neg))<30:continue
        features={}
        for k in KEYS:
            def vals(z):return [max(-10,min(10,float(r["features"][k]))) for r in z]
            a,b=vals(pos),vals(neg);ma,mb=sum(a)/len(a),sum(b)/len(b)
            sd=math.sqrt((sum((v-ma)**2 for v in a)+sum((v-mb)**2 for v in b))/(len(a)+len(b)-2))
            features[k]=dict(M03_mean=ma,other_mean=mb,standardized_difference=(ma-mb)/sd if sd else 0)
        out[group]=dict(count=len(rows),M03=len(pos),other=len(neg),labels=dict(Counter(r["label"] for r in rows)),features=features,ranked=sorted(features,key=lambda k:abs(features[k]["standardized_difference"]),reverse=True))
    return dict(groups=out,execution="disabled",note="Training-only descriptive feature differences; earliest candidate per symbol/frame/scale/wave. Cross-scale dependence remains. No predictive or causal claim.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--root",required=True);p.add_argument("--out",required=True);a=p.parse_args();r=run(a.root);Path(a.out).write_text(json.dumps(r,indent=2));print(json.dumps(r))
