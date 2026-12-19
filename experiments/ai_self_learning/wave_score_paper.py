"""Offline score-band experiment; never sends orders."""
import argparse,json,time,math
from pathlib import Path
from history import fetch,INTERVALS
from wave_sensitivity import dataset
from wave_multiscale_train import model
from wave_early_train import KEYS
from paper_trade import replay

def run(symbols,days):
    end=int(time.time()*1000);candles={};bands={k:[] for k in "ABCD"};errors=[];coverage={}
    for symbol in symbols:
        for tf in ("15m","30m","1h","4h"):
            try:
                rows=sorted((r for r in fetch("usdm",symbol,tf,end-days*86400000,end) if int(r[6])<end),key=lambda r:int(r[0]))
                if len(rows)<300 or any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):raise ValueError("history gap or insufficient data")
                candles[f"{symbol}/{tf}"]=rows;idx={int(r[6]):i for i,r in enumerate(rows)}
                cut=int(rows[int(.8*len(rows))][6])
                for d in ("LONG","SHORT"):
                    z=dataset(rows,tf,d,3);tr=[r for r in z if r["end"]<cut];te=[r for r in z if r["start"]>=cut]
                    key=f"{symbol}/{tf}/{d}";coverage[key]=dict(train=len(tr),test=len(te))
                    if len(tr)<100 or not te or len({r["y"] for r in tr})<2:continue
                    m=model(tr,te,list(KEYS));seen=set()
                    for r in te:
                        if r["start"] in seen:continue
                        x=[max(-10,min(10,float(r["features"][k]))) for k in m["features"]]
                        p=1/(1+math.exp(-max(-35,min(35,m["bias"]+sum(a*b for a,b in zip(m["weights"],x))))))
                        band="A" if p>=.8 else "B" if p>=.65 else "C" if p>=.5 else "D" if p>=.3 else None
                        if band is None:continue
                        i=idx[r["t"]]
                        if i<14:continue
                        atr=sum(max(float(rows[j][2])-float(rows[j][3]),abs(float(rows[j][2])-float(rows[j-1][4])),abs(float(rows[j][3])-float(rows[j-1][4]))) for j in range(i-13,i+1))/14
                        if atr<=0:continue
                        seen.add(r["start"]);bands[band].append(dict(symbol=symbol,interval=tf,direction=d,asof=r["t"]+1,atr=atr,status="research_candidate",model=key,score=p))
            except Exception as e:errors.append(dict(symbol=symbol,interval=tf,error=str(e)))
    return dict(mode="score_band_paper",coverage=coverage,errors=errors,bands={k:dict(candidates=len(v),paper=replay(v,candles)) for k,v in bands.items()},execution="disabled",promotion="disabled",note="Fixed scale 3 diagnostic; independent 1000 USDT portfolios per band, ATR stops, no x100 or funding. Previously reviewed historical period is exploratory, not independent validation.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",action="append",required=True);p.add_argument("--days",type=int,default=365);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(run(a.symbol,a.days),indent=2))
