import math
from wave_exhaustion import observations
from wave_early_train import KEYS

def describe(rows,scale):
    states={}
    for e in observations(rows,scale):
        key=(e["wave_start"],e["direction"])
        f=e["features"]
        # Unknown historical ranks during warm-up are not numeric observations.
        if any(f.get(k) is None or not math.isfinite(float(f[k])) for k in KEYS):
            states.clear()
            continue
        if key not in states:
            states={key:dict(n=0,first=dict(f),mean=dict(f),fast=dict(f),low=dict(f),high=dict(f))}
        s=states[key];s["n"]+=1;n=s["n"]
        out=dict(f)
        for k in KEYS:
            v=float(f[k]);s["mean"][k]+=(v-s["mean"][k])/n
            s["fast"][k]=.35*v+.65*s["fast"][k]
            s["low"][k]=min(s["low"][k],v);s["high"][k]=max(s["high"][k],v)
            out[k+"_change"]=v-s["first"][k]
            out[k+"_acceleration"]=s["fast"][k]-s["mean"][k]
            out[k+"_recovery"]=v-s["low"][k]
        out["wave_age_log"]=math.log1p(n)
        yield dict(e,features=out)
