"""Causal reversal pattern descriptors, not confirmed trading signals."""
from train import rsi

def describe(rows,direction=1):
    if len(rows)<120 or direction not in (1,-1): raise ValueError("120 candles and valid direction required")
    c=[direction*float(r[4]) for r in rows]
    v=[float(r[5]) for r in rows]
    span=max(abs(c[-1]),1e-12)
    pivots=[i for i in range(len(c)-40,len(c)-2) if c[i]<=min(c[i-2:i+3])]
    prior=pivots[-2] if len(pivots)>=2 else None
    recent=pivots[-1] if pivots else None
    delta=sum(direction*(2*float(r[9])-float(r[5])) for r in rows[-5:])
    total=sum(v[-5:])
    flow=delta/total if total else 0
    rebound=(c[-1]-min(c[-8:]))/span
    decline=(max(c[-40:-8])-min(c[-8:]))/span
    retest=prior is not None and abs(c[recent]-c[prior])/span<=.015
    divergence=prior is not None and c[recent]<c[prior] and rsi(c[:recent+1],14)>rsi(c[:prior+1],14)+.03
    return {"M01_v_recovery":decline>=.03 and rebound>=.01,
            "M02_retest":retest and rebound>=.005,
            "M03_rsi_divergence":divergence,
            "M04_directional_flow":flow>=.15 and v[-1]>1.5*sum(v[-21:-1])/20,
            "flow_ratio":flow,"rebound":rebound,"prior_decline":decline}

def classify_outcome(label):
    # M05 is a retrospective failure label, never an input feature.
    return "M05_failed_or_expired" if label==0 else "successful" if label==1 else "unresolved"
