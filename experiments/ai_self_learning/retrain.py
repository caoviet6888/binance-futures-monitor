"""Offline intrabar challenger evaluation. No automatic promotion or execution."""
import argparse,json,math
from pathlib import Path
from memory import connect
from train import Model

def evaluate(rows):
    # One snapshot per candle, nearest to 50% from below; no outcome-based selection.
    unique={}
    for o,a,e,payload,y,resolved in rows:
        if e>.5: continue
        if o not in unique or e>unique[o][2]: unique[o]=(o,a,e,payload,y,resolved)
    data=sorted(unique.values())
    if len(data)<200: return dict(status="insufficient_data",count=len(data))
    cut=data[int(len(data)*.7)][0]
    fit=[r for r in data if r[5]<cut]
    test=[r for r in data if r[0]>=cut]
    if len(fit)<100 or len(test)<50 or len({r[4] for r in fit})<2: return dict(status="insufficient_split",fit=len(fit),test=len(test))
    def x(r): return json.loads(r[3])["preview_features"]
    model=Model()
    for r in fit: model.update(x(r),r[4])
    baseline=sum(r[4] for r in fit)/len(fit)
    pred=[(model.predict(x(r)),r[4]) for r in test]
    brier=sum((p-y)**2 for p,y in pred)/len(pred)
    base=sum((baseline-y)**2 for p,y in pred)/len(pred)
    return dict(status="research_only",fit=len(fit),test=len(test),brier=brier,baseline_brier=base,beats_baseline=brier<base,weights=model.w,bias=model.b,promotion="disabled",entry_policy="next candle open")

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--db",required=True)
    p.add_argument("--out",required=True)
    a=p.parse_args()
    report={}
    with connect(a.db) as db:
        for symbol,interval,direction in db.execute("SELECT DISTINCT symbol,interval,direction FROM outcomes"):
            rows=db.execute("""SELECT o.open_time,o.observed_at,o.elapsed,o.payload,r.label,r.resolved_at
              FROM observations o JOIN outcomes r USING(symbol,interval,open_time,observed_at)
              WHERE o.symbol=? AND o.interval=? AND r.direction=? AND r.label IS NOT NULL""",(symbol,interval,direction)).fetchall()
            report["/".join((symbol,interval,direction))]=evaluate(rows)
    Path(a.out).write_text(json.dumps(dict(report=report,mode="offline_challenger"),indent=2))
if __name__=="__main__": main()
