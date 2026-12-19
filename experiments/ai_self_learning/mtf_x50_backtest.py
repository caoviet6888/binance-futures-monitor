import argparse,json,time,math,bisect
from pathlib import Path
from history import fetch,INTERVALS
from wave_transition import describe
from wave_early_train import KEYS
from wave_multiscale_train import model
from long_x50 import simulate
SELECT={'DOGEUSDT':['30m/2'],'ETHUSDT':['30m/2'],'AAVEUSDT':['15m/6'],'XRPUSDT':['15m/2','1h/2'],'ADAUSDT':['30m/2','15m/2'],'WIFUSDT':['30m/2'],'SOLUSDT':['30m/2'],'RENDERUSDT':['15m/4']}

def run(symbol,days):
    end=1797714000000;out={};errors=[]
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
                if tf+"/"+str(scale) not in SELECT[symbol]:continue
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
                    if amb and int(future[0][0])<cut:continue
                    features=dict(e["features"])
                    for other in ("15m","30m","1h","4h"):
                        ts,ev=contexts.get(other,([],[]));j=bisect.bisect_right(ts,e["observed_at"])-1
                        valid=j>=0 and e["observed_at"]-ts[j]<INTERVALS[other]
                        features[other+"_available"]=int(valid)
                        features[other+"_long"]=int(valid and ev[j]["direction"]=="LONG")
                        for f in ("depth_rank","directional_flow","flow_recovery","rebound_volatility"):
                            features[other+"_"+f]=float(ev[j]["features"][f]) if valid else 0.
                    z.append(dict(t=int(future[0][0]),start=start,end=int(future[-1][6]),features=features,y=y,future=future,atr=atr))
                k=tf+"/"+str(scale)
                dev=[r for r in z if r["end"]<cut];hold=[r for r in z if r["start"]>=cut]
                if len(dev)<300:out[k]=dict(status="insufficient_data");continue
                a=dev[int(.7*len(dev))]["t"];tr=[r for r in dev if r["end"]<a];va=[r for r in dev if r["start"]>=a]
                if min(len(tr),len(va))<60 or len({r["y"] for r in tr})<2:out[k]=dict(status="insufficient_split");continue
                keys=list(tr[0]["features"]);m=model(tr,va,keys)
                def score(r):
                    return 1/(1+math.exp(-max(-35,min(35,m["bias"]+sum(w*max(-10,min(10,r["features"][f])) for w,f in zip(m["weights"],keys))))))
                def trades(rs,threshold):
                    equity=1000.;peak=equity;dd=0.;busy=0;records=[];excluded=0
                    for r in rs:
                        if r["t"]<busy or score(r)<threshold or equity<=0:continue
                        p=simulate(r["future"],r["atr"],equity=equity)
                        if p["status"]!="simulated":excluded+=1;continue
                        equity+=p["pnl"];peak=max(peak,equity);dd=max(dd,(peak-equity)/peak);busy=r["end"]+1
                        records.append(p)
                    return dict(trades=len(records),wins=sum(p["pnl"]>0 for p in records),equity=equity,pnl=equity-1000,drawdown=dd,excluded=excluded,records=records)
                candidates=[]
                for th in (.05,.075,.1,.125,.15,.2,.25,.3,.4,.5):
                    v=trades(va,th)
                    if v["trades"]>=30 and v["pnl"]>0:candidates.append((v["pnl"],th))
                if not candidates:out[k]=dict(status="abstain_calibration",holdout_candidates=len(hold));continue
                th=max(candidates)[1];out[k]=dict(status="paper_only",threshold=th,holdout_candidates=len(hold),**trades(hold,th))
        except Exception as e:errors.append(dict(interval=tf,error=str(e)))
    return dict(symbol=symbol,models=out,errors=errors,execution="disabled",note="Fixed cutoff retrospective holdout; independent accounts per model, optimistic margin boundary only, no funding or actual liquidation.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",required=True);p.add_argument("--days",type=int,default=730);p.add_argument("--out",required=True);a=p.parse_args();r=run(a.symbol,a.days);Path(a.out).write_text(json.dumps(r));print(json.dumps(r))
