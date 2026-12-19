"""Conservative research review of historical model reports; never promotes."""
import argparse,json,math
from pathlib import Path
def review(data):
    result={}
    for tf,models in data["report"].items():
        for direction,m in models.items():
            n=m.get("selected",0); p=m.get("selected_success_rate"); base=m.get("base_rate"); brier=m.get("brier")
            lower=None
            if n and p is not None:
                z=1.96
                lower=(p+z*z/(2*n)-z*math.sqrt(p*(1-p)/n+z*z/(4*n*n)))/(1+z*z/n)
            reasons=[]
            if m.get("status")!="experimental" or data.get("errors"): reasons.append("coverage")
            if m.get("threshold") is None: reasons.append("no_validation_threshold")
            if n<100: reasons.append("small_selected_sample")
            if lower is None or base is None or lower<=base: reasons.append("lift_not_established")
            if brier is None or base is None or brier>=base*(1-base): reasons.append("not_better_than_holdout_prevalence_reference")
            result[tf+"/"+direction]=dict(status="research_candidate" if not reasons else "abstain",reasons=reasons,selected=n,success_rate=p,wilson_lower=lower,base_rate=base,brier=brier)
    return dict(mode="training_review",models=result,execution="disabled",promotion="disabled",note="Wilson is descriptive; overlapping observations violate independence. Holdout prevalence is a retrospective reference, not a deployable predictor.")
def main():
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(review(json.loads(Path(a.input).read_text())),indent=2))
if __name__=="__main__": main()
