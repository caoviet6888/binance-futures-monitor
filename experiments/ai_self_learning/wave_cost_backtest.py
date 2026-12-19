"""Offline cost-adjusted wave entry replay; no exchange orders."""
import math,json,argparse
from pathlib import Path
from wave_early_train import samples
from wave_entry_gate import learn
from paper_trade import replay

def run(data,capital=1000):
    signals=[];candles={};models={}
    for symbol,frames in data["symbols"].items():
        for tf,rows in frames.items():
            candles[f"{symbol}/{tf}"]=rows
            idx={int(r[6]):i for i,r in enumerate(rows)}
            all_samples=samples(rows,tf)
            for d in ("LONG","SHORT"):
                s=sorted((r for r in all_samples if r["direction"]==d),key=lambda r:r["t"])
                m=learn(s);key=f"{symbol}/{tf}/{d}";models[key]=m
                if m["status"]!="research_review_only":continue
                cut=s[int(.8*len(s))]["t"];seen=set()
                for r in s:
                    if r["start"]<cut or r["stage"]!="watch" or r["start"] in seen:continue
                    z=max(-35,min(35,m["bias"]+sum(a*b for a,b in zip(m["weights"],r["x"]))))
                    if 1/(1+math.exp(-z))<m["threshold"]:continue
                    seen.add(r["start"]);i=idx[r["t"]]
                    atr=sum(max(float(rows[j][2])-float(rows[j][3]),abs(float(rows[j][2])-float(rows[j-1][4])),abs(float(rows[j][3])-float(rows[j-1][4]))) for j in range(i-13,i+1))/14
                    signals.append(dict(symbol=symbol,interval=tf,direction=d,asof=r["t"]+1,atr=atr,status="research_candidate",model=key))
    return dict(mode="wave_cost_diagnostic",execution="disabled",promotion="disabled",models=models,signal_count=len(signals),paper=replay(signals,candles,capital=capital),note="Same holdout used for model review and paper diagnostic; not independent confirmation. No funding or liquidation simulation.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(run(json.loads(Path(a.input).read_text())),indent=2))
