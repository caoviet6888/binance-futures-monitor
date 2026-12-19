"""Research-only nested volatility-scale wave observations."""
import argparse,json
from pathlib import Path
from wave_exhaustion import observations

SCALES=(2,4,8)
def describe(rows):
    streams=[iter(observations(rows,scale=s)) for s in SCALES]
    pending=[next(it,None) for it in streams]; latest=[None]*len(streams)
    for row in rows:
        t=int(row[6])
        for j,it in enumerate(streams):
            while pending[j] is not None and pending[j]["observed_at"]<=t:
                latest[j]=pending[j];pending[j]=next(it,None)
        if any(e is None or e["observed_at"]!=t or e["completed_waves"]<10 for e in latest):continue
        small,medium,large=latest
        d=small["direction"]
        features={}
        for scale,e in zip(SCALES,latest):
            features.update({f"s{scale}_{k}":v for k,v in e["features"].items()})
            features[f"s{scale}_agreement"]=int(e["direction"]==d)
            features[f"s{scale}_confirmed"]=int(e["status"]=="reversal_observed")
        yield dict(observed_at=t,direction=d,wave_start=small["wave_start"],context_start=min(e["wave_start"] for e in latest),features=features,context_agreement=sum(e["direction"]==d for e in latest),status="research_observation",entry_enabled=False)
def evaluate(data):
    out={}
    for symbol,frames in data["symbols"].items():
        for tf,rows in frames.items():
            z=list(describe(rows))
            out[f"{symbol}/{tf}"]=dict(count=len(z),agreement_counts={str(i):sum(e["context_agreement"]==i for e in z) for i in (1,2,3)},latest=z[-1] if z else None)
    return dict(mode="multiscale_wave_research",execution="disabled",results=out)
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--input",required=True);p.add_argument("--out",required=True);a=p.parse_args()
    Path(a.out).write_text(json.dumps(evaluate(json.loads(Path(a.input).read_text())),indent=2))
