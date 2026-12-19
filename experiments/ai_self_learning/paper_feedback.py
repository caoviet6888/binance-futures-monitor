"""Paper feedback store, separate from barrier labels. No automatic training or execution."""
import argparse,json,sqlite3,math,hashlib
from pathlib import Path

def connect(path):
    db=sqlite3.connect(path)
    db.execute("""CREATE TABLE IF NOT EXISTS paper_feedback(
      id TEXT PRIMARY KEY, symbol TEXT, interval TEXT, direction TEXT, model TEXT,
      asof INTEGER, closed_at INTEGER, pnl REAL, fees REAL, payload TEXT)""")
    return db

def ingest(db,report):
    if report.get("mode")!="offline_paper" or report.get("execution")!="disabled": raise ValueError("Only offline paper reports accepted")
    added=0; rejected=0
    for t in report["trades"]:
        try:
            if t["direction"] not in ("LONG","SHORT") or t["closed_at"]<=t["asof"]: raise ValueError("Invalid trade")
            if not all(math.isfinite(t[k]) for k in ("pnl","fees","entry","exit","quantity")) or min(t["entry"],t["exit"],t["quantity"])<=0 or t["fees"]<0: raise ValueError("Invalid values")
            key=[t[k] for k in ("symbol","interval","direction","model","asof")]
            ident=hashlib.sha256(json.dumps(key).encode()).hexdigest()
            payload=json.dumps(t,sort_keys=True,allow_nan=False)
            old=db.execute("SELECT payload FROM paper_feedback WHERE id=?",(ident,)).fetchone()
            if old:
                if old[0]!=payload: rejected+=1
                continue
            added+=db.execute("INSERT INTO paper_feedback VALUES(?,?,?,?,?,?,?,?,?,?)",(ident,*key,t["closed_at"],t["pnl"],t["fees"],payload)).rowcount
        except (ValueError,KeyError,TypeError,OverflowError): rejected+=1
    return dict(inserted=added,rejected=rejected)
def summarize(db):
    rows=db.execute("""SELECT symbol,interval,direction,model,COUNT(*),SUM(pnl),SUM(fees),SUM(CASE WHEN pnl>0 THEN 1 ELSE 0 END)
    FROM paper_feedback GROUP BY symbol,interval,direction,model""").fetchall()
    return [dict(symbol=s,interval=t,direction=d,model=m,count=n,net_pnl=p,fees=f,win_rate=w/n) for s,t,d,m,n,p,f,w in rows]
def main():
    p=argparse.ArgumentParser();p.add_argument("--db",required=True);p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    with connect(a.db) as db:
        stats=ingest(db,json.loads(Path(a.input).read_text()))
        result=dict(mode="paper_feedback",ingest=stats,report=summarize(db),promotion="disabled")
    Path(a.out).write_text(json.dumps(result,indent=2))
if __name__=="__main__": main()
