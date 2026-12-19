"""Causal sell-impact exhaustion features, not order-book measurements."""
import math
from wave_transition import describe
def impact_events(rows,scale):
    idx={int(r[6]):i for i,r in enumerate(rows)}
    state=None
    for e in describe(rows,scale):
        i=idx[e["observed_at"]]
        if i<1:continue
        r=rows[i];p=float(r[4]);prev=float(rows[i-1][4]);v=float(r[5]);buy=float(r[9])
        key=(e["wave_start"],e["direction"])
        if state is None or state["key"]!=key:state=dict(key=key,n=0,sell=0.,drop=0.,fast_sell=0.,fast_drop=0.,peak=0.,absorb=0.)
        s=state; sell=max(0.,1-2*buy/v) if v>0 else 0.;drop=max(0.,math.log(prev/p))
        s["n"]+=1;s["sell"]+=sell;s["drop"]+=drop
        s["fast_sell"]=.35*sell+.65*s["fast_sell"];s["fast_drop"]=.35*drop+.65*s["fast_drop"]
        impact=s["fast_drop"]/max(.05,s["fast_sell"]);s["peak"]=max(s["peak"],impact)
        span=float(r[2])-float(r[3]);reject=(p-float(r[3]))/span if span>0 else 0.
        s["absorb"]=.35*sell*reject+.65*s["absorb"]
        f=dict(e["features"]);f.update(impact_relative=impact/max(1e-8,s["peak"]),impact_vs_wave=impact/max(1e-8,s["drop"]/max(.05,s["sell"])),sell_exhaustion=s["sell"]/s["n"]-s["fast_sell"],sell_absorption=s["absorb"],sell_without_drop=sell*reject,impact_recovery=max(0.,s["peak"]-impact)*100)
        yield dict(e,features=f)
