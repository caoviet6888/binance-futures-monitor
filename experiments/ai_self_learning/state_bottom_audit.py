import argparse,json,time
from pathlib import Path
from history import fetch,INTERVALS
from state_bottom import detect
def run(symbol,days):
    end=int(time.time()*1000);out={}
    for tf in ("15m","30m","1h","4h"):
        rows=sorted((r for r in fetch("usdm",symbol,tf,end-days*86400000,end) if int(r[6])<end),key=lambda r:int(r[0]))
        if len(rows)<300 or any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("history gap")
        events=list(detect(rows));idx={int(r[6]):i for i,r in enumerate(rows)};cut=int(rows[int(.8*len(rows))][0]);groups={}
        for e in events:
            i=idx[e["t"]]
            if i<14 or i+12>=len(rows) or int(rows[i+12][6])>=cut:continue
            atr=sum(max(float(rows[j][2])-float(rows[j][3]),abs(float(rows[j][2])-float(rows[j-1][4])),abs(float(rows[j][3])-float(rows[j-1][4]))) for j in range(i-13,i+1))/14
            if atr<=0:continue
            entry=float(rows[i+1][1]);y=0;amb=False
            for r in rows[i+1:i+13]:
                hi,lo,close=map(float,r[2:5])
                if lo<=entry-atr:
                    amb=hi>=entry+atr;break
                if hi>=entry+3*atr and close>=entry+2*atr:y=1;break
            g=groups.setdefault(e["stage"],dict(n=0,positive=0,ambiguous=0))
            if amb:g["ambiguous"]+=1
            else:g["n"]+=1;g["positive"]+=y
        out[tf]=dict(events=len(events),development=groups)
    return dict(symbol=symbol,frames=out,execution="disabled",note="Descriptive candidate audit; fixed ATR outcome proxy; no PnL or trained model.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",required=True);p.add_argument("--days",type=int,default=365);p.add_argument("--out",required=True);a=p.parse_args();r=run(a.symbol,a.days);Path(a.out).write_text(json.dumps(r));print(json.dumps(r))
