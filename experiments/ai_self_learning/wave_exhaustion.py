"""Variable-length wave exhaustion observations; research only."""
import math
from adaptive_wave import Wave

def observations(rows,scale=3):
    wave=Wave(scale); state=None; last=None
    for row in rows:
        t=int(row[6]); p=float(row[4]); v=float(row[5]); buy=float(row[9])
        if last is not None and t<=last: raise ValueError("nonchronological history")
        last=t
        prev=wave.prev
        e=wave.update(row)
        if e is None: continue
        d=1 if e["direction"]=="LONG" else -1
        key=(e["wave_start"],d)
        if state is None or state["key"]!=key:
            state=dict(key=key,n=0,flow=0.,vol=0.,fast=0.,slow=0.,pressure=0.,absorption=0.,peak_pressure=0.)
        s=state; s["n"]+=1
        adverse=-d*math.log(p/prev)
        flow=d*(2*buy-v)/v if v else 0.
        s["fast"]=.4*adverse+.6*s["fast"]
        s["slow"]+=(adverse-s["slow"])/s["n"]
        s["pressure"]=.3*flow+.7*s["pressure"]
        s["peak_pressure"]=min(s["peak_pressure"],s["pressure"])
        s["flow"]+=d*(2*buy-v);s["vol"]+=v
        span=float(row[2])-float(row[3])
        rejection=(p-float(row[3]))/span if d==1 and span>0 else (float(row[2])-p)/span if span>0 else 0.
        absorb=max(0.,-flow)*max(0.,rejection)
        s["absorption"]=.3*absorb+.7*s["absorption"]
        sigma=math.sqrt(max(wave.var or 0,1e-10))
        yield dict(e,features={"depth_rank":e["historical_rank"],"depth_volatility":e["depth_log"]/sigma,"deceleration":(s["slow"]-s["fast"])/sigma,"directional_flow":s["pressure"],"flow_recovery":s["pressure"]-s["peak_pressure"],"wave_flow":s["flow"]/s["vol"] if s["vol"] else 0.,"absorption_proxy":s["absorption"],"rejection":rejection,"rebound_volatility":e["reversal_log"]/sigma},entry_enabled=False)
