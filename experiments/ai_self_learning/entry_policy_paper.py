"""Matched independent paper trades, no live execution."""
import argparse,json
from pathlib import Path
from entry_policy import waves,score
from history import fetch
def simulate(rows,low,high,weights):
    entry=float(rows[0][1]);span=max(high-low,entry*.001);stop=low-span*.1
    if stop>=entry:return None
    levels=[entry-(entry-stop)*f for f in ([0] if len(weights)==1 else [0,.33,.66])]
    qty=cost=fees=net=0.;filled=set();stage=0;initial=0.;sl=stop;target=None
    for r in rows:
        o,h,l,c=map(float,r[1:5])
        if qty and l<=sl:
            exit=min(o,sl)*.9995;net+=qty*(exit-cost)-qty*exit*.0005;return net-fees
        if stage==0:
            for j,p in enumerate(levels):
                if j in filled or l>p:continue
                p*=1.0005;q=1000*weights[j]*50/p
                new=(cost*qty+p*q)/(qty+q)
                if stop<=new*(1-1/50+.001):return None
                cost=new;qty+=q;fees+=q*p*.0005;filled.add(j)
            initial=qty;target=cost+span
        if qty and l<=sl:
            exit=min(o,sl)*.9995;return net+qty*(exit-cost)-qty*exit*.0005-fees
        while qty and stage<3 and h>=cost+span*(stage+1):
            q=min(qty,initial*[.3,.3,.4][stage]);exit=(cost+span*(stage+1))*.9995
            net+=q*(exit-cost)-q*exit*.0005;qty-=q;stage+=1;sl=cost
            if qty and l<=sl:return net+qty*(sl*.9995-cost)-qty*sl*.9995*.0005-fees
        if stage==3:return net-fees
    return None
def run(samples,policy,symbol,end):
    cut=end-int(365*.25*86400000);m=policy["model"];threshold=policy["threshold"]
    selected=[next((r for r in g if score(m,r)>=threshold),None) for g in waves([r for r in samples if r["start"]>=cut])]
    selected=[r for r in selected if r]
    rows=sorted(fetch("usdm",symbol,"15m",cut-86400000,end),key=lambda r:int(r[0]))
    import bisect
    times=[int(r[0]) for r in rows];results=[];excluded=0
    for r in selected:
        i=bisect.bisect_right(times,r["t"]);a=bisect.bisect_left(times,r["start"])
        if i>=len(rows) or a>=i or times[i]!=r["t"]+1:excluded+=1;continue
        low=min(float(x[3]) for x in rows[a:i]);high=max(float(x[2]) for x in rows[a:i])
        vals=[simulate(rows[i:],low,high,w) for w in ([.5],[.5/3]*3,[.1,.15,.25])]
        if any(v is None for v in vals):excluded+=1;continue
        results.append(vals)
    return dict(symbol=symbol,selected=len(selected),matched=len(results),excluded=excluded,variants={k:dict(pnl=sum(v[j] for v in results),wins=sum(v[j]>0 for v in results)) for j,k in enumerate(("single","equal","deep"))},note="Independent fixed equity trades, 50% margin, no funding or exchange liquidation model; optimistic margin feasibility screen; not portfolio PnL",execution="disabled")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--input");p.add_argument("--policy");p.add_argument("--symbol");p.add_argument("--out");a=p.parse_args()
    r=run(json.loads(Path(a.input).read_text())["samples"],json.loads(Path(a.policy).read_text()),a.symbol,1797724800000);Path(a.out).write_text(json.dumps(r));print(json.dumps(r))
