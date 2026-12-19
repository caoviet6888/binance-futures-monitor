"""Multi-timeframe research snapshots. Closed candles only; no execution."""
import argparse,json,time
from pathlib import Path
from history import fetch_api,INTERVALS
from scoring import score

FRAMES=("15m","30m","1h","4h")
def evaluate(frames,asof):
    reports={}
    for tf in FRAMES:
        step=INTERVALS[tf]
        rows=sorted([r for r in frames.get(tf,[]) if int(r[6])<asof],key=lambda r:int(r[0]))[-120:]
        if len(rows)!=120 or any(int(b[0])-int(a[0])!=step for a,b in zip(rows,rows[1:])) or not 0<=asof-int(rows[-1][6])<=step+60000:
            reports[tf]={"status":"missing_or_stale"};continue
        reports[tf]={"status":"ready","close_time":int(rows[-1][6]),"LONG":score(rows,1),"SHORT":score(rows,-1)}
    directions={}
    for d,other in (("LONG","SHORT"),("SHORT","LONG")):
        if any(reports[t]["status"]!="ready" for t in FRAMES):
            directions[d]={"status":"abstain_missing_data"};continue
        def margin(t): return reports[t][d]["score"]-reports[t][other]["score"]
        # Provisional research thresholds, not calibrated trading rules.
        context=[t for t in ("1h","4h") if reports[t][d]["score"]>=50 and margin(t)>=10]
        conflict=[t for t in ("1h","4h") if margin(t)<=-10]
        trigger=[t for t in ("15m","30m") if reports[t][d]["score"]>=50 and margin(t)>=10]
        status="research_candidate" if context and trigger and not conflict else "watch" if context and not conflict else "abstain"
        directions[d]=dict(status=status,context=context,trigger=trigger,conflict=conflict,margins={t:margin(t) for t in FRAMES})
    return dict(asof=asof,frames=reports,directions=directions,execution="disabled",mode="closed_candle_research")
def main():
    p=argparse.ArgumentParser();p.add_argument("--symbol",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    now=int(time.time()*1000); frames={};errors={}
    for t in FRAMES:
        try: frames[t]=fetch_api("usdm",a.symbol,t,now-125*INTERVALS[t],now)
        except Exception as e: errors[t]=str(e)
    result=evaluate(frames,now);result.update(symbol=a.symbol,errors=errors)
    Path(a.out).write_text(json.dumps(result,indent=2))
if __name__=="__main__": main()
