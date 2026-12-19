"""Offline diagnostic; not an exchange liquidation simulator."""
import math

def simulate(rows,atr,equity=1000.,margin_fraction=.5,leverage=50.,fee=.0005,slippage=.0005):
    if not rows or min(atr,equity,margin_fraction,leverage)<=0 or margin_fraction>1:raise ValueError("invalid inputs")
    entry=float(rows[0][1])*(1+slippage)
    margin=equity*margin_fraction
    qty=margin*leverage/entry
    stop=entry-atr
    # Optimistic zero-margin boundary; actual liquidation can occur earlier.
    boundary=entry*(1-1/leverage+2*fee)
    if stop<=boundary or stop<=0:return dict(status="abstain_margin",execution="disabled")
    remaining=1.;stage=0;net=-qty*entry*fee;exits=[]
    def close(price,fraction,reason):
        nonlocal net,remaining
        price*=1-slippage
        net+=qty*fraction*(price-entry-price*fee)
        remaining-=fraction
        exits.append(dict(price=price,fraction=fraction,reason=reason))
    for row in rows:
        op,hi,lo=map(float,row[1:4])
        if lo<=stop:
            close(min(op,stop),remaining,"stop" if stage==0 else "entry_stop");break
        while stage<3 and hi>=entry+(stage+1)*atr:
            close(entry+(stage+1)*atr,min(remaining,(.3,.3,.4)[stage]),"TP"+str(stage+1))
            stage+=1
            if stage==1:stop=entry
            # Conservative same-bar ambiguity after TP1: stop remaining at entry.
            if stage==1 and lo<=entry and remaining>1e-9:
                close(entry,remaining,"entry_stop_ambiguous");break
        if remaining<=1e-9:break
    if remaining>1e-9:close(float(rows[-1][4]),remaining,"timeout")
    return dict(status="simulated",pnl=net,margin=margin,entry=entry,exits=exits,execution="disabled",note="No actual liquidation, funding or maintenance margin model; gap losses can exceed margin.")
