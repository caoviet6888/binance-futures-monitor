"""Offline V1.3 walk-forward experiment. No live orders."""
import argparse,json,math,time
from pathlib import Path
from history import fetch,INTERVALS
from learner import features,outcome

def rsi(c,n):
    d=[b-a for a,b in zip(c,c[1:])]
    g=sum(max(x,0) for x in d[:n])/n
    l=sum(max(-x,0) for x in d[:n])/n
    for x in d[n:]:
        g=(g*(n-1)+max(x,0))/n
        l=(l*(n-1)+max(-x,0))/n
    return g/(g+l) if g+l else .5

def extract(w):
    c=[float(r[4]) for r in w]
    x=features([r[1:6] for r in w])
    def flow(rows):
        v=sum(float(r[5]) for r in rows)
        return sum(2*float(r[9])-float(r[5]) for r in rows)/v if v else 0
    x += [rsi(c,7),rsi(c,21),rsi(c,7)-rsi(c[:-3],7),flow(w[-1:]),flow(w[-5:]),flow(w[-20:])]
    return [max(-10,min(10,a/s)) for a,s in zip(x,[.05,.02,.01,.005,.01,.02,2,.02,1,1,.2,1,1,1])]

def samples(rows,interval,direction):
    from patterns import describe
    step=INTERVALS[interval]
    for i in range(119,len(rows)-13,4):
        block=rows[i-119:i+14]
        if any(int(b[0])-int(a[0])!=step for a,b in zip(block,block[1:])): continue
        w=rows[i-119:i+1]
        c=float(w[-1][4])
        # Candidate selection uses only available history.
        if direction==1 and c>min(float(r[3]) for r in w[-20:])*1.03: continue
        if direction==-1 and c<max(float(r[2]) for r in w[-20:])*.97: continue
        atr=sum(max(float(b[2])-float(b[3]),abs(float(b[2])-float(a[4])),abs(float(b[3])-float(a[4]))) for a,b in zip(w[-15:-1],w[-14:]))/14
        if atr<=0: continue
        entry=float(rows[i+1][1])
        y=outcome([r[1:6] for r in rows[i+1:i+13]],entry,atr,direction,12)
        if y is not None: yield (int(w[0][0]),int(w[-1][6]),int(rows[i+12][6]),extract(w),y,describe(w,direction))

class Model:
    def __init__(self): self.w=[0.]*14; self.b=0.
    def predict(self,x): return 1/(1+math.exp(-max(-35,min(35,self.b+sum(a*b for a,b in zip(self.w,x))))))
    def update(self,x,y):
        e=y-self.predict(x)
        self.w=[w+.01*(e*a-.001*w) for w,a in zip(self.w,x)]
        self.b+=.01*e

def evaluate(data,cut):
    train=sorted([r for r in data if r[2]<cut],key=lambda r:r[1])
    test=[r for r in data if r[0]>=cut]
    if len(train)<100 or len(test)<30 or len({r[4] for r in train})<2: return {"status":"insufficient_data","train":len(train),"test":len(test)}
    # Inner chronological validation: choose threshold without seeing test.
    inner=train[int(len(train)*.7)][1]
    fit=[r for r in train if r[2]<inner]
    val=[r for r in train if r[0]>=inner]
    if len(fit)<50 or len(val)<30 or len({r[4] for r in fit})<2:
        return {"status":"insufficient_validation","train":len(train),"test":len(test),"validation":len(val)}
    pilot=Model()
    for _,_,_,x,y,_ in fit: pilot.update(x,y)
    vp=[(pilot.predict(r[3]),r[4]) for r in val]
    options=[]
    for threshold in (.5,.55,.6,.65,.7,.75,.8,.85,.9):
        ys=[y for s,y in vp if s>=threshold]
        if len(ys)<20: continue
        n=len(ys); rate=sum(ys)/n; z=1.96
        lower=(rate+z*z/(2*n)-z*math.sqrt(rate*(1-rate)/n+z*z/(4*n*n)))/(1+z*z/n)
        options.append((lower,n,threshold))
    threshold=max(options)[2] if options else None
    # Keep the fitted model frozen so the selected threshold stays applicable.
    m=pilot
    p=[(m.predict(x),y) for _,_,_,x,y,_ in test]
    selected=[y for s,y in p if threshold is not None and s>=threshold]
    stats={}
    for key in ("M01_v_recovery","M02_retest","M03_rsi_divergence","M04_directional_flow"):
        subset=[(m.predict(r[3]),r[4]) for r in test if r[5][key]]
        chosen=[y for s,y in subset if threshold is not None and s>=threshold]
        stats[key]={"count":len(subset),"success_rate":sum(y for s,y in subset)/len(subset) if subset else None,"selected":len(chosen),"selected_success_rate":sum(chosen)/len(chosen) if chosen else None}
    stats["M05_failed_or_expired"]={"count":sum(1-y for s,y in p)}
    return dict(threshold=threshold,fit_count=len(fit),validation_count=len(val),threshold_status="selected" if threshold is not None else "abstain",pattern_stats=stats,status="experimental",train=len(train),test=len(test),base_rate=sum(y for s,y in p)/len(p),brier=sum((s-y)**2 for s,y in p)/len(p),selected=len(selected),selected_success_rate=sum(selected)/len(selected) if selected else None,weights=m.w,bias=m.b)

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--symbols",nargs="+",default=["BTCUSDT","ENSOUSDT"])
    p.add_argument("--group", action="append", default=[])
    p.add_argument("--days",type=int,default=180)
    p.add_argument("--out",required=True)
    a=p.parse_args()
    if not 30<=a.days<=365: p.error("days must be 30..365")
    if a.group:
        groups=json.loads(Path(__file__).with_name("universe.json").read_text())["groups"]
        if any(g!="ALL" and g not in groups for g in a.group): p.error("Unknown group")
        chosen=groups.keys() if "ALL" in a.group else a.group
        a.symbols=list(dict.fromkeys(s for g in chosen for s in groups[g]))
    end=int(time.time()*1000); start=end-a.days*86400000; cut=start+int((end-start)*.7)
    report={}; errors=[]
    for interval in ("30m","1h","4h"):
        data={1:[],-1:[]}
        for symbol in a.symbols:
            try:
                rows=fetch("usdm",symbol,interval,start,end)
                for d in data: data[d].extend(samples(rows,interval,d))
            except Exception as e: errors.append(dict(symbol=symbol,interval=interval,error=str(e)))
        report[interval]={name:evaluate(data[d],cut) for d,name in [(1,"LONG"),(-1,"SHORT")]}
    Path(a.out).write_text(json.dumps(dict(report=report,errors=errors,cut=cut),indent=2))
if __name__=="__main__": main()
