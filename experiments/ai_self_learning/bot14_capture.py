"""One-shot research capture. No scheduler, order execution or automatic promotion."""
import argparse,json,time,os
from pathlib import Path
from bot14_scan import scan
from memory import connect,ingest
from bot14_status import status
import subprocess,sys

def capture(workspace,group):
    root=Path(workspace).resolve();root.mkdir(parents=True,exist_ok=True)
    run=root/("capture-"+str(time.time_ns()));run.mkdir()
    closed=scan(group)
    (run/"scan.json").write_text(json.dumps(closed))
    signals=[]
    for s in closed["signals"]:
        for tf in s["intervals"]:
            signals.append(dict(s,interval=tf))
    (run/"signals.json").write_text(json.dumps(dict(signals=signals,execution="disabled")))
    preview=run/"preview.json"
    proc=subprocess.run([sys.executable,str(Path(__file__).with_name("live_preview.py")),"--group",group,"--out",str(preview)],capture_output=True,text=True,timeout=600)
    result=dict(mode="bot14_capture",steps={"closed_scan":"completed","preview":"failed" if proc.returncode else "completed"},execution="disabled")
    if proc.returncode==0 and preview.is_file():
        raw=json.loads(preview.read_text())
        items=raw if isinstance(raw,list) else raw.get("items",raw.get("observations",raw.get("results")))
        if not isinstance(items,list): result["steps"]["memory"]="unsupported_preview_schema"
        else:
            with connect(root/"memory.sqlite3") as db: result["steps"]["memory"]=ingest(db,items)
    (run/"status.json").write_text(json.dumps(result))
    snapshot=status(root,run)
    snapshot["reports"]["scan"]=closed
    snapshot["reports"]["preview"]=json.loads(preview.read_text()) if proc.returncode==0 and preview.is_file() else None
    target=root/"bot14.json"; temp=run/"bot14.json"
    temp.write_text(json.dumps(snapshot,ensure_ascii=False,indent=2))
    os.replace(temp,target)
    return target
def main():
    p=argparse.ArgumentParser();p.add_argument("--workspace",required=True);p.add_argument("--group",default="SEED");a=p.parse_args()
    print(capture(a.workspace,a.group))
if __name__=="__main__": main()
