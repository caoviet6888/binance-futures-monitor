"""Retrospective paired timing audit; future prices never select entries."""
import argparse,bisect,json,statistics
from pathlib import Path
from entry_policy import waves,score
from history import fetch
STEP=900000
END=1797724800000
def measure(rows,t,end):
    times=[int(r[0]) for r in rows]
    i=bisect.bisect_right(times,t)
    j=bisect.bisect_right(times,end-STEP+1)
    if i>=j or times[i]-t>STEP or int(rows[j-1][6])>end:return None
    w=rows[i:j]
    if any(int(b[0])-int(a[0])!=STEP for a,b in zip(w,w[1:])):return None
    p=float(w[0][1]);k=min(range(len(w)),key=lambda k:float(w[k][3]))
    low=float(w[k][3])
    return dict(entry=p,adverse_pct=max(0,100*(p-low)/p),minutes_to_low=(int(w[k][0])-times[i])/60000,upside_pct=100*(max(float(x[2]) for x in w)-p)/p)
def run(samples,policy,symbol):
    cut=END-int(365*.25*86400000)
    groups=waves([r for r in samples if r["start"]>=cut])
    rows=sorted(fetch("usdm",symbol,"15m",cut-STEP,END),key=lambda r:int(r[0]))
    pairs=[];selected=0
    for g in groups:
        r=next((r for r in g if score(policy["model"],r)>=policy["threshold"]),None)
        if r is None:continue
        selected+=1
        end=max(x["end"] for x in g)
        a=measure(rows,g[0]["t"],end);b=measure(rows,r["t"],end)
        if a is not None and b is not None:pairs.append(dict(first=a,chosen=b,delay_minutes=(r["t"]-g[0]["t"])/60000))
    def summary(k):
        return {f:statistics.mean(p[k][f] for p in pairs) if pairs else None for f in ("adverse_pct","minutes_to_low","upside_pct")}
    return dict(symbol=symbol,selected=selected,matched=len(pairs),excluded=selected-len(pairs),first=summary("first"),chosen=summary("chosen"),pairs=pairs,execution="disabled",note="Future trough after each entry until common resolved event end; not necessarily absolute wave bottom. No SL attribution or PnL.")
if __name__=="__main__":
    p=argparse.ArgumentParser()
    for k in ("input","policy","symbol","out"):p.add_argument("--"+k,required=True)
    a=p.parse_args();r=run(json.loads(Path(a.input).read_text())["samples"],json.loads(Path(a.policy).read_text()),a.symbol)
    Path(a.out).write_text(json.dumps(r));print(json.dumps({k:v for k,v in r.items() if k!="pairs"}))
