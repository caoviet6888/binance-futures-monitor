"""Deduplicate exact events and group overlapping intervals without using labels."""
import argparse,json
from collections import defaultdict
from pathlib import Path

def run(report):
    buckets=defaultdict(list);counts=defaultdict(int)
    for key,g in report["groups"].items():
        symbol,tf,d,scale=key.split("/")
        for split in ("samples","holdout"):
            for r in g[split]:
                if not r["start"]<=r["t"]<=r["end"]:raise ValueError("invalid event times")
                buckets[symbol,d,split].append(dict(r,interval=tf,scale=float(scale)))
    output=[];conflicts=0
    for (symbol,d,split),rows in sorted(buckets.items()):
        unique={}
        for r in rows:
            key=(r["interval"],r["scale"],r["start"],r["t"],r["end"])
            if key in unique:
                if unique[key]!=r:raise ValueError("conflicting duplicate")
                counts["duplicates"]+=1
            else:unique[key]=r
        cluster=[];end=-1
        def emit():
            if not cluster:return
            output.append(dict(symbol=symbol,direction=d,split=split,start=min(r["start"] for r in cluster),end=max(r["end"] for r in cluster),members=list(cluster),weight=1/len(cluster)))
        for r in sorted(unique.values(),key=lambda r:(r["start"],r["t"],r["interval"],r["scale"])):
            if cluster and r["start"]>end:emit();cluster=[];end=-1
            cluster.append(r);end=max(end,r["end"])
        emit()
    # Purge training clusters overlapping any holdout cluster for the same symbol,
    # including opposite directions. Keep holdout untouched.
    earliest={}
    for g in output:
        if g["split"]=="holdout":earliest[g["symbol"]]=min(earliest.get(g["symbol"],g["start"]),g["start"])
    kept=[]
    for g in output:
        if g["split"]=="samples" and g["end"]>=earliest.get(g["symbol"],float("inf")):counts["purged_clusters"]+=1;continue
        kept.append(g)
    for g in kept:
        counts[g["split"]+"_clusters"]+=1;counts[g["split"]+"_members"]+=len(g["members"])
    return dict(mode="grouped_wave_research",counts=dict(counts),clusters=kept,execution="disabled",promotion="disabled",note="Overlap clusters may be very large; weights are per cluster, not evidence of independence. Labels retained separately, no majority vote. Existing holdout remains diagnostic.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(run(json.loads(Path(a.input).read_text())),separators=(",",":")))
