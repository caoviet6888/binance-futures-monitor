"""Read-only BOT14 adapter; no scheduler, orders, or host changes."""
import argparse,json
from pathlib import Path
from memory import connect

def status(workspace,run_dir):
    root=Path(workspace); run=Path(run_dir)
    result=dict(bot_id="14",name="AI SELF LEARNING",mode="research_only",execution="disabled",live=False,telegram="not_configured",reports={},memory=None,errors=[])
    dbpath=root/"memory.sqlite3"
    if dbpath.is_file():
        import sqlite3
        try:
            with sqlite3.connect(dbpath.resolve().as_uri()+"?mode=ro",uri=True) as db:
                result["memory"]={"observations":db.execute("SELECT COUNT(*) FROM observations").fetchone()[0],"resolved":db.execute("SELECT COUNT(*) FROM outcomes WHERE label IS NOT NULL").fetchone()[0]}
        except sqlite3.Error as e: result["errors"].append("memory: "+str(e))
    for name in ("status","challenger","discovery","weights","paper","feedback","signals","pnl","comparison"):
        p=run/(name+".json")
        if not p.is_file(): continue
        try:
            if p.stat().st_size>10000000: raise ValueError("Report too large")
            result["reports"][name]=json.loads(p.read_text())
        except (ValueError,OSError) as e: result["errors"].append(name+": "+str(e))
    return result
def main():
    p=argparse.ArgumentParser();p.add_argument("--workspace",required=True);p.add_argument("--run-dir",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(status(a.workspace,a.run_dir),ensure_ascii=False,indent=2))
if __name__=="__main__": main()
