"""Offline research; learn from completed wave events, never trade."""
import argparse,json,math
from pathlib import Path
from adaptive_wave import replay
from history import INTERVALS

def samples(rows,interval):
    events=replay(rows); index={int(r[6]):i for i,r in enumerate(rows)}; out=[]
    for e in events:
        if e["status"]!="reversal_observed" or e["completed_waves"]<10 or e["flow_ratio"] is None: continue
        i=index[e["observed_at"]]
        if i<15 or i+12>=len(rows): continue
        w=rows[i-14:i+13]; step=INTERVALS[interval]
        if any(int(b[0])-int(a[0])!=step for a,b in zip(w,w[1:])): continue
        atr=sum(max(float(rows[j][2])-float(rows[j][3]),abs(float(rows[j][2])-float(rows[j-1][4])),abs(float(rows[j][3])-float(rows[j-1][4]))) for j in range(i-13,i+1))/14
        entry=float(rows[i+1][1]); d=1 if e["direction"]=="LONG" else -1
        if atr<=0 or entry<=0: continue
        y=0; ambiguous=False
        for r in rows[i+1:i+13]:
            a=d*(float(r[3] if d==1 else r[2])-entry)<=-atr
            b=d*(float(r[2] if d==1 else r[3])-entry)>=2*atr
            if a and b: ambiguous=True; break
            if a or b: y=int(b);break
        if ambiguous: continue
        x=[e["historical_rank"],min(10,e["depth_log"]*10),min(10,e["reversal_log"]*100),d*e["flow_ratio"],math.log1p(max(0,e["observed_at"]-e["wave_start"])/step)/10]
        out.append(dict(t=e["observed_at"],end=int(rows[i+12][6]),direction=e["direction"],x=x,y=y))
    return out

def fit(rows):
    rows=sorted(rows,key=lambda r:r["t"])
    if len(rows)<150:return {"status":"insufficient_data","count":len(rows)}
    cut=rows[int(len(rows)*.7)]["t"]; tr=[r for r in rows if r["end"]<cut]; te=[r for r in rows if r["t"]>=cut]
    if len(tr)<80 or len(te)<40 or len({r["y"] for r in tr})<2:return {"status":"insufficient_split"}
    w=[0.]*5;b=0.
    def pred(x):return 1/(1+math.exp(-max(-35,min(35,b+sum(a*c for a,c in zip(w,x))))))
    for _ in range(100):
        g=[0.]*5; gb=0.
        for r in tr:
            err=pred(r["x"])-r["y"];gb+=err
            for j in range(5):g[j]+=err*r["x"][j]
        for j in range(5):w[j]-=.1*(g[j]/len(tr)+.01*w[j])
        b-=.1*gb/len(tr)
    base=sum(r["y"] for r in tr)/len(tr)
    return dict(status="research_only",fit_count=len(tr),test_count=len(te),weights=w,bias=b,brier=sum((pred(r["x"])-r["y"])**2 for r in te)/len(te),baseline_brier=sum((base-r["y"])**2 for r in te)/len(te),test_success_rate=sum(r["y"] for r in te)/len(te),execution="disabled",promotion="disabled")
def evaluate(data):
    result={}
    for symbol,frames in data["symbols"].items():
        for interval,rows in frames.items():
            s=samples(rows,interval)
            for direction in ("LONG","SHORT"):
                result[f"{symbol}/{interval}/{direction}"]=fit([r for r in s if r["direction"]==direction])
    return result
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(evaluate(json.loads(Path(a.input).read_text())),indent=2))
