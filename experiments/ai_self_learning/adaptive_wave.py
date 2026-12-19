"""Research only. Variable-length directional changes, no fixed candle lookback."""
import math
from bisect import bisect_right,insort

class Wave:
    def __init__(self,scale=3):
        self.scale=scale; self.var=None; self.prev=None; self.anchor=None; self.extreme=None; self.direction=0; self.depths={1:[],-1:[]}; self.start=None; self.flow=0.; self.volume=0.
    def update(self,row):
        t=int(row[6]); p=float(row[4]); v=float(row[5]); buy=float(row[9])
        if not all(math.isfinite(x) for x in (p,v,buy)) or p<=0 or v<0 or not 0<=buy<=v: raise ValueError("invalid candle")
        if self.prev is None:
            self.prev=p; self.anchor=p; self.extreme=p; self.start=t; return None
        ret=math.log(p/self.prev); prior=self.var
        self.var=ret*ret if prior is None else .97*prior+.03*ret*ret
        self.prev=p
        threshold=self.scale*math.sqrt(max(prior or 0,1e-10))
        self.flow+=2*buy-v; self.volume+=v
        if self.direction==0:
            change=math.log(p/self.anchor)
            if abs(change)>=threshold: self.direction=1 if change>0 else -1; self.extreme=p
            return None
        d=self.direction
        if d*math.log(p/self.extreme)>0: self.extreme=p
        depth=abs(math.log(self.extreme/self.anchor))
        hist=self.depths[d]
        rank=bisect_right(hist,depth)/len(hist) if hist else None
        reversal=-d*math.log(p/self.extreme)
        event=dict(direction="LONG" if d==-1 else "SHORT",wave_start=self.start,observed_at=t,depth_log=depth,depth_percent=100*abs(self.extreme/self.anchor-1),historical_rank=rank,completed_waves=len(hist),reversal_log=reversal,flow_ratio=self.flow/self.volume if self.volume else None,status="watch",execution="disabled")
        if reversal>=threshold:
            event["status"]="reversal_observed"
            insort(hist,depth)
            self.anchor=self.extreme; self.extreme=p; self.direction=-d; self.start=t; self.flow=0.; self.volume=0.
        return event

def replay(rows,scale=3):
    w=Wave(scale); out=[]; last=None
    for r in rows:
        t=int(r[6])
        if last is not None and t<=last: raise ValueError("nonchronological candles")
        last=t; e=w.update(r)
        if e is not None: out.append(e)
    return out
