"""Offline lead-time audit of frozen research signals. No trading."""
import argparse,json
from pathlib import Path
from bisect import bisect_left
from history import INTERVALS

def ema(xs,n):
    out=[xs[0]]
    for x in xs[1:]: out.append(out[-1]+2/(n+1)*(x-out[-1]))
    return out

def audit(signals,candles):
    cache={}; results=[]
    for s in signals:
        if s.get("status")!="research_candidate": continue
        key=s["symbol"]+"/"+s["interval"]; t=int(s["asof"]); d={"LONG":1,"SHORT":-1}[s["direction"]]
        if key not in cache:
            rows=sorted(candles.get(key,[]),key=lambda r:int(r[0]))
            if not rows: cache[key]=None
            else:
                c=[float(r[4]) for r in rows]; a,b=ema(c,9),ema(c,20)
                dif=[x-y for x,y in zip(ema(c,12),ema(c,26))]
                hist=[x-y for x,y in zip(dif,ema(dif,9))]
                cache[key]=(rows,[int(r[6]) for r in rows],[x-y for x,y in zip(a,b)],hist)
        entry=dict(symbol=s["symbol"],interval=s["interval"],direction=s["direction"],asof=t)
        if cache[key] is None: results.append(dict(entry,status="missing_data"));continue
        rows,ends,e,h=cache[key]; j=bisect_left(ends,t)-1; step=INTERVALS[s["interval"]]
        if j<119 or j+12>=len(rows) or not 0<=t-ends[j]<=step or any(int(rows[i+1][0])-int(rows[i][0])!=step for i in range(j-119,j+12)):
            results.append(dict(entry,status="missing_data"));continue
        for name,series in (("EMA",e),("MACD",h)):
            if d*series[j]>0: entry[name]={"status":"already_aligned"};continue
            k=next((i for i in range(j+1,j+13) if d*series[i]>0 and d*series[i-1]<=0),None)
            entry[name]={"status":"no_cross_within_horizon"} if k is None else {"status":"early","lead_minutes":(ends[k]-t)/60000,"cross_close":float(rows[k][4]),"signal_reference_close":float(rows[j][4]),"reference_price_advantage_pct":100*d*(float(rows[k][4])/float(rows[j][4])-1)}
        results.append(dict(entry,status="evaluated"))
    summary={}
    for name in ("EMA","MACD"):
        valid=[r[name] for r in results if r["status"]=="evaluated"]; early=[r for r in valid if r["status"]=="early"]
        summary[name]=dict(evaluated=len(valid),early=len(early),already_aligned=sum(r["status"]=="already_aligned" for r in valid),no_cross=sum(r["status"]=="no_cross_within_horizon" for r in valid),mean_lead_minutes=sum(r["lead_minutes"] for r in early)/len(early) if early else None)
    return dict(mode="offline_lead_audit",summary=summary,results=results,execution="disabled",note="Reference closes are not executable fills; no profitability inference.")
def main():
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    data=json.loads(Path(a.input).read_text());Path(a.out).write_text(json.dumps(audit(data["signals"],data["candles"]),indent=2))
if __name__=="__main__": main()
