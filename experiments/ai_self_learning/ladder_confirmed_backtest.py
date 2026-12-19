import argparse,json,math
from pathlib import Path
from bisect import bisect_left,bisect_right
from history import fetch,INTERVALS
from lead_validation import ema
from structural_m03_review import score
from ladder_confirmed import simulate as ladder
from long_x50 import simulate
SELECT={"OPUSDT":["15m/2","30m/2"],"RENDERUSDT":["15m/2","30m/2"],"DOGEUSDT":["15m/2"],"FETUSDT":["15m/2"],"ARBUSDT":["15m/2","1h/2"],"XRPUSDT":["30m/2"],"ADAUSDT":["15m/2"]}
def run(symbol,root,trained,review,weights,adaptive=False,gated=False):
    report=next(r for p in Path(root).rglob("comparison.json") if (r:=json.loads(p.read_text()))["symbol"]==symbol)
    models=json.loads(Path(trained).read_text())["models"];gates=json.loads(Path(review).read_text())["models"];out={}
    for key in SELECT[symbol]:
        tf=key.split("/")[0];k=symbol+"/"+key;g=gates[k];m=models[k]["models"];unique={}
        for r in sorted(report["models"][key]["records"],key=lambda r:r["observed_at"]):unique.setdefault(r["wave_start"],r)
        chosen=[]
        development=[r for r in unique.values() if r['split']=='train']
        for r in unique.values():
            if r["split"]!="holdout":continue
            p={c:score(r,v) for c,v in m.items()}
            if p["strong_reversal"]/sum(p.values())>=g["threshold"]:chosen.append(r)
        if not chosen:out[key]=dict(selected=0);continue
        step=INTERVALS[tf];start=min(r["wave_start"] for r in chosen+development)-200*step;end=max(r["resolved_at"] for r in chosen)+step
        rows=sorted(fetch("usdm",symbol,tf,start,end),key=lambda r:int(r[0]));ts=[int(r[6]) for r in rows]
        if any(int(b[0])-int(a[0])!=step for a,b in zip(rows,rows[1:])):raise ValueError("history gap")
        c=[float(r[4]) for r in rows];dif=[a-b for a,b in zip(ema(c,12),ema(c,26))];series={"EMA":[a-b for a,b in zip(ema(c,9),ema(c,20))],"MACD":[a-b for a,b in zip(dif,ema(dif,9))]}
        depths=[]
        for d in development:
            i=bisect_left(ts,d['observed_at']);z0=bisect_left(ts,d['turn'])
            if i+1<=z0<len(rows) and ts[i]==d['observed_at']:
                ref=float(rows[i+1][1]);depths.append(max(0.,1-min(float(x[3]) for x in rows[i+1:z0+1])/ref))
        depths.sort()
        offsets=None
        if adaptive and len(depths)>=60:
            offsets=(max(.0001,depths[int(.5*(len(depths)-1))]),max(.0002,depths[int(.8*(len(depths)-1))]))
        if adaptive and (offsets is None or offsets[1]<=offsets[0]):out[key]=dict(status='insufficient_offsets');continue
        records=[];equity=1000.;peak=equity;dd=0.;busy=0
        for r in chosen:
            j=bisect_left(ts,r["observed_at"]);z=bisect_left(ts,r["resolved_at"]);a=bisect_left(ts,r["wave_start"]);turn=bisect_left(ts,r["turn"])
            if j<200 or z>=len(rows) or ts[j]!=r["observed_at"] or ts[z]!=r["resolved_at"] or j>=z or turn<j:continue
            entry=float(rows[j+1][1]);bottom=min(float(x[3]) for x in rows[a:turn+1]);low=min(float(x[3]) for x in rows[j+1:z+1])
            rec=dict(asof=ts[j],label=r["label"],entry_gap_pct=100*(entry/bottom-1),adverse_pct=max(0,100*(1-low/entry)))
            for name,s in series.items():
                cross=next((i for i in range(j+1,z+1) if s[i]>0>=s[i-1]),None)
                rec[name]=dict(status="already_aligned" if s[j]>0 else "early" if cross is not None else "no_cross",lead_minutes=(ts[cross]-ts[j])/60000 if s[j]<=0 and cross is not None else None)
            atr=sum(max(float(rows[i][2])-float(rows[i][3]),abs(float(rows[i][2])-c[i-1]),abs(float(rows[i][3])-c[i-1])) for i in range(j-13,j+1))/14
            if ts[j]>=busy and equity>0 and atr>0:
                p=simulate(rows[j+1:z+1],atr,equity=equity) if weights is None else ladder(rows[j+1:z+1],atr,equity=equity,weights=weights,offsets=offsets,gated=gated);rec["paper"]=p
                if p["status"]=="simulated":
                    equity+=p["pnl"];peak=max(peak,equity);dd=max(dd,(peak-equity)/peak);busy=ts[z]+1
            records.append(rec)
        trades=[r["paper"] for r in records if r.get("paper",{}).get("status")=="simulated"]
        out[key]=dict(selected=len(chosen),evaluated=len(records),trades=len(trades),wins=sum(p["pnl"]>0 for p in trades),pnl=equity-1000,equity=equity,drawdown=dd,blocked=sum(p.get('blocked',0) for p in trades),confirmed=sum(p.get('confirmed',0) for p in trades),offsets=offsets,fill_counts={str(i):sum(p.get('filled')==i for p in trades) for i in (1,2,3)},mean_win=sum(p['pnl'] for p in trades if p['pnl']>0)/max(1,sum(p['pnl']>0 for p in trades)),mean_loss=sum(p['pnl'] for p in trades if p['pnl']<0)/max(1,sum(p['pnl']<0 for p in trades)),records=records)
    return dict(symbol=symbol,models=out,execution="disabled",note="Post-selection retrospective diagnostic, not independent validation. Adaptive end is future-known and used as evaluation horizon only; paper timeout at that confirmation. No actual liquidation or funding.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--symbol",required=True);p.add_argument("--root",required=True);p.add_argument("--model",required=True);p.add_argument("--review",required=True);p.add_argument("--out",required=True);a=p.parse_args();r={name:run(a.symbol,a.root,a.model,a.review,w,True,name.startswith('gated')) for name,w in [("passive_5_15_80",(.05,.15,.8)),("gated_5_15_80",(.05,.15,.8)),("passive_5_25_70",(.05,.25,.7)),("gated_5_25_70",(.05,.25,.7))]};Path(a.out).write_text(json.dumps(r));print(json.dumps({name:dict(symbol=v["symbol"],models={k:{f:x for f,x in m.items() if f!="records"} for k,m in v["models"].items()}) for name,v in r.items()}))
