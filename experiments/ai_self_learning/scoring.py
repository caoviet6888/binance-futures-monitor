"""Explainable heuristic reversal score, separate from learned probabilities."""
import math
from train import extract
from patterns import describe

WEIGHTS={"structure":.25,"flow":.25,"macd":.15,"ema":.15,"rsi":.10,"similarity":.10}
def clamp(x): return max(0.,min(1.,x))
def score(rows,direction,similarity=None):
    if direction not in (-1,1): raise ValueError("Invalid direction")
    x=extract(rows); p=describe(rows,direction)
    components={
      "structure":clamp(.5*float(p["M01_v_recovery"])+.3*float(p["M02_retest"])+.2*clamp(p["rebound"]/.02)),
      "flow":clamp(p["flow_ratio"]/.3)*clamp((x[6]+.5)/1.0),
      "macd":clamp(.5+direction*x[3]/2),
      "ema":clamp(.5+direction*x[2]/2),
      "rsi":clamp(.5*float(p["M03_rsi_divergence"])+.5*clamp(.5+direction*x[10]/2)),
      "similarity":None}
    if similarity is not None:
        if not math.isfinite(similarity) or not 0<=similarity<=1: raise ValueError("Invalid similarity")
        components["similarity"]=similarity
    available=sum(WEIGHTS[k] for k,v in components.items() if v is not None)
    total=sum(WEIGHTS[k]*v for k,v in components.items() if v is not None)
    return dict(score=round(100*total,2),coverage=round(100*available,2),components=components,weights=WEIGHTS.copy(),mode="heuristic_research",execution="disabled",probability=None)
