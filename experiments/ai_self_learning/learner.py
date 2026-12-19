"""Experimental reversal learner. Offline only; no order execution."""
import math
import json
from pathlib import Path

def features(candles):
    """Closed candles only: rows [open, high, low, close, volume]."""
    if len(candles)<60: raise ValueError("Need 60 closed candles")
    c=[float(x[3]) for x in candles]
    def ema(xs,n):
        out=[xs[0]]
        for x in xs[1:]: out.append(out[-1]+2/(n+1)*(x-out[-1]))
        return out
    e9,e20=ema(c,9),ema(c,20)
    dif=[a-b for a,b in zip(ema(c,12),ema(c,26))]
    hist=[a-b for a,b in zip(dif,ema(dif,9))]
    p=c[-1]
    if p<=0: raise ValueError("Invalid price")
    v=[float(x[4]) for x in candles]
    return [(p/max(c[-30:])-1), (e9[-1]-e20[-1])/p,
            (e9[-1]-e9[-3])/p, (hist[-1]-hist[-3])/p,
            hist[-1]/p, (p-float(candles[-1][2]))/p,
            v[-1]/max(sum(v[-21:-1])/20,1e-12)-1,
            (p/c[-4]-1)]

class Learner:
    def __init__(self):
        self.w=[0.0]*8
        self.b=0.0
        self.count=0
    def predict(self,x):
        z=max(-35,min(35,self.b+sum(a*b for a,b in zip(self.w,x))))
        return 1/(1+math.exp(-z))
    def update(self,x,y,lr=.02):
        if y not in (0,1) or len(x)!=8: raise ValueError("Invalid sample")
        err=y-self.predict(x)
        self.w=[w+lr*err*a for w,a in zip(self.w,x)]
        self.b+=lr*err
        self.count+=1
    def save(self,path):
        Path(path).write_text(json.dumps(self.__dict__))
    @classmethod
    def load(cls,path):
        obj=cls()
        obj.__dict__.update(json.loads(Path(path).read_text()))
        return obj

def outcome(candles,entry,atr,direction=1,horizon=12):
    """First barrier hit; ambiguous same-bar hits excluded."""
    if atr<=0 or direction not in (-1,1): raise ValueError("Invalid barrier")
    if len(candles)<horizon: return None
    for row in candles[:horizon]:
        hi,lo=float(row[1]),float(row[2])
        win=hi>=entry+2*atr if direction==1 else lo<=entry-2*atr
        loss=lo<=entry-atr if direction==1 else hi>=entry+atr
        if win and loss: return None
        if win: return 1
        if loss: return 0
    return 0
