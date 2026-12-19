"""Offline historical integration. No exchange orders or automatic model promotion."""
import argparse,json
from pathlib import Path
from bisect import bisect_left
from history import INTERVALS
from multiframe import evaluate,FRAMES
from paper_trade import replay

def run(data,capital=1000):
    signals=[]; candles={}
    for symbol,frames in sorted(data["symbols"].items()):
        rows={t:sorted(frames.get(t,[]),key=lambda r:int(r[0])) for t in FRAMES}
        ends={t:[int(r[6]) for r in rows[t]] for t in FRAMES}
        candles[symbol+"/15m"]=rows["15m"]
        for i in range(120,len(rows["15m"])-12):
            now=int(rows["15m"][i][0])
            windows={}
            for t in FRAMES:
                j=bisect_left(ends[t],now)
                windows[t]=rows[t][max(0,j-120):j]
            report=evaluate(windows,now)
            past=windows["15m"][-15:]
            if len(past)<15: continue
            atr=sum(max(float(b[2])-float(b[3]),abs(float(b[2])-float(a[4])),abs(float(b[3])-float(a[4]))) for a,b in zip(past,past[1:]))/14
            candidates=[d for d,v in report["directions"].items() if v["status"]=="research_candidate"]
            if len(candidates)!=1 or atr<=0: continue
            signals.append(dict(symbol=symbol,interval="15m",direction=candidates[0],asof=now,atr=atr,status="research_candidate",model="MTF_BASE_V4"))
    paper=replay(signals,candles,capital=capital)
    return signals,paper

def main():
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--workspace",required=True);p.add_argument("--capital",type=float,default=1000);a=p.parse_args()
    root=Path(a.workspace);root.mkdir(parents=True,exist_ok=True)
    signals,paper=run(json.loads(Path(a.input).read_text()),a.capital)
    (root/"signals.json").write_text(json.dumps({"signals":signals,"execution":"disabled"},indent=2))
    (root/"paper.json").write_text(json.dumps(paper,indent=2))
    # Isolate each replay's feedback; do not pool overlapping experiments.
    from paper_feedback import connect,ingest,summarize
    import sqlite3
    with sqlite3.connect(":memory:") as db:
        db.execute("""CREATE TABLE paper_feedback(id TEXT PRIMARY KEY,symbol TEXT,interval TEXT,direction TEXT,model TEXT,asof INTEGER,closed_at INTEGER,pnl REAL,fees REAL,payload TEXT)""")
        result=dict(mode="paper_feedback",ingest=ingest(db,paper),report=summarize(db),promotion="disabled")
    (root/"feedback.json").write_text(json.dumps(result,indent=2))
if __name__=="__main__": main()
