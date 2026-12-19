"""Independent causal selloff state detector; research only."""
import math
def detect(rows):
    mu=.001;var=1e-6;flowbase=.15;peak=None;state=0;start=0;low=0.;age=0;pressure=0.;impact_peak=0.;prev=None
    for i,r in enumerate(rows):
        p=float(r[4]);v=float(r[5]);buy=float(r[9]);lo=float(r[3]);hi=float(r[2]);t=int(r[6])
        if prev is None:prev=p;peak=p;continue
        ret=math.log(p/prev);sigma=max(1e-5,math.sqrt(var));sell=max(0.,1-2*buy/v) if v>0 else 0.
        pressure=.3*sell+.7*pressure
        impact=max(0.,-ret)/max(.05,sell)/sigma
        rejection=(p-lo)/max(1e-12,hi-lo)
        if state==0:
            peak=max(peak,p)
            if i>=100 and math.log(peak/p)>4*sigma:
                state=1;start=int(r[0]);low=lo;age=0;impact_peak=impact
        else:
            age+=1;low=min(low,lo);impact_peak=max(impact_peak,impact)
            if math.log(p/low)>4*sigma or p>=peak:
                state=0;peak=p
            elif state==1 and sell>max(.15,flowbase) and -ret>sigma:state=2
            elif state==2 and sell>flowbase and impact<.5*impact_peak and rejection>.5:state=3
            elif state==3 and pressure<flowbase and impact<.5*impact_peak:
                state=4
                yield dict(start=start,t=t,stage="supply_exhaustion",features=dict(depth=math.log(peak/p)/sigma,age=math.log1p(age),pressure=pressure,impact=impact,rejection=rejection,flow=2*buy/v-1 if v>0 else 0.))
            elif state==4 and v>0 and buy/v>.5 and ret>0:
                state=5
                yield dict(start=start,t=t,stage="flow_turn",features=dict(depth=math.log(peak/p)/sigma,age=math.log1p(age),pressure=pressure,impact=impact,rejection=rejection,flow=2*buy/v-1))
        var=.98*var+.02*ret*ret;flowbase=.98*flowbase+.02*sell;prev=p
