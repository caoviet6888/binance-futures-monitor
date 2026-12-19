"""Offline radar for closed candles. No entry or execution authorization."""
import argparse,json,math
from pathlib import Path
from wave_exhaustion import observations
from wave_early_train import KEYS
from history import INTERVALS

def rank(data,report,asof):
    results=[]
    for symbol,frames in data["symbols"].items():
        for tf,raw in frames.items():
            rows=[r for r in raw if int(r[6])<asof]
            if not rows or asof-int(rows[-1][6])>2*INTERVALS[tf] or any(int(b[0])-int(a[0])!=INTERVALS[tf] for a,b in zip(rows,rows[1:])):continue
            e=None
            for e in observations(rows):pass
            if e is None or e["observed_at"]!=int(rows[-1][6]):continue
            key=f"{symbol}/{tf}/{e['direction']}";m=report["models"].get(key,{})
            result=dict(symbol=symbol,interval=tf,direction=e["direction"],observed_at=e["observed_at"],features=e["features"],stage=e["status"],score=None,status="abstain",entry_enabled=False)
            if e["completed_waves"]>=10 and m.get("status")=="research_only" and m.get("test_count",0)>=100 and m.get("brier",1)<m.get("baseline_brier",0) and tuple(m.get("features",[]))==KEYS:
                w=m.get("weights",[]);b=m.get("bias")
                if len(w)==len(KEYS) and isinstance(b,(float,int)) and all(math.isfinite(v) for v in [*w,b]):
                    x=[max(-10,min(10,float(e["features"][k]))) for k in KEYS]
                    z=max(-35,min(35,b+sum(a*c for a,c in zip(w,x))))
                    result.update(score=100/(1+math.exp(-z)),status="research_rank_only")
            results.append(result)
    results.sort(key=lambda r:r["score"] if r["score"] is not None else -1,reverse=True)
    return dict(mode="offline_early_wave_radar",asof=asof,execution="disabled",provenance="caller_supplied_model_and_history; no independent holdout certification",results=results)
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--model",required=True);p.add_argument("--asof",type=int,required=True);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(rank(json.loads(Path(a.input).read_text()),json.loads(Path(a.model).read_text()),a.asof),indent=2))
