"""V5.08 paper margin replay; no order API. Candle-close signals."""
import argparse,json,time
from history import fetch,INTERVALS
from wave_exhaustion import observations
INTERVALS.update({"3m":180000,"5m":300000})
def replay(rows,step):
    if not rows: raise ValueError("empty history")
    if any(int(b[0])-int(a[0])!=step for a,b in zip(rows,rows[1:])): raise ValueError("history gap")
    events={e["observed_at"]:e for e in observations(rows,3)}
    cut=int(rows[int(len(rows)*.8)][6]); trades=[]; pos=None; pending=None; key=None; low=high=None; seen=set(); skipped=0
    for r in rows:
        t=int(r[6]); o,h,l,c=map(float,r[1:5])
        if pending:
            d,sl=pending; pending=None
            if d*(o-sl)<=0: skipped+=1
            else: pos=(d,o,sl,o*(1-d*.015))
        if pos:
            d,p,sl,liq=pos
            barrier=max(sl,liq) if d==1 else min(sl,liq)
            if (l<=barrier if d==1 else h>=barrier):
                x=min(o,barrier) if d==1 else max(o,barrier)
                reason="liquidation_proxy" if barrier==liq else "stop"
                pnl=-100 if reason=="liquidation_proxy" else max(-100,5000*d*(x/p-1)-6)
                trades.append(dict(pnl=pnl,reason=reason));pos=None
        e=events.get(t)
        if not e: continue
        k=(e["wave_start"],e["direction"])
        if k!=key: key=k;low=l;high=h
        else: low=min(low,l);high=max(high,h)
        d=1 if e["direction"]=="LONG" else -1
        if pos and e["status"]=="reversal_observed" and pos[0]!=d:
            a,p,_,_=pos;trades.append(dict(pnl=max(-100,5000*a*(c/p-1)-6),reason="opposite_confirmation_close_proxy"));pos=None
        f=e["features"]
        if t>=cut and not pos and not pending and k not in seen and e["status"]=="watch" and e["completed_waves"]>=10 and f["depth_rank"] is not None and f["depth_rank"]>=.6 and f["flow_recovery"]>.1 and f["deceleration"]>0:
            seen.add(k);pending=(d,low if d==1 else high)
    return dict(closed=len(trades),wins=sum(x["pnl"]>0 for x in trades),pnl_usdt=sum(x["pnl"] for x in trades),stops=sum(x["reason"]=="stop" for x in trades),liquidation_proxy=sum(x["reason"]=="liquidation_proxy" for x in trades),open_at_end=bool(pos),skipped_gap=skipped)
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",required=True);p.add_argument("--tf",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    end=int(time.time()*1000);rows=fetch("usdm",a.symbol,a.tf,end-365*86400000,end)
    z=dict(symbol=a.symbol,tf=a.tf,margin=100,leverage=50,execution="disabled",liquidation="illustrative 1.5% adverse move, not exchange mark-price liquidation",fee_usdt=6,**replay(rows,INTERVALS[a.tf]));print(json.dumps(z));open(a.out,"w").write(json.dumps(z))
