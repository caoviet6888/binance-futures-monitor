"""Explicit research report notification. No scheduler, trade alerts or orders."""
import argparse,json,os,hashlib,sqlite3
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.error import URLError

def render(report):
    lines=["AI SELF LEARNING V4.3","RESEARCH ONLY - PAPER / NOT LIVE"]
    if report.get("mode")=="offline_paper":
        for key in ("initial_capital","equity","pnl","max_drawdown","wins","losses"):
            lines.append(f"{key}: {report.get(key,'N/A')}")
    elif report.get("mode") in ("pnl_research","matched_holdout_comparison","paper_feedback"):
        lines.append(json.dumps(report.get("report",{}),ensure_ascii=False,indent=1)[:3000])
    elif "steps" in report:
        lines.append(json.dumps(report["steps"],ensure_ascii=False)[:3000])
    else: raise ValueError("Unsupported research report")
    return "\n".join(lines)[:3800]

def notify(message,db,send=False):
    if not send: return {"status":"dry_run","message":message}
    token=os.environ.get("AI_TELEGRAM_TOKEN"); chat=os.environ.get("AI_TELEGRAM_CHAT_ID")
    if not token or not chat: raise ValueError("Missing dedicated Telegram environment variables")
    key=hashlib.sha256((chat+"\n"+message).encode()).hexdigest()
    db.execute("CREATE TABLE IF NOT EXISTS notifications(id TEXT PRIMARY KEY,status TEXT)")
    db.execute("BEGIN IMMEDIATE")
    if db.execute("SELECT 1 FROM notifications WHERE id=?",(key,)).fetchone():
        db.rollback();return {"status":"duplicate_or_pending"}
    db.execute("INSERT INTO notifications VALUES(?,?)",(key,"pending"));db.commit()
    req=Request("https://api.telegram.org/bot"+token+"/sendMessage",data=json.dumps({"chat_id":chat,"text":message}).encode(),headers={"Content-Type":"application/json"})
    try:
        with urlopen(req,timeout=15) as f: response=json.load(f)
        if not response.get("ok"): raise ValueError("Telegram rejected report")
    except Exception:
        return {"status":"delivery_unconfirmed","note":"Pending record retained; inspect manually before retry"}
    db.execute("UPDATE notifications SET status='sent' WHERE id=?",(key,));db.commit()
    return {"status":"sent"}
def main():
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--db",required=True);p.add_argument("--send",action="store_true");a=p.parse_args()
    with sqlite3.connect(a.db) as db: print(json.dumps(notify(render(json.loads(Path(a.input).read_text())),db,a.send),ensure_ascii=False))
if __name__=="__main__": main()
