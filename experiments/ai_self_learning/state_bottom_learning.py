"""Learn from independent state candidates, chronological development only."""
import argparse,json,time,math
from pathlib import Path
from history import fetch,INTERVALS
from state_bottom import detect
from wave_multiscale_train import model
def run(symbol,days):
    end=int(time.time()*1000);out={};errors=[]
    for tf in ("15m","30m","1h","4h"):
        try:
            rows=sorted((r for r in fetch("usdm",symbol,tf,end-days*86400000,end) if int(r[6])<end),key=lambda r:int(r[0]))
            if len(rows)<300 or any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("history gap")
            idx={int(r[6]):i for i,r in enumerate(rows)};cut=int(rows[int(.8*len(rows))][0]);z=[];seen=set()
            for e in detect(rows):
                i=idx[e["t"]]
                if e["start"] in seen or i<14 or i+12>=len(rows) or int(rows[i+12][6])>=cut:continue
                seen.add(e["start"])
                atr=sum(max(float(rows[j][2])-float(rows[j][3]),abs(float(rows[j][2])-float(rows[j-1][4])),abs(float(rows[j][3])-float(rows[j-1][4]))) for j in range(i-13,i+1))/14
                if atr<=0:continue
                entry=float(rows[i+1][1]);y=0;amb=False
                for r in rows[i+1:i+13]:
                    hi,lo,c=map(float,r[2:5])
                    if lo<=entry-atr:amb=hi>=entry+atr;break
                    if hi>=entry+3*atr and c>=entry+2*atr:y=1;break
                if not amb:z.append(dict(e,y=y,end=int(rows[i+12][6])))
            if len(z)<150:out[tf]=dict(status="insufficient_data",count=len(z));continue
            a=z[int(.7*len(z))]["t"];tr=[r for r in z if r["end"]<a];te=[r for r in z if r["start"]>=a]
            if len(tr)<80 or len(te)<40 or len({r["y"] for r in tr})<2:out[tf]=dict(status="insufficient_split",train=len(tr),test=len(te));continue
            keys=list(tr[0]["features"]);m=model(tr,te,keys);p=sum(r["y"] for r in tr)/len(tr);base=sum((p-r["y"])**2 for r in te)/len(te)
            out[tf]=dict(status="research_only",train=len(tr),test=len(te),positives=sum(r["y"] for r in te),baseline_brier=base,beats_baseline=m["brier"]<base,model=m)
        except Exception as e:errors.append(dict(interval=tf,error=str(e)))
    return dict(symbol=symbol,models=out,errors=errors,execution="disabled",promotion="disabled")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",required=True);p.add_argument("--days",type=int,default=365);p.add_argument("--out",required=True);a=p.parse_args();r=run(a.symbol,a.days);Path(a.out).write_text(json.dumps(r));print(json.dumps(r));assert not r["errors"]
