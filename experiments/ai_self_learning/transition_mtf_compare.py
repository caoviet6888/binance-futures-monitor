import argparse,json,time,math,bisect
from pathlib import Path
from history import fetch,INTERVALS
from wave_transition import describe
from wave_early_train import KEYS
from wave_multiscale_train import model

def run(symbol,days):
    end=int(time.time()*1000);out={};errors=[]
    frames={};contexts={}
    for tf in ("15m","30m","1h","4h"):
        try:
            step=INTERVALS[tf]
            rows=sorted((r for r in fetch("usdm",symbol,tf,end-days*86400000,end) if int(r[6])<end),key=lambda r:int(r[0]))
            if len(rows)<300 or any(int(b[0])-int(a[0])!=step for a,b in zip(rows,rows[1:])):raise ValueError("history gap")
            frames[tf]=rows
            events=list(describe(rows,4));contexts[tf]=([e["observed_at"] for e in events],events)
        except Exception as e:errors.append(dict(interval=tf,error=str(e)))
    for tf,rows in frames.items():
        try:
            idx={int(r[6]):i for i,r in enumerate(rows)};cut=int(rows[int(.8*len(rows))][0])
            for scale in (2,4,6,8):
                z=[];seen=set()
                for e in describe(rows,scale):
                    if e["direction"]!="LONG" or e["status"]!="watch" or e["completed_waves"]<10:continue
                    i=idx[e["observed_at"]];start=int(e["wave_start"])
                    if start in seen or i<14 or i+12>=len(rows):continue
                    seen.add(start)
                    atr=sum(max(float(rows[j][2])-float(rows[j][3]),abs(float(rows[j][2])-float(rows[j-1][4])),abs(float(rows[j][3])-float(rows[j-1][4]))) for j in range(i-13,i+1))/14
                    if atr<=0:continue
                    future=rows[i+1:i+13];entry=float(future[0][1]);hit=False;retest=False;y=0;amb=False
                    for r in future:
                        hi,lo,close=map(float,r[2:5])
                        if lo<=entry-atr:
                            amb=hi>=entry+atr;break
                        if hit and lo<=entry:retest=True
                        if hi>=entry+atr:hit=True
                        if hi>=entry+3*atr and close>=entry+2*atr:
                            amb=lo<=entry;y=int(not retest and not amb);break
                    if amb:continue
                    features=dict(e["features"])
                    for other in ("15m","30m","1h","4h"):
                        ts,ev=contexts.get(other,([],[]));j=bisect.bisect_right(ts,e["observed_at"])-1
                        valid=j>=0 and e["observed_at"]-ts[j]<INTERVALS[other]
                        features[other+"_available"]=int(valid)
                        features[other+"_long"]=int(valid and ev[j]["direction"]=="LONG")
                        for f in ("depth_rank","directional_flow","flow_recovery","rebound_volatility"):
                            features[other+"_"+f]=float(ev[j]["features"][f]) if valid else 0.
                    z.append(dict(t=int(future[0][0]),start=start,end=int(future[-1][6]),features=features,y=y))
                # Only development period; keep final 20% untouched.
                z=[r for r in z if r["end"]<cut]
                k=tf+"/"+str(scale)
                if len(z)<300:out[k]=dict(status="insufficient_data",count=len(z));continue
                a=z[int(.7*len(z))]["t"];tr=[r for r in z if r["end"]<a];te=[r for r in z if r["start"]>=a]
                if min(len(tr),len(te))<60 or len({r["y"] for r in tr})<2:out[k]=dict(status="insufficient_split");continue
                keys=list(tr[0]["features"]);dynamic=keys[:37];base=sum(r["y"] for r in tr)/len(tr)
                old=model(tr,te,list(KEYS));new=model(tr,te,dynamic);multi=model(tr,te,keys)
                out[k]=dict(status="research_only",train=len(tr),test=len(te),positives=sum(r["y"] for r in te),baseline_brier=sum((base-r["y"])**2 for r in te)/len(te),static_brier=old["brier"],dynamic_brier=new["brier"],multiframe_brier=multi["brier"],multiframe_features=len(keys),dynamic_features=len(dynamic),improved=new["brier"]<old["brier"])
        except Exception as e:errors.append(dict(interval=tf,error=str(e)))
    return dict(symbol=symbol,models=out,errors=errors,execution="disabled",note="Matched earliest watch per wave, development-only comparison; final 20% excluded. No profitability claim.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",required=True);p.add_argument("--days",type=int,default=730);p.add_argument("--out",required=True);a=p.parse_args();r=run(a.symbol,a.days);Path(a.out).write_text(json.dumps(r));print(json.dumps(r))
