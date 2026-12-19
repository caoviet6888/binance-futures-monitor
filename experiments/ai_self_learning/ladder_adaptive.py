def simulate(rows,atr,equity=1000.,weights=(.2,.3,.5),fee=.0005,slip=.0005,offsets=None):
    margin=equity*.5;lev=50;ref=float(rows[0][1]);levels=[ref,ref-.5*atr,ref-atr] if offsets is None else [ref,ref*(1-offsets[0]),ref*(1-offsets[1])]
    if min(levels)<=0:return dict(status="invalid")
    qty=cost=pnl=0.;filled=0;stage=0;stop=0.;exits=[];initial=0.
    for i,r in enumerate(rows):
        o,h,l,c=map(float,r[1:5])
        if stage==0:
            while filled<3 and l<=levels[filled]:
                if filled and levels[filled]<=stop:break
                price=levels[filled]*(1+slip);q=margin*weights[filled]*lev/price
                qty+=q;cost+=q*price;pnl-=q*price*fee;filled+=1
                avg=cost/qty
                stop=avg*(1-1/lev+2*fee)
                if filled==3:break
        if not qty:continue
        avg=cost/qty
        if l<=stop:
            price=min(o,stop)*(1-slip) if i and o<stop else stop*(1-slip)
            pnl+=qty*(price-avg)-qty*price*fee;exits.append("entry_stop" if stage else "margin_boundary");qty=0;break
        while stage<3 and h>=avg+(stage+1)*atr:
            if stage==0:initial=qty
            q=min(qty,initial*(.3,.3,.4)[stage]);price=(avg+(stage+1)*atr)*(1-slip)
            pnl+=q*(price-avg)-q*price*fee;qty-=q;cost-=q*avg;stage+=1;exits.append("TP"+str(stage))
            stop=avg
            if qty>1e-12 and l<=stop:
                pnl+=qty*(stop*(1-slip)-avg)-qty*stop*(1-slip)*fee;qty=0;exits.append("entry_stop");break
            if qty<=1e-12:qty=0;break
        if not qty:break
    if qty:
        price=float(rows[-1][4])*(1-slip);pnl+=qty*(price-cost/qty)-qty*price*fee;exits.append("timeout")
    return dict(status="simulated",pnl=pnl,filled=filled,exits=exits,margin=margin,note="Adaptive or ATR ladder proxy; approximate isolated margin boundary, no maintenance margin or funding; OHLC ordering uncertain")
