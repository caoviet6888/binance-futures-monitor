"""Descriptive review of score-band paper report; no model promotion."""
import argparse,json,math
from collections import defaultdict
from pathlib import Path

def run(report):
    groups=defaultdict(list)
    for band,b in report["bands"].items():
        for t in b["paper"]["trades"]:
            p=float(t["pnl"])
            if not math.isfinite(p):raise ValueError("nonfinite pnl")
            for key in (band,band+"/"+t["symbol"],band+"/"+t["interval"],band+"/"+t["direction"],band+"/"+t["reason"],band+"/"+t["symbol"]+"/"+t["interval"]+"/"+t["direction"]):
                groups[key].append(t)
    out={}
    for key,z in groups.items():
        p=[float(t["pnl"]) for t in z];gross=sum(max(0,x) for x in p);loss=sum(max(0,-x) for x in p)
        fees=sum(float(t["fees"]) for t in z)
        out[key]=dict(count=len(p),wins=sum(x>0 for x in p),win_rate=sum(x>0 for x in p)/len(p),net_pnl=sum(p),fees=fees,pre_fee_pnl=sum(p)+fees,mean_win=gross/max(1,sum(x>0 for x in p)),mean_loss=loss/max(1,sum(x<0 for x in p)),profit_factor=gross/loss if loss else None,small_sample=len(p)<30)
    return dict(mode="descriptive_trade_review",groups=out,execution="disabled",promotion="disabled",note="Pre-fee PnL still includes slippage. Subgroups overlap. Cannot establish early entry or stop causality without candle excursion analysis.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(run(json.loads(Path(a.input).read_text())),indent=2))
