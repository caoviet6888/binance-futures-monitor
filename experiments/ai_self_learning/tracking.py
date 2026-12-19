"""Resolve intrabar snapshots using only subsequent complete candles. Research only."""
import argparse,json,time
from memory import connect
from history import fetch,INTERVALS
from learner import outcome

def resolve(db,now,limit=100):
    pending=db.execute("""SELECT o.symbol,o.interval,o.open_time,o.observed_at FROM observations o
    WHERE (SELECT COUNT(*) FROM outcomes r WHERE r.symbol=o.symbol AND r.interval=o.interval
    AND r.open_time=o.open_time AND r.observed_at=o.observed_at)<2 ORDER BY o.observed_at LIMIT ?""",(limit,)).fetchall()
    count=0; errors=[]; cache={}
    for s,t,o,a in pending:
        step=INTERVALS[t]
        if now<o+13*step: continue
        try:
            key=(s,t,o)
            if key not in cache:
                cache[key]=fetch("usdm",s,t,o-15*step,o+13*step)
            rows={int(r[0]):r for r in cache[key] if int(r[6])<now}
            past=[rows[o-i*step] for i in range(15,0,-1)]
            future=[rows[o+i*step] for i in range(1,13)]
            atr=sum(max(float(b[2])-float(b[3]),abs(float(b[2])-float(a0[4])),abs(float(b[3])-float(a0[4]))) for a0,b in zip(past,past[1:]))/14
            if atr<=0: continue
            entry=float(future[0][1])
            with db:
                for name,d in (("LONG",1),("SHORT",-1)):
                    y=outcome([r[1:6] for r in future],entry,atr,d,12)
                    cur=db.execute("INSERT OR IGNORE INTO outcomes VALUES(?,?,?,?,?,?,?)",(s,t,o,a,name,y,int(future[-1][6])))
                    count+=cur.rowcount
        except Exception as e: errors.append(dict(symbol=s,interval=t,open_time=o,error=str(e)))
    return dict(resolved=count,errors=errors,entry_policy="next candle open",ambiguous_policy="exclude")

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--db",required=True)
    p.add_argument("--limit",type=int,default=100)
    a=p.parse_args()
    with connect(a.db) as db: print(json.dumps(resolve(db,int(time.time()*1000),a.limit)))
if __name__=="__main__": main()
