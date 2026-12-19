"""Review distinct prediction targets without equating their errors."""
import argparse,json,math
from pathlib import Path

def run(binary,returns):
    out={}
    for d in ("LONG","SHORT"):
        a=binary["models"].get(d,{});b=returns["models"].get(d,{})
        bm=a.get("model",{}).get("brier");bb=a.get("baseline_brier")
        rm=b.get("mse");rb=b.get("baseline_mse")
        def skill(m,base):
            if not isinstance(m,(int,float)) or not isinstance(base,(int,float)) or not math.isfinite(m) or not math.isfinite(base) or base<=0:return None
            return 1-m/base
        bs=skill(bm,bb);rs=skill(rm,rb)
        mean=b.get("selected_mean_return");n=b.get("selected",0)
        eligible=(not binary["errors"] and not returns["errors"] and returns["matched"]>=4993 and b.get("status")=="research_only" and rs is not None and rs>0 and n>=60 and isinstance(mean,(int,float)) and math.isfinite(mean) and mean>0)
        out[d]=dict(binary_brier_skill=bs,return_mse_skill=rs,selected_count=n,selected_mean_net_return=mean,status="candidate_for_independent_paper" if eligible else "abstain",execution="disabled")
    return dict(mode="feedback_review",directions=out,execution="disabled",promotion="disabled",note="Different prediction targets cannot be ranked by raw error. Positive selected return on reviewed trades is not independent portfolio profitability.")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--binary",required=True);p.add_argument("--returns",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(run(json.loads(Path(a.binary).read_text()),json.loads(Path(a.returns).read_text())),indent=2))
