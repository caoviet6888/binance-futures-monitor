"""Research only: seed morphology versus prior down-wave controls."""
import json, math, statistics
from pathlib import Path
from datetime import datetime, timezone
from history import fetch, INTERVALS
from adaptive_wave import Wave

def describe(rows, scale=4):
    w=Wave(scale); state=None; prev=None; last=None
    for r in rows:
        t=int(r[6]); p=float(r[4]); v=float(r[5]); buy=float(r[9])
        e=w.update(r)
        if e and e["direction"]=="LONG":
            key=e["wave_start"]
            if state is None or state["key"]!=key:
                state=dict(key=key,n=0,sell=0.,drop=0.,fast_sell=0.,fast_drop=0.,flow=0.,vol=0.)
            s=state; sell=(v-buy)/v if v else 0.; drop=max(0.,math.log(prev/p))
            s["n"]+=1; s["sell"]+=sell; s["drop"]+=drop
            a=.3 if s["n"]>1 else 1.
            s["fast_sell"]=(1-a)*s["fast_sell"]+a*sell
            s["fast_drop"]=(1-a)*s["fast_drop"]+a*drop
            s["flow"]+=2*buy-v; s["vol"]+=v
            impact=s["drop"]/max(s["sell"],1e-12)
            recent=s["fast_drop"]/max(s["fast_sell"],1e-12)
            f=dict(sell_share=sell,sell_weakening=s["sell"]/s["n"]-s["fast_sell"],
                   impact_reduction=impact-recent,flow_recovery=(2*buy-v)/v-s["flow"]/s["vol"] if v and s["vol"] else 0.,
                   rejection=(p-float(r[3]))/max(float(r[2])-float(r[3]),1e-12))
            yield dict(e,features=f,low=float(r[3]),open_time=int(r[0]),n=s["n"])
        else: state=None
        prev=p

def run():
    seeds=json.loads(Path(__file__).with_name("seeds.json").read_text())["samples"]
    out=[]
    for seed in seeds:
        day=int(datetime.fromisoformat(seed["approximate_date"]).replace(tzinfo=timezone.utc).timestamp()*1000)
        tf=seed["interval"]; step=INTERVALS[tf]
        rows=fetch(seed["market"],seed["symbol"],tf,day-90*86400000,day+2*86400000)
        # Never bridge missing candles.
        segments=[]
        for r in rows:
            if not segments or int(r[0])-int(segments[-1][-1][0])!=step: segments.append([])
            segments[-1].append(r)
        candidates=[r for r in rows if day-86400000<=int(r[0])<day+2*86400000]
        if not candidates: out.append(dict(id=seed["id"],status="missing")); continue
        target=min(candidates,key=lambda r:abs(float(r[3])/seed["reference_low"]-1))
        err=abs(float(target[3])/seed["reference_low"]-1)
        if err>(.02 if seed["approximate_price"] else .001): out.append(dict(id=seed["id"],status="unmatched")); continue
        segment=next(s for s in segments if any(int(r[0])==int(target[0]) for r in s))
        for scale in (2,4,8):
            events=list(describe([r for r in segment if int(r[0])<=int(target[0])],scale))
            hit=next((e for e in events if e["open_time"]==int(target[0])),None)
            if not hit: out.append(dict(id=seed["id"],scale=scale,status="no_down_wave")); continue
            # One earlier observation per wave, matched on depth and age, no outcome labels.
            controls={}
            for e in events:
                if e["wave_start"]==hit["wave_start"] or e["observed_at"]>=hit["wave_start"]: continue
                if not .5*hit["depth_log"]<=e["depth_log"]<=2*hit["depth_log"]: continue
                if not .5*hit["n"]<=e["n"]<=2*hit["n"]: continue
                distance=abs(math.log(max(e["depth_log"],1e-12)/max(hit["depth_log"],1e-12)))+abs(math.log(e["n"]/hit["n"]))
                k=e["wave_start"]
                if k not in controls or distance<controls[k][0]: controls[k]=(distance,e)
            c=[x[1] for x in controls.values()]
            ranks={k:sum(e["features"][k]<=v for e in c)/len(c) for k,v in hit["features"].items()} if c else {}
            out.append(dict(id=seed["id"],scale=scale,status="research_only",relative_error=err,features=hit["features"],controls=len(c),percentiles=ranks))
    return dict(samples=out,execution="disabled",note="Unverified seed matches; controls are earlier down waves, not confirmed false bottoms. Sell share is not order-book absorption.")
if __name__=="__main__":
    result=run()
    Path("seed-exhaustion.json").write_text(json.dumps(result,indent=2))
    print(json.dumps(result))
