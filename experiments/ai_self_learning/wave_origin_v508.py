"""V5.08 causal wave-origin timing benchmark, research only."""
import argparse,json,math,time,statistics
from wave_exhaustion import observations
from history import fetch,INTERVALS

def evaluate(rows,interval):
    rows=[r for r in rows if int(r[6])<int(time.time()*1000)]
    if any(int(b[0])-int(a[0])!=interval for a,b in zip(rows,rows[1:])): raise ValueError("history gap")
    prices={int(r[6]):float(r[4]) for r in rows}
    groups={}; completed=[]
    for e in observations(rows,3):
        key=(e["wave_start"],e["direction"])
        g=groups.setdefault(key,[])
        g.append(e)
        if e["status"]=="reversal_observed":
            completed.append(g); del groups[key]
    cut=int(rows[int(len(rows)*.8)][6]) if rows else 0
    results={}
    for direction in ("LONG","SHORT"):
        records=[]
        for g,nxt in zip(completed,completed[1:]):
            if g[0]["direction"]!=direction or g[0]["wave_start"]<cut: continue
            if nxt[0]["direction"]==direction: continue
            sign=1 if direction=="LONG" else -1
            origin=min(g,key=lambda e:sign*prices[e["observed_at"]])
            ot=origin["observed_at"]; op=prices[ot]
            # Future extrema are evaluation labels only, never signal inputs.
            eligible=[e for e in g if e["completed_waves"]>=10 and e["features"]["depth_rank"] is not None]
            if not eligible: continue
            early=next((e for e in eligible if e["status"]=="watch" and e["features"]["depth_rank"]>=.6 and e["features"]["flow_recovery"]>.1 and e["features"]["deceleration"]>0),None)
            confirmed=eligible[-1]
            for name,e in (("early",early),("confirmed",confirmed)):
                if e is None: continue
                t=e["observed_at"]; p=prices[t]
                # Next close is a conservative delayed-entry proxy, not a fill.
                entry=prices.get(t+interval)
                if entry is None or t+interval>nxt[-1]["observed_at"]: continue
                exitp=prices[nxt[-1]["observed_at"]]
                records.append(dict(method=name,delay_bars=(t-ot)/interval,distance_pct=100*sign*math.log(p/op),pre_origin=t<ot,net_proxy_pct=100*sign*math.log(exitp/entry)-.12))
        results[direction]={}
        for method in ("early","confirmed"):
            a=[r for r in records if r["method"]==method]
            results[direction][method]=dict(n=len(a),median_delay_bars=statistics.median(r["delay_bars"] for r in a) if a else None,median_distance_pct=statistics.median(r["distance_pct"] for r in a) if a else None,pre_origin_count=sum(r["pre_origin"] for r in a),mean_net_proxy_pct=statistics.mean(r["net_proxy_pct"] for r in a) if a else None)
    return results
def run(symbol,days):
    end=int(time.time()*1000); start=end-days*86400000
    return dict(symbol=symbol,execution="disabled",method="fixed heuristic benchmark; close-based origin; 0.12 percent assumed round-trip cost; no funding or stop simulation",models={tf:evaluate(fetch("usdm",symbol,tf,start,end),INTERVALS[tf]) for tf in ("15m","30m","1h","4h")})
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",required=True);p.add_argument("--days",type=int,default=365);p.add_argument("--out",required=True);a=p.parse_args()
    z=run(a.symbol,a.days);open(a.out,"w").write(json.dumps(z));print(json.dumps(z))
