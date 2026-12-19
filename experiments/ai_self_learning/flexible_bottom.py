"""Independent parallel bottom routes; causal research only."""
import math
def detect(rows):
    peak=None;prev=None;var=1e-6;pressure=0.;base=.15;active=False
    for i,r in enumerate(rows):
        p,h,l,v,b=map(float,[r[4],r[2],r[3],r[5],r[9]])
        if prev is None:prev=peak=p;continue
        ret=math.log(p/prev);sigma=max(1e-5,math.sqrt(var));flow=2*b/v-1 if v>0 else 0.;sell=max(0.,-flow);old=pressure;pressure=.3*sell+.7*pressure
        if not active:
            peak=max(peak,p)
            if i>=100 and math.log(peak/p)>3*sigma:
                active=True;start=int(r[0]);low=l;age=0;seen=set();impactmax=0.;rebounded=False
        if active:
            age+=1;prior=low;low=min(low,l);impact=max(0.,-ret)/max(.05,sell)/sigma;impactmax=max(impactmax,impact);reject=(p-l)/max(1e-12,h-l);rebound=math.log(p/low)/sigma
            routes=[ret>sigma and flow>0, sell>base and impact<.5*impactmax and reject>.5,l<prior and reject>.7,pressure<old and pressure<base and impact<.5*impactmax,rebounded and l<=prior*math.exp(sigma) and reject>.5]
            f=dict(depth=math.log(peak/p)/sigma,age=math.log1p(age),pressure=pressure,impact=impact,rejection=reject,flow=flow,rebound=rebound,pressure_change=pressure-old)
            for k,hit in enumerate(routes):
                if hit and k not in seen:
                    seen.add(k);yield dict(start=start,t=int(r[6]),route=k+1,features=dict(f,**{"route_"+str(j+1):float(j==k) for j in range(5)}))
            rebounded=rebounded or rebound>1.5
            if rebound>4 or p>=peak:active=False;peak=p
        var=.98*var+.02*ret*ret;base=.98*base+.02*sell;prev=p
