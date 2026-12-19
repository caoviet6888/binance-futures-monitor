"""Export resolved observations for offline discovery and weight optimization."""
import argparse,json
from pathlib import Path
from memory import connect
from history import INTERVALS

def export(db):
    rows=db.execute("""SELECT o.symbol,o.interval,o.open_time,o.observed_at,o.payload,r.direction,r.label,r.resolved_at
      FROM observations o JOIN outcomes r USING(symbol,interval,open_time,observed_at)
      WHERE r.label IS NOT NULL ORDER BY o.observed_at""").fetchall()
    selected={}
    for s,t,o,a,p,d,y,end in rows:
        step=INTERVALS[t]
        if a>o+step/2: continue
        x=json.loads(p); key=(s,t,o,d)
        selected[key]=dict(symbol=s,interval=t,direction=d,window_start=o-119*step,observed_at=a,resolved_at=end,label=y,features=x["preview_features"],components=x.get("components",{}).get(d))
    return list(selected.values())
def main():
    p=argparse.ArgumentParser();p.add_argument("--db",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    with connect(a.db) as db: samples=export(db)
    Path(a.out).write_text(json.dumps({"samples":samples},indent=2))
if __name__=="__main__": main()
