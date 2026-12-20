import argparse,json,math,time,statistics
from pathlib import Path
from history import fetch,INTERVALS
from adaptive_wave import Wave
from dynamic_bottom import samples,score
from wave_multiscale_train import model

def transfer(rows,scale):
    w=Wave(scale); state=None; prev=None; out={}
    for r in rows:
        p=float(r[4]); v=float(r[5]); buy=float(r[9]); low=float(r[3]); high=float(r[2])
        e=w.update(r)
        if e and e["direction"]=="LONG" and prev:
            k=e["wave_start"]
            if state is None or state["k"]!=k:
                state=dict(k=k,low=low,n=0,sell=0.,buy=0.,down=0.,up=0.,fastsell=0.,fastdown=0.,fastflow=0.,absorb=0.,tests=0,away=False)
            s=state; flow=(2*buy-v)/max(v,1e-12); sell=max(0.,v-buy); ret=math.log(p/prev)
            a=.3 if s["n"] else 1.; s["n"]+=1
            s["sell"]+=sell;s["buy"]+=buy;s["down"]+=max(0.,-ret);s["up"]+=max(0.,ret)
            share=sell/max(v,1e-12)
            s["fastsell"]=(1-a)*s["fastsell"]+a*share
            s["fastdown"]=(1-a)*s["fastdown"]+a*max(0.,-ret)
            s["fastflow"]=(1-a)*s["fastflow"]+a*flow
            rejection=(p-low)/max(high-low,1e-12)
            s["absorb"]=(1-a)*s["absorb"]+a*share*rejection
            sigma=max(math.sqrt(max(w.var,1e-10)),1e-5)
            if low<s["low"]:s["low"]=low;s["away"]=False;s["tests"]=0
            elif s["away"] and low<=s["low"]*math.exp(.5*sigma):s["tests"]+=1;s["away"]=False
            if p>s["low"]*math.exp(sigma):s["away"]=True
            total=max(s["sell"]+s["buy"],1e-12)
            out[int(r[6])]=dict(transfer_sell_weakening=s["sell"]/total-s["fastsell"],
                transfer_impact=(s["down"]/s["n"]/max(s["sell"]/total,.01)-s["fastdown"]/max(s["fastsell"],.01))/sigma,
                transfer_flow=s["fastflow"],transfer_flow_change=s["fastflow"]-(s["buy"]-s["sell"])/total,
                transfer_absorption=s["absorb"],transfer_retests=math.log1p(s["tests"]),
                transfer_buy_response=max(0.,ret)/sigma*max(0.,flow),transfer_off_low=math.log(p/s["low"])/sigma)
        else:state=None
        prev=p
    return out

def evaluate(z,cuts):
    a,b=cuts
    tr=[r for r in z if r["end"]<a];va=[r for r in z if r["start"]>=a and r["end"]<b];te=[r for r in z if r["start"]>=b]
    counts=[len({r["start"] for r in q}) for q in (tr,va,te)]
    if min(counts)<40:return dict(status="insufficient",waves=counts)
    by={}
    for r in tr:by.setdefault(r["start"],[]).append(r)
    fit=[r for q in by.values() for r in q[::max(1,math.ceil(len(q)/8))]]
    if len({r["y"] for r in fit})<2:return dict(status="insufficient_classes",waves=counts)
    keys=sorted(fit[0]["features"]);base=[k for k in keys if not k.startswith("transfer_")]
    def pick(m,q,t):
        seen=set();out=[]
        for r in sorted(q,key=lambda r:r["t"]):
            if r["start"] not in seen and score(m,r)>=t:seen.add(r["start"]);out.append(r)
        return out
    def metrics(q):
        n=len(q);tp=sum(r["y"] for r in q)
        return dict(signals=n,tp=tp,precision=tp/n if n else None,median_gap_pct=statistics.median(100*(r["price"]/r["bottom"]-1) for r in q) if n else None,median_minutes_from_low=statistics.median((r["t"]-r["bottom_time"])/60000 for r in q) if n else None)
    result={}
    for name,ks in (("baseline",base),("transfer_only",[k for k in keys if k.startswith("transfer_")]),("combined",keys)):
        m=model(fit,va,ks);opts=[]
        for i in range(5,96,5):
            t=i/100;q=pick(m,va,t);n=len(q)
            if n<30:continue
            p=sum(r["y"] for r in q)/n
            lower=(p+1.96**2/(2*n)-1.96*math.sqrt(p*(1-p)/n+1.96**2/(4*n*n)))/(1+1.96**2/n)
            opts.append((lower,n,t))
        t=max(opts)[2] if opts else None
        result[name]=dict(threshold=t,validation=metrics(pick(m,va,t)) if t else metrics([]),holdout=metrics(pick(m,te,t)) if t else metrics([]),brier=sum((score(m,r)-r["y"])**2 for r in te)/len(te))
    return dict(status="research_only",waves=counts,**result)

def run(symbol,days):
    end=int(time.time()*1000);start=end-days*86400000;cuts=[start+int((end-start)*x) for x in (.6,.8)]
    out={};errors=[]
    for tf in ("15m","30m","1h","4h"):
        try:
            rows=sorted((r for r in fetch("usdm",symbol,tf,start,end) if int(r[6])<end),key=lambda r:int(r[0]))
            if len(rows)<200 or any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("history gaps")
            for scale in (2,4,8):
                f=transfer(rows,scale);z=samples(rows,scale)
                assert all(r["t"] in f for r in z)
                for r in z:r["features"].update(f[r["t"]])
                out[f"{tf}/{scale}"]=evaluate(z,cuts)
        except Exception as e:errors.append(dict(interval=tf,error=str(e)))
    return dict(symbol=symbol,results=out,errors=errors,execution="disabled",note="Matched completed-wave proxy; historical period reused; taker flow and candle rejection are absorption proxies, not order book; no PnL.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",required=True);p.add_argument("--days",type=int,default=365);a=p.parse_args()
    r=run(a.symbol,a.days);Path("control-transfer.json").write_text(json.dumps(r,indent=2));print(json.dumps(r));assert not r["errors"],r["errors"]
