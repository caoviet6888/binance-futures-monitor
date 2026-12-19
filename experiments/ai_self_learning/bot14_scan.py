"""Explicit one-shot BOT14 scan; public candles only, no orders or scheduling."""
import argparse,json,time
from pathlib import Path
from history import fetch_api,INTERVALS
from multiframe import evaluate,FRAMES

def scan(group="SEED",symbols=None,frames=None,direction="ALL"):
    groups=json.loads(Path(__file__).with_name("universe.json").read_text())["groups"]
    if group!="ALL" and group not in groups: raise ValueError("Unknown group")
    allowed=list(dict.fromkeys(s for g in groups.values() for s in g))
    selected=list(dict.fromkeys(symbols or (allowed if group=="ALL" else groups[group])))
    if not selected or len(selected)>30 or any(s not in allowed for s in selected): raise ValueError("Unknown symbol or scan limit exceeded")
    frames=list(dict.fromkeys(frames or FRAMES))
    if any(t not in FRAMES for t in frames) or direction not in ("ALL","LONG","SHORT"): raise ValueError("Invalid scan settings")
    results=[]; signals=[]
    for s in selected:
        now=int(time.time()*1000); data={}; errors={}
        # Full context remains mandatory; selected frames filter display only.
        for t in FRAMES:
            try: data[t]=fetch_api("usdm",s,t,now-125*INTERVALS[t],now)
            except Exception as e: errors[t]=type(e).__name__
            time.sleep(.25)
        try:
            r=evaluate(data,now)
            for d,v in r["directions"].items():
                if direction not in ("ALL",d): continue
                if v["status"]=="research_candidate" and any(t in frames for t in v["trigger"]):
                    signals.append(dict(symbol=s,asof=now,direction=d,intervals=[t for t in v["trigger"] if t in frames],status="research_candidate",model="MTF_BASE_V4",execution="disabled"))
            r["frames"]={t:v for t,v in r["frames"].items() if t in frames}
            r["directions"]={d:v for d,v in r["directions"].items() if direction in ("ALL",d)}
            results.append(dict(symbol=s,report=r,errors=errors))
        except Exception as e: results.append(dict(symbol=s,status="data_error",error=type(e).__name__))
    return dict(mode="bot14_scan",group=group,symbols=selected,frames=frames,direction=direction,results=results,signals=signals,execution="disabled")
def main():
    p=argparse.ArgumentParser();p.add_argument("--group",default="SEED");p.add_argument("--symbol",action="append");p.add_argument("--frame",action="append");p.add_argument("--direction",default="ALL");p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(scan(a.group,a.symbol,a.frame,a.direction),indent=2))
if __name__=="__main__": main()
