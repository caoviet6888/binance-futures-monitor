import argparse,json,math
from pathlib import Path
from collections import defaultdict
from balanced_bottom import collect,CLASSES
from history import fetch,INTERVALS
from adaptive_wave import Wave
from dynamic_bottom import score
from wave_multiscale_train import model

def handoff(rows,scale):
    w=Wave(scale); out={}; s=None
    for r in rows:
        prev=w.prev; variance=w.var
        e=w.update(r)
        if not e or e["direction"]!="LONG":
            s=None;continue
        p,h,l,v,b=map(float,(r[4],r[2],r[3],r[5],r[9]))
        if s is None or s["key"]!=e["wave_start"]:
            s=dict(key=e["wave_start"],n=0,vol=0.,sell=0.,impact=0.,buyimpact=0.,low=l,tests=0,held=0,fast=0.,peak=0.,absorb=0.)
        sig=math.sqrt(max(variance or 0,1e-10))
        ret=math.log(p/prev)/sig
        share=(v-b)/max(v,1e-12)
        rel=v/max(s["vol"]/max(s["n"],1),v if not s["n"] else 1e-12)
        sell=share*min(rel,10); buy=(1-share)*min(rel,10)
        impact=max(0,-ret)/max(sell,.1)
        prior=s["impact"]/max(s["n"],1)
        flow=(1-2*share)*min(rel,10)
        s["fast"]=.7*s["fast"]+.3*flow
        s["peak"]=min(s["peak"],s["fast"])
        test=share>.5 and l<=s["low"]*math.exp(.5*sig)
        if test:
            s["tests"]+=1
            s["held"]+=int(p>=s["low"] and l>=s["low"]*math.exp(-.5*sig))
        s["low"]=min(s["low"],l)
        absorb=sell*max(0,(p-l)/max(h-l,1e-12))/(1+max(0,-ret))
        s["absorb"]=.7*s["absorb"]+.3*absorb
        s["n"]+=1;s["vol"]+=v;s["sell"]+=sell;s["impact"]+=impact;s["buyimpact"]+=max(0,ret)*buy
        out[int(r[6])]=dict(handoff_impact_drop=prior-impact,handoff_absorb=s["absorb"],handoff_flow_recovery=s["fast"]-s["peak"],handoff_buy_response=max(0,ret)*buy,handoff_sell_pressure=sell-s["sell"]/s["n"],handoff_hold_ratio=s["held"]/max(s["tests"],1),handoff_tests=math.log1p(s["tests"]),handoff_buy_cumulative=s["buyimpact"]/s["n"])
    return out

def enrich(symbol,end,days):
    z=collect(symbol,end,days)
    for tf in ("15m","30m","1h","4h"):
        rows=sorted((r for r in fetch("usdm",symbol,tf,end-days*86400000,end) if int(r[6])<end),key=lambda r:int(r[0]))
        if any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("history gaps")
        for scale in (2,4,8):
            f=handoff(rows,scale)
            for r in z:
                if r["interval"]==tf and r["scale"]==scale:r["features"].update(f[r["t"]])
    return z

def compare(z,cuts):
    a,b=cuts
    tr=[dict(r,y=int(r["state"]=="reversal")) for r in z if r["end"]<a]
    va=[dict(r,y=int(r["state"]=="reversal")) for r in z if r["start"]>=a and r["end"]<b]
    te=[dict(r,y=int(r["state"]=="reversal")) for r in z if r["start"]>=b]
    if any(len(q)<100 or sum(r["y"] for r in q)<30 or sum(not r["y"] for r in q)<30 for q in (tr,va,te)):return dict(status="insufficient",counts=list(map(len,(tr,va,te))))
    keys=sorted(tr[0]["features"]);out={}
    for name,ks in (("old",[k for k in keys if not k.startswith("handoff_")]),("new",[k for k in keys if k.startswith("handoff_")]),("combined",keys)):
        m=model(tr,va,ks)
        def metrics(q,t):
            p=[r for r in q if score(m,r)>=t];tp=sum(r["y"] for r in p);n=sum(r["y"] for r in q)
            return dict(selected=len(p),tp=tp,fp=len(p)-tp,precision=tp/len(p) if p else None,recall=tp/n,f1=2*tp/(len(p)+n))
        opts=[(metrics(va,i/100)["f1"],i/100) for i in range(5,96,5) if metrics(va,i/100)["selected"]>=30]
        t=max(opts)[1] if opts else None
        out[name]=dict(threshold=t,holdout=metrics(te,t) if t is not None else None,brier=sum((score(m,r)-r["y"])**2 for r in te)/len(te))
    return dict(status="research_only",counts=list(map(len,(tr,va,te))),**out)

if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol");p.add_argument("--end",type=int,required=True);p.add_argument("--days",type=int,default=365);p.add_argument("--inputs",nargs="+");a=p.parse_args()
    if a.symbol:Path("handoff-samples.json").write_text(json.dumps(enrich(a.symbol,a.end,a.days)))
    else:
        z=[r for f in a.inputs for r in json.loads(Path(f).read_text())];start=a.end-a.days*86400000
        out={f"{tf}/{s}":compare([r for r in z if r["interval"]==tf and r["scale"]==s],[start+int((a.end-start)*x) for x in (.6,.8)]) for tf in ("15m","30m","1h","4h") for s in (2,4,8)}
        report=dict(results=out,execution="disabled",note="Matched single-stage ablation, not direct V5.03 comparison. Candle taker-flow proxies, reused historical period, no PnL.")
        Path("handoff-report.json").write_text(json.dumps(report));print(json.dumps(report))
