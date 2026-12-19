"""Research-only stop based on the observed variable-length wave."""
import math
from wave_exhaustion import observations

def assess_wave(rows,direction,scale,asof,entry,margin=100.,leverage=100.,loss_fraction=.5,fee=.0005,slippage=.0005):
    if direction not in ("LONG","SHORT") or not all(math.isfinite(v) for v in (scale,entry,margin,leverage,loss_fraction,fee,slippage)) or min(scale,entry,margin,leverage)<=0 or not 0<loss_fraction<1 or not 0<=fee<1 or not 0<=slippage<1:raise ValueError("invalid settings")
    closed=[r for r in rows if int(r[6])<asof]
    event=None
    for event in observations(closed,scale):pass
    base=dict(execution="disabled",direction=direction,scale=scale,asof=asof)
    if event is None or event["direction"]!=direction or event["status"]!="watch" or event["observed_at"]!=int(closed[-1][6]):return dict(base,status="abstain_no_active_wave")
    segment=[r for r in closed if int(r[6])>=event["wave_start"]]
    if not segment:return dict(base,status="abstain_no_structure")
    d=1 if direction=="LONG" else -1
    pivot=min(float(r[3]) for r in segment) if d==1 else max(float(r[2]) for r in segment)
    # Volatility buffer derived from the entire observed wave, not a fixed lookback.
    ranges=[float(r[2])-float(r[3]) for r in segment]
    buffer=.2*sum(ranges)/len(ranges)
    stop=pivot-d*buffer
    if stop<=0 or d*(entry-stop)<=0:return dict(base,status="abstain_invalid_stop")
    exit_price=stop*(1-d*slippage)
    risk=(d*(entry-exit_price)+fee*(entry+exit_price))/entry
    loss=margin*leverage*risk
    return dict(base,status="research_feasible" if loss<=margin*loss_fraction else "abstain_risk_budget",wave_start=event["wave_start"],wave_candles=len(segment),pivot=pivot,stop=stop,buffer=buffer,estimated_loss=loss,max_leverage=loss_fraction/risk,margin=margin,loss_budget=margin*loss_fraction,note="Wave start is detector confirmation, not guaranteed true pivot. No funding, gaps or liquidation model.")
