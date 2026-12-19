"""Retrospective early-reversal timing audit. Never used as live features."""
import argparse,json,time
from pathlib import Path
from memory import connect
from history import fetch,INTERVALS

def ema(xs,n):
    out=[xs[0]]
    for x in xs[1:]: out.append(out[-1]+2/(n+1)*(x-out[-1]))
    return out

def audit(rows,o,a,price,d,step):
    rows=sorted(rows,key=lambda r:int(r[0]))
    idx=next((i for i,r in enumerate(rows) if int(r[0])==o),None)
    if idx is None or idx<120 or len(rows)<idx+13: return None
    rows=rows[idx-120:idx+13]; idx=120
    if any(int(b[0])-int(c[0])!=step for c,b in zip(rows,rows[1:])): return None
    c=[float(r[4]) for r in rows]
    e9,e20=ema(c,9),ema(c,20)
    mac=[x-y for x,y in zip(ema(c,12),ema(c,26))]
    sig=ema(mac,9)
    def crossing(x,y):
        if d*(x[idx-1]-y[idx-1])>0: return {"status":"already_aligned_before_observation"}
        for i in range(idx,idx+13):
            if d*(x[i]-y[i])>0 and d*(x[i-1]-y[i-1])<=0:
                return {"status":"cross_confirmed","lead_minutes":(int(rows[i][6])-a)/60000}
        return {"status":"no_cross_in_horizon"}
    future=rows[idx+1:idx+13]
    extreme=min(float(r[3]) for r in future) if d==1 else max(float(r[2]) for r in future)
    favorable=max(float(r[2]) for r in future) if d==1 else min(float(r[3]) for r in future)
    return dict(ema=crossing(e9,e20),macd=crossing(mac,sig),future_extreme_gap_pct=100*d*(price-extreme)/price,favorable_excursion_pct=100*d*(favorable-price)/price,reference="next 12 complete candles; excludes observation candle")

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--db",required=True); p.add_argument("--out",required=True)
    p.add_argument("--limit",type=int,default=100)
    a=p.parse_args(); now=int(time.time()*1000); results=[]; errors=[]; cache={}
    with connect(a.db) as db:
        items=db.execute("""SELECT o.symbol,o.interval,o.open_time,o.observed_at,o.price,r.direction,r.label
        FROM observations o JOIN outcomes r USING(symbol,interval,open_time,observed_at)
        WHERE r.label IS NOT NULL ORDER BY o.observed_at DESC LIMIT ?""",(a.limit,)).fetchall()
    for s,t,o,at,price,d,y in items:
        step=INTERVALS[t]
        if now<o+13*step: continue
        try:
            key=(s,t,o)
            if key not in cache: cache[key]=fetch("usdm",s,t,o-120*step,o+13*step)
            result=audit(cache[key],o,at,price,1 if d=="LONG" else -1,step)
            if result is not None: results.append(dict(symbol=s,interval=t,observed_at=at,direction=d,label=y,**result))
        except Exception as e: errors.append(dict(symbol=s,interval=t,error=str(e)))
    Path(a.out).write_text(json.dumps(dict(mode="retrospective_only",results=results,errors=errors),indent=2))
if __name__=="__main__": main()
