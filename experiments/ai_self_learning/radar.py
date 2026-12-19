"""Read-only live radar prototype. Closed-candle model; provisional live preview only."""
import argparse,json,time,math
from pathlib import Path
from history import fetch_api,INTERVALS
from train import extract,Model
from patterns import describe

def scan(report,symbol,interval,now):
    rows=fetch_api("usdm",symbol,interval,now-125*INTERVALS[interval],now)
    w=rows[-120:]
    if len(w)!=120 or now-int(w[-1][6])>2*INTERVALS[interval] or any(int(b[0])-int(a[0])!=INTERVALS[interval] for a,b in zip(w,w[1:])):
        return [{"symbol":symbol,"interval":interval,"status":"stale_or_missing"}]
    x=extract(w); result=[]
    for name,d in (("LONG",1),("SHORT",-1)):
        cfg=report.get(interval,{}).get(name,{})
        item=dict(symbol=symbol,interval=interval,direction=name,close_time=int(w[-1][6]),patterns=describe(w,d),execution="disabled")
        threshold=cfg.get("threshold")
        weights=cfg.get("weights",[])
        if cfg.get("status")!="experimental" or threshold is None or len(weights)!=14 or not all(math.isfinite(v) for v in weights+[cfg.get("bias",float("nan")),threshold]):
            item["status"]="untrained"
        else:
            m=Model(); m.w=weights; m.b=cfg["bias"]
            score=m.predict(x)
            c=float(w[-1][4])
            candidate=c<=min(float(r[3]) for r in w[-20:])*1.03 if d==1 else c>=max(float(r[2]) for r in w[-20:])*.97
            item.update(score=score,threshold=threshold,status="research_candidate" if candidate and score>=threshold else "watch")
        result.append(item)
    return result

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--model",required=True)
    p.add_argument("--out",required=True)
    p.add_argument("--group",default="SEED")
    a=p.parse_args()
    report=json.loads(Path(a.model).read_text())["report"]
    groups=json.loads(Path(__file__).with_name("universe.json").read_text())["groups"]
    if a.group!="ALL" and a.group not in groups: p.error("Unknown group")
    symbols=list(dict.fromkeys(s for g in (groups.values() if a.group=="ALL" else [groups[a.group]]) for s in g))
    now=int(time.time()*1000); items=[]
    for symbol in symbols:
        for interval in ("30m","1h","4h"):
            try: items.extend(scan(report,symbol,interval,now))
            except Exception as e: items.append(dict(symbol=symbol,interval=interval,status="data_error",error=str(e)))
    Path(a.out).write_text(json.dumps(dict(timestamp=now,mode="research_only",items=items),indent=2))
if __name__=="__main__": main()
