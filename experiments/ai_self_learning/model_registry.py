"""Immutable research model registry; no live activation or order execution."""
import argparse,hashlib,json,math,sqlite3,time
from pathlib import Path
from scoring import WEIGHTS

def connect(path):
    db=sqlite3.connect(path)
    db.execute("""CREATE TABLE IF NOT EXISTS versions (
      id TEXT PRIMARY KEY, model_key TEXT NOT NULL, created_at INTEGER NOT NULL,
      payload TEXT NOT NULL)""")
    db.execute("""CREATE TABLE IF NOT EXISTS research_selection (
      model_key TEXT PRIMARY KEY, version_id TEXT NOT NULL REFERENCES versions(id))""")
    db.execute("PRAGMA foreign_keys=ON")
    return db

def register(db,key,report):
    if report.get("status")!="research_only": return None
    w=report["weights"]
    if set(w)!=set(WEIGHTS) or any(not math.isfinite(v) or v<0 for v in w.values()): raise ValueError("Invalid weights")
    if not math.isclose(sum(w.values()),report["coverage"],abs_tol=1e-8) or not .0<report["coverage"]<=1.00000001: raise ValueError("Invalid coverage")
    for k in ("baseline_mse","challenger_mse"):
        if not math.isfinite(report[k]) or not 0<=report[k]<=1: raise ValueError("Invalid metric")
    if report["fit"]<150 or report["test"]<60: raise ValueError("Insufficient evidence")
    payload=json.dumps({"model_key":key,"report":report,"execution":"disabled"},sort_keys=True,allow_nan=False)
    version=hashlib.sha256(payload.encode()).hexdigest()
    db.execute("INSERT OR IGNORE INTO versions VALUES (?,?,?,?)",(version,key,int(time.time()*1000),payload))
    return version

def select_research(db,key,version):
    if not db.execute("SELECT 1 FROM versions WHERE model_key=? AND id=?",(key,version)).fetchone(): raise ValueError("Unknown model version")
    db.execute("INSERT INTO research_selection VALUES (?,?) ON CONFLICT(model_key) DO UPDATE SET version_id=excluded.version_id",(key,version))

def main():
    p=argparse.ArgumentParser();p.add_argument("--db",required=True)
    sub=p.add_subparsers(dest="action",required=True)
    a=sub.add_parser("import");a.add_argument("--input",required=True)
    a=sub.add_parser("list")
    a=sub.add_parser("select-research");a.add_argument("--key",required=True);a.add_argument("--version",required=True)
    a=p.parse_args()
    with connect(a.db) as db:
        if a.action=="import":
            result={k:register(db,k,v) for k,v in json.loads(Path(a.input).read_text())["report"].items()}
        elif a.action=="list":
            result=[dict(id=i,key=k,created_at=t,**{"record":json.loads(p)}) for i,k,t,p in db.execute("SELECT id,model_key,created_at,payload FROM versions ORDER BY created_at DESC")]
        else:
            select_research(db,a.key,a.version);result={"selected_for_research":a.version,"execution":"disabled"}
    print(json.dumps(result,indent=2))
if __name__=="__main__": main()
