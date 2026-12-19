import argparse,json,math
from pathlib import Path
def merge(root):
    trades={};duplicates=0;symbols=set()
    for p in sorted(Path(root).rglob("score-paper.json")):
        r=json.loads(p.read_text())
        if r["errors"]:continue
        if r["execution"]!="disabled":raise ValueError("unexpected execution mode")
        for b in r["bands"].values():
            for t in b["paper"]["trades"]:
                k=(t["symbol"],t["interval"],t["direction"],t["asof"])
                if not math.isfinite(float(t["pnl"])):raise ValueError("invalid pnl")
                if k in trades:
                    if trades[k]!=t:raise ValueError("conflicting duplicate")
                    duplicates+=1
                else:trades[k]=t
                symbols.add(t["symbol"])
    z=sorted(trades.values(),key=lambda t:t["asof"])
    return dict(bands={"D":{"paper":{"trades":z}}},symbols=sorted(symbols),duplicates=duplicates,count=len(z),pnl=sum(t["pnl"] for t in z),execution="disabled")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--root",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    r=merge(a.root);assert len(r["symbols"])==16;assert r["count"]+r["duplicates"]==5255
    Path(a.out).write_text(json.dumps(r));print({k:v for k,v in r.items() if k!="bands"})
