"""One-shot research controller. Explicit invocation only; no scheduler or orders."""
import argparse,json,time,subprocess,sys
from pathlib import Path
from memory import connect,ingest
from tracking import resolve

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--workspace",required=True)
    p.add_argument("--group",default="SEED")
    p.add_argument("--capture",action="store_true")
    a=p.parse_args()
    root=Path(a.workspace).resolve(); root.mkdir(parents=True,exist_ok=True)
    source=Path(__file__).resolve().parent
    run=root/str(time.time_ns()); run.mkdir()
    dbpath=root/"memory.sqlite3"
    status={"mode":"research_only","promotion":"disabled","execution":"disabled","steps":{}}
    def command(script,args):
        r=subprocess.run([sys.executable,str(source/script),*args],capture_output=True,text=True,timeout=1800)
        if r.returncode: raise RuntimeError(r.stderr[-2000:])
    try:
        if a.capture:
            command("live_preview.py",["--group",a.group,"--out",str(run/"preview.json")])
            items=json.loads((run/"preview.json").read_text())["items"]
            with connect(dbpath) as db: status["steps"]["capture"]=ingest(db,items)
            status["steps"]["capture"]["data_errors"]=sum(x.get("status")=="data_error" for x in items)
        else: status["steps"]["capture"]="skipped"
        with connect(dbpath) as db: status["steps"]["tracking"]=resolve(db,int(time.time()*1000))
        command("retrain.py",["--db",str(dbpath),"--out",str(run/"challenger.json")])
        report=json.loads((run/"challenger.json").read_text())["report"]
        status["steps"]["training"]={"models":len(report),"evaluated":sum(x.get("status")=="research_only" for x in report.values())}
        command("export_samples.py",["--db",str(dbpath),"--out",str(run/"samples.json")])
        samples=json.loads((run/"samples.json").read_text())["samples"]
        eligible=[x for x in samples if isinstance(x.get("components"),dict)]
        (run/"weight_samples.json").write_text(json.dumps({"samples":eligible}))
        status["steps"]["export"]={"samples":len(samples),"weight_samples":len(eligible)}
        command("discovery.py",["--input",str(run/"samples.json"),"--out",str(run/"discovery.json")])
        command("weight_optimizer.py",["--input",str(run/"weight_samples.json"),"--out",str(run/"weights.json")])
        command("model_registry.py",["--db",str(root/"registry.sqlite3"),"import","--input",str(run/"weights.json")])
        status["steps"]["research_models"]="reports_generated_no_promotion"
    except Exception as e:
        status["error"]=str(e)
    finally:
        (run/"status.json").write_text(json.dumps(status,indent=2))
        print(json.dumps(status))
    if "error" in status: sys.exit(1)
if __name__=="__main__": main()
