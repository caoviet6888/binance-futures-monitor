"""Research threshold selection; never authorizes orders."""
import math,json,argparse
from pathlib import Path
from wave_early_train import samples,KEYS

def wilson(k,n):
    if not n:return 0.
    p=k/n;z=1.96
    return (p+z*z/(2*n)-z*math.sqrt(p*(1-p)/n+z*z/(4*n*n)))/(1+z*z/n)

def learn(rows):
    rows=sorted(rows,key=lambda r:r["t"])
    if len(rows)<300:return dict(status="insufficient_data",count=len(rows))
    a=rows[int(.6*len(rows))]["t"];b=rows[int(.8*len(rows))]["t"]
    fit=[r for r in rows if r["end"]<a];val=[r for r in rows if r["start"]>=a and r["end"]<b];test=[r for r in rows if r["start"]>=b]
    if min(len(fit),len(val),len(test))<60 or len({r["y"] for r in fit})<2:return dict(status="insufficient_split")
    w=[0.]*len(KEYS);bias=0.
    def p(r):return 1/(1+math.exp(-max(-35,min(35,bias+sum(x*y for x,y in zip(w,r["x"]))))))
    for _ in range(100):
        g=[0.]*len(w);gb=0.
        for r in fit:
            e=p(r)-r["y"];gb+=e
            for j,x in enumerate(r["x"]):g[j]+=e*x
        for j in range(len(w)):w[j]-=.05*(g[j]/len(fit)+.01*w[j])
        bias-=.05*gb/len(fit)
    def selected(data,threshold):
        seen=set();out=[]
        for r in data:
            key=(r["start"],r["direction"])
            if key not in seen and r["stage"]=="watch" and p(r)>=threshold:seen.add(key);out.append(r)
        return out
    options=[]
    for threshold in [i/100 for i in range(20,91,5)]:
        z=selected(val,threshold);n=len(z);k=sum(r["y"] for r in z)
        if n>=30 and wilson(k,n)>1/3:options.append((wilson(k,n),n,threshold))
    base=dict(fit_count=len(fit),validation_count=len(val),test_count=len(test),execution="disabled",promotion="disabled")
    if not options:return dict(base,status="abstain_no_threshold")
    _,_,threshold=max(options);z=selected(test,threshold);n=len(z);k=sum(r["y"] for r in z)
    return dict(base,status="research_review_only" if n>=30 and wilson(k,n)>1/3 else "abstain_holdout",threshold=threshold,weights=w,bias=bias,features=KEYS,selected=n,wins=k,success_rate=k/n if n else None,wilson_lower=wilson(k,n),note="Gross 2:1 barrier label, not net PnL; overlapping waves may invalidate independence assumption.")
def evaluate(data):
    out={}
    for symbol,frames in data["symbols"].items():
        for tf,rows in frames.items():
            s=samples(rows,tf)
            for d in ("LONG","SHORT"):out[f"{symbol}/{tf}/{d}"]=learn([r for r in s if r["direction"]==d])
    return dict(models=out,execution="disabled")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(evaluate(json.loads(Path(a.input).read_text())),indent=2))
