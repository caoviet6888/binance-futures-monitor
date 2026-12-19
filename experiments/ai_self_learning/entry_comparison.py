"""Offline strategy comparison; identical costs, independent portfolios, no orders."""
import argparse,json
from pathlib import Path
from bisect import bisect_left
from history import INTERVALS
from lead_validation import audit
from paper_trade import replay

def compare(signals,candles,capital=1000):
    candidates=[s for s in signals if s.get("status")=="research_candidate"]
    report=audit(candidates,candles)
    variants={"early":[],"ema":[],"macd":[],"both":[]}
    for s,r in zip(candidates,report["results"]):
        if r["status"]!="evaluated": continue
        key=s["symbol"]+"/"+s["interval"]; rows=sorted(candles[key],key=lambda x:int(x[0]))
        step=INTERVALS[s["interval"]]; t=int(s["asof"])
        opens=[int(x[0]) for x in rows]
        times={"early":t}
        for name in ("EMA","MACD"):
            v=r[name]
            if v["status"]=="early": times[name.lower()]=int(round(t+v["lead_minutes"]*60000))+1
            elif v["status"]=="already_aligned": times[name.lower()]=t
        if "ema" in times and "macd" in times: times["both"]=max(times["ema"],times["macd"])
        # Require complete follow-up for all variants, including the latest possible entry.
        if bisect_left(opens,t)+24>len(rows): continue
        for name,at in times.items():
            i=bisect_left(opens,at)
            if i<15 or i+12>len(rows) or opens[i]-at>=step: continue
            w=rows[i-15:i+12]
            if any(int(b[0])-int(a[0])!=step for a,b in zip(w,w[1:])): continue
            past=rows[i-15:i]
            atr=sum(max(float(b[2])-float(b[3]),abs(float(b[2])-float(a[4])),abs(float(b[3])-float(a[4]))) for a,b in zip(past,past[1:]))/14
            if atr>0: variants[name].append(dict(s,asof=opens[i],atr=atr,model=name))
    reports={name:replay(items,candles,capital=capital) for name,items in variants.items()}
    return dict(mode="offline_entry_comparison",candidate_count=len(candidates),signal_counts={k:len(v) for k,v in variants.items()},reports=reports,execution="disabled",promotion="disabled",note="Both means both cross events observed, not necessarily simultaneously aligned. Independent portfolios; no-cross cases remain in early strategy.")
def main():
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);p.add_argument("--capital",type=float,default=1000);a=p.parse_args()
    d=json.loads(Path(a.input).read_text());Path(a.out).write_text(json.dumps(compare(d["signals"],d["candles"],a.capital),indent=2))
if __name__=="__main__": main()
