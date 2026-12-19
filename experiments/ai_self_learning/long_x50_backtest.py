import argparse,json
from pathlib import Path
from history import fetch,INTERVALS
from long_x50 import simulate

def run(report):
    signals=[]
    for key,m in report["models"].items():
        s,tf=key.split("/")
        for sig in m.get("signals",[]):
            if sig["direction"]=="LONG":signals.append((sig["asof"],s,tf))
    equity=1000.;peak=equity;dd=0.;busy=-1;trades=[];errors=[];excluded=0
    for t,s,tf in sorted(set(signals)):
        if t<=busy or equity<=0:continue
        step=INTERVALS[tf]
        try:
            rows=sorted(fetch("usdm",s,tf,t-15*step,t+12*step),key=lambda r:int(r[0]))
            past=[r for r in rows if int(r[6])<t][-15:]
            future=[r for r in rows if int(r[0])>=t][:12]
            if len(past)!=15 or len(future)!=12 or int(future[0][0])!=t or any(int(b[0])-int(a[0])!=step for a,b in zip(past+future,(past+future)[1:])):raise ValueError("missing contiguous candles")
            atr=sum(max(float(b[2])-float(b[3]),abs(float(b[2])-float(a[4])),abs(float(b[3])-float(a[4]))) for a,b in zip(past,past[1:]))/14
            result=simulate(future,atr,equity=equity)
            if result["status"]!="simulated":excluded+=1;continue
            equity+=result["pnl"];peak=max(peak,equity);dd=max(dd,(peak-equity)/peak)
            # Reserve the full horizon conservatively, regardless of actual exit.
            busy=int(future[-1][6])
            trades.append(dict(symbol=s,interval=tf,asof=t,equity=equity,**result))
        except Exception as e:errors.append(dict(symbol=s,interval=tf,asof=t,error=str(e)))
    return dict(mode="x50_diagnostic",initial_capital=1000,equity=equity,pnl=equity-1000,max_drawdown=dd,signals=len(signals),excluded_margin=excluded,trades=trades,errors=errors,execution="disabled",note="Full horizon reserved; not a liquidation simulator. No funding or maintenance margin; not comparable directly to x1 replay.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args();Path(a.out).write_text(json.dumps(run(json.loads(Path(a.input).read_text())),indent=2))
