"""Persistent research-only intrabar observations. No orders."""
import argparse,json,sqlite3,math
from pathlib import Path

def connect(path):
    db=sqlite3.connect(path)
    db.execute("PRAGMA journal_mode=WAL")
    db.execute("""CREATE TABLE IF NOT EXISTS observations(
      symbol TEXT NOT NULL, interval TEXT NOT NULL, open_time INTEGER NOT NULL,
      observed_at INTEGER NOT NULL, elapsed REAL NOT NULL, price REAL NOT NULL,
      payload TEXT NOT NULL, PRIMARY KEY(symbol,interval,open_time,observed_at))""")
    db.execute("""CREATE TABLE IF NOT EXISTS outcomes(
      symbol TEXT NOT NULL, interval TEXT NOT NULL, open_time INTEGER NOT NULL,
      observed_at INTEGER NOT NULL, direction TEXT NOT NULL, label INTEGER,
      resolved_at INTEGER NOT NULL, PRIMARY KEY(symbol,interval,open_time,observed_at,direction))""")
    return db

def ingest(db,items):
    inserted=0; rejected=0
    with db:
        for x in items:
            try:
                if x.get("status")!="provisional": continue
                s,t=x["symbol"],x["interval"]
                o,a=int(x["open_time"]),int(x["observed_at"])
                e,p=float(x["elapsed"]),float(x["price"])
                duration={"15m":900000,"30m":1800000,"1h":3600000,"4h":14400000}[t]
                if not (o<=a<o+duration and 0<=e<1 and math.isfinite(p) and p>0): raise ValueError("Invalid observation")
                if abs(e-(a-o)/duration)>.01: raise ValueError("Elapsed mismatch")
                if len(x["preview_features"])!=14 or not all(math.isfinite(v) for v in x["preview_features"]): raise ValueError("Invalid features")
                cur=db.execute("INSERT OR IGNORE INTO observations VALUES(?,?,?,?,?,?,?)",(s,t,o,a,e,p,json.dumps(x,allow_nan=False)))
                inserted+=cur.rowcount
            except (KeyError,ValueError,TypeError,OverflowError): rejected+=1
    return dict(inserted=inserted,rejected=rejected)

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--db",required=True)
    p.add_argument("--input",required=True)
    a=p.parse_args()
    with connect(a.db) as db:
        result=ingest(db,json.loads(Path(a.input).read_text())["items"])
        result["total"]=db.execute("SELECT COUNT(*) FROM observations").fetchone()[0]
        print(json.dumps(result))
if __name__=="__main__": main()
