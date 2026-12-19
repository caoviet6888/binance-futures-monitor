import json, math
from pathlib import Path
from datetime import datetime, timezone
from history import fetch, INTERVALS
from adaptive_wave import Wave

def audit(seed):
    day=int(datetime.fromisoformat(seed["approximate_date"]).replace(tzinfo=timezone.utc).timestamp()*1000)
    step=INTERVALS[seed["interval"]]
    rows=fetch(seed["market"],seed["symbol"],seed["interval"],day-60*86400000,day+3*86400000)
    candidates=sorted((abs(float(r[3])/seed["reference_low"]-1),i) for i,r in enumerate(rows) if day-86400000<=int(r[0])<day+172800000)
    tol=.02 if seed["approximate_price"] else .001
    matches=[(err,i) for err,i in candidates if err<=tol]
    result=dict(seed_id=seed["id"],symbol=seed["symbol"],interval=seed["interval"],market=seed["market"],matches=len(matches),nearest_error=candidates[0][0] if candidates else None,execution="disabled")
    if not matches:
        return dict(result,status="unmatched")
    err,i=matches[0]
    result.update(status="candidate_requires_review",open_time=int(rows[i][0]),low=float(rows[i][3]),relative_error=err,alternatives=[dict(open_time=int(rows[j][0]),low=float(rows[j][3]),error=e) for e,j in matches[:10]],scales={})
    for scale in (2,4,8):
        w=Wave(scale); segment=[]; key=None; last=None; event=None
        for r in rows[:i+1]:
            t=int(r[0])
            if last is not None and t-last!=step:
                w=Wave(scale); segment=[]; key=None
            last=t
            event=w.update(r)
            if event is None:
                segment=[]; key=None; continue
            k=(event["wave_start"],event["direction"])
            if k!=key: segment=[]; key=k
            segment.append(r)
        if not event or event["direction"]!="LONG" or not segment:
            result["scales"][str(scale)]={"status":"no_down_wave_at_candidate"}
            continue
        highs=[float(r[2]) for r in segment]; lows=[float(r[3]) for r in segment]
        v=sum(float(r[5]) for r in segment)
        flow=sum(2*float(r[9])-float(r[5]) for r in segment)
        peak=max(highs); trough=min(lows); r=segment[-1]
        span=float(r[2])-float(r[3])
        result["scales"][str(scale)]=dict(event=event,candles=len(segment),observed_range_depth=1-trough/peak,close_above_low=(float(r[4])-float(r[3]))/span if span>0 else None,lower_wick=(min(float(r[1]),float(r[4]))-float(r[3]))/span if span>0 else None,segment_flow=flow/v if v else None)
    return result

def main():
    seeds=json.loads(Path(__file__).with_name("seeds.json").read_text())["samples"]
    out=[]
    for s in seeds:
        try: out.append(audit(s))
        except Exception as e: out.append(dict(seed_id=s["id"],status="data_error",error=str(e)))
    report=dict(samples=out,execution="disabled",note="Approximate screenshot dates; matches are not verified labels. Morphology is causal at candidate close, not a trading signal. Spot and futures remain separate.")
    Path("seed-audit.json").write_text(json.dumps(report,indent=2))
    print(json.dumps(report))
if __name__=="__main__": main()
