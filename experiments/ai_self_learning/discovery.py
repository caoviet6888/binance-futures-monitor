"""Offline unsupervised pattern discovery; no live signals or automatic promotion."""
import argparse,json,math
from pathlib import Path

def discover(rows,k=4):
    rows=sorted(rows,key=lambda r:r["observed_at"])
    if len(rows)<400: return {"status":"insufficient_data","count":len(rows)}
    for r in rows:
        if len(r["features"])!=14 or not all(math.isfinite(x) for x in r["features"]): raise ValueError("Invalid features")
        if r["label"] not in (0,1) or not r["window_start"]<=r["observed_at"]<r["resolved_at"]: raise ValueError("Invalid sample")
    cut=rows[int(.7*len(rows))]["observed_at"]
    fit=[r for r in rows if r["resolved_at"]<cut]
    test=[r for r in rows if r["window_start"]>=cut]
    if len(fit)<200 or len(test)<100: return {"status":"insufficient_split","fit":len(fit),"test":len(test)}
    mu=[sum(r["features"][j] for r in fit)/len(fit) for j in range(14)]
    sd=[max(.001,math.sqrt(sum((r["features"][j]-mu[j])**2 for r in fit)/len(fit))) for j in range(14)]
    def vec(r): return [(x-m)/s for x,m,s in zip(r["features"],mu,sd)]
    def dist(a,b): return sum((x-y)**2 for x,y in zip(a,b))
    xs=[vec(r) for r in fit]
    centers=[xs[0]]
    for _ in range(k-1):
        centers.append(max(xs,key=lambda x:min(dist(x,c) for c in centers)))
    def assign(x): return min(range(k),key=lambda j:dist(x,centers[j]))
    for _ in range(30):
        groups=[[] for _ in centers]
        for x in xs: groups[assign(x)].append(x)
        centers=[([sum(x[j] for x in g)/len(g) for j in range(14)] if g else c) for g,c in zip(groups,centers)]
    baseline=sum(r["label"] for r in test)/len(test)
    result=[]
    for i,c in enumerate(centers):
        a=[r for r in fit if assign(vec(r))==i]
        b=[r for r in test if assign(vec(r))==i]
        n=len(b); rate=sum(r["label"] for r in b)/n if n else None
        lower=None if not n else (rate+1.96**2/(2*n)-1.96*math.sqrt(rate*(1-rate)/n+1.96**2/(4*n*n)))/(1+1.96**2/n)
        result.append(dict(pattern_id="D%02d"%(i+1),center=c,fit_count=len(a),test_count=n,test_success_rate=rate,wilson_lower=lower,status="candidate_for_review" if len(a)>=50 and n>=30 and lower>baseline else "unconfirmed"))
    return dict(status="research_only",baseline=baseline,mean=mu,scale=sd,patterns=result,promotion="disabled")

def main():
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    groups={}
    for r in json.loads(Path(a.input).read_text())["samples"]:
        groups.setdefault((r["symbol"],r["interval"],r["direction"]),[]).append(r)
    Path(a.out).write_text(json.dumps({"report":{"/".join(k):discover(v) for k,v in groups.items()},"execution":"disabled"},indent=2))
if __name__=="__main__": main()
