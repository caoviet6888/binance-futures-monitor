"""Research-only stop geometry; not exchange liquidation or order sizing."""
import math

def assess(rows,direction,entry,atr,leverage=100,margin=100,loss_fraction=.5,fee=.0005,slippage=.0005):
    if direction not in ("LONG","SHORT") or len(rows)<20: raise ValueError("direction or history")
    if not all(math.isfinite(x) and x>0 for x in (entry,atr,margin,leverage)) or not 0<loss_fraction<1 or not 0<=fee<.01 or not 0<=slippage<.01: raise ValueError("settings")
    d=1 if direction=="LONG" else -1
    pivot=min(float(r[3]) for r in rows[-20:]) if d==1 else max(float(r[2]) for r in rows[-20:])
    stop=pivot-d*.2*atr
    distance=d*(entry-stop)
    if distance<=0 or stop<=0: return {"status":"invalid_structure","execution":"disabled"}
    exit_price=stop*(1-d*slippage)
    loss_per_unit=d*(entry-exit_price)+fee*(entry+exit_price)
    risk_fraction=loss_per_unit/entry
    max_leverage=loss_fraction/risk_fraction
    estimated_loss=margin*leverage*risk_fraction
    return dict(status="research_feasible" if estimated_loss<=margin*loss_fraction else "abstain_risk_budget",execution="disabled",entry=entry,stop=stop,stop_pct=100*distance/entry,estimated_loss=estimated_loss,risk_budget=margin*loss_fraction,requested_leverage=leverage,theoretical_max_leverage=max_leverage,note="Assumes stop fill with fixed slippage; no guarantee. Exchange liquidation, funding, gaps and mark price not modeled.")
