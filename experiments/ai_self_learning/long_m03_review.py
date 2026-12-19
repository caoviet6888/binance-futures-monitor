import argparse,json,math
from pathlib import Path
from collections import Counter,defaultdict
def run(root,model_path):
    models=json.loads(Path(model_path).read_text())["models"];candidates=[];counts=Counter();symbols=set()
    for path in Path(root).rglob("paths.json"):
        r=json.loads(path.read_text());assert not r["errors"]
        for z in r["records"]:
            symbols.add(z["symbol"])
            if z["split"]!="holdout":continue
            k="/".join(map(str,(z["symbol"],z["interval"],z["scale"])))
            m=models.get(k,{})
            if m.get("threshold") is None:continue
            p=m["model"];score=1/(1+math.exp(-max(-35,min(35,p["bias"]+sum(w*max(-10,min(10,float(z["features"][f]))) for w,f in zip(p["weights"],p["features"]))))))
            if score>=m["threshold"]:candidates.append(dict(z,score=score,key=k))
    assert len(symbols)==16
    equity=peak=1000.;dd=0.;busy=-1;seen=set();trades=[]
    for z in sorted(candidates,key=lambda r:(r["asof"],-r["score"],r["key"])):
        key=(z["key"],z["wave_start"])
        if key in seen:continue
        seen.add(key)
        p=z["paper"]
        if p["status"]!="simulated":counts["margin_excluded"]+=1;continue
        if z["asof"]<=busy or equity<=0:counts["busy_or_depleted"]+=1;continue
        pnl=p["pnl"]*equity/1000;equity+=pnl;peak=max(peak,equity);dd=max(dd,(peak-equity)/peak);busy=z["end"]
        reasons=[str(e["reason"]) for e in p.get("exits",[])]
        for tag in ("TP1","TP2","TP3"):
            counts[tag]+=int(tag in reasons)
        counts["entry_stop"]+=int(any(x.startswith("entry_stop") for x in reasons))
        counts["stop"]+=int(any("stop" in x.lower() and not x.startswith("entry_stop") for x in reasons))
        counts["wins"]+=int(pnl>0);counts["losses"]+=int(pnl<0)
        trades.append(dict(symbol=z["symbol"],asof=z["asof"],pnl=pnl,equity=equity,reasons=reasons))
    return dict(initial=1000,equity=equity,pnl=equity-1000,max_realized_drawdown=dd,candidates=len(candidates),trade_count=len(trades),counts=dict(counts),win_rate=counts["wins"]/len(trades) if trades else None,trades=trades,execution="disabled",note="Sequential proportional replay of fixed-capital simulations; full 12-bar reservation; no actual liquidation, funding, or intratrade drawdown. No promotion.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--root",required=True);p.add_argument("--model",required=True);p.add_argument("--out",required=True);a=p.parse_args();Path(a.out).write_text(json.dumps(run(a.root,a.model),indent=2))
