"""Closed-candle challenger features; independent of production models."""
import math
from train import extract,rsi
from lead_validation import ema

def extract_v2(rows,direction):
    if len(rows)<120 or direction not in (1,-1): raise ValueError("120 candles and direction required")
    w=rows[-120:]; c=[float(r[4]) for r in w]; h=[float(r[2]) for r in w]; l=[float(r[3]) for r in w]
    atr=sum(max(h[i]-l[i],abs(h[i]-c[i-1]),abs(l[i]-c[i-1])) for i in range(len(c)-14,len(c)))/14
    if not math.isfinite(atr) or atr<=0: raise ValueError("Invalid ATR")
    d=direction; q=[d*x for x in c]; low=[l[i] if d==1 else -h[i] for i in range(len(c))]
    trough=min(low[-12:]); prior=max(q[-40:-12]); e=ema(q,9); slow=ema(q,20)
    mac=[a-b for a,b in zip(ema(q,12),ema(q,26))]; hist=[a-b for a,b in zip(mac,ema(mac,9))]
    piv=[i for i in range(80,118) if low[i]<=min(low[i-2:i+3])]
    divergence=0.; retest=0.
    if len(piv)>=2:
        a,b=piv[-2:]; divergence=(rsi(q[:b+1],14)-rsi(q[:a+1],14)) if low[b]<low[a] else 0.
        retest=abs(low[b]-low[a])/atr
    v=[float(r[5]) for r in w]; delta=[d*(2*float(r[9])-float(r[5])) for r in w]
    flow=lambda n:sum(delta[-n:])/max(sum(v[-n:]),1e-12)
    extra=[(prior-trough)/atr,(q[-1]-trough)/atr,(q[-1]-q[-4])/atr,(e[-1]-e[-4])/atr,(e[-1]-slow[-1])/atr,(hist[-1]-hist[-4])/atr,divergence,retest,flow(3),flow(12),flow(3)-flow(12),v[-1]/max(sum(v[-21:-1])/20,1e-12)]
    if not all(math.isfinite(x) for x in extra): raise ValueError("Nonfinite features")
    return extract(w)+[max(-10,min(10,x)) for x in extra]
