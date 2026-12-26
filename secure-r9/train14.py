"""Fit nearest-neighbour references locally from the private poster directory.
Usage: python secure-r9/train14.py DIRECTORY > /tmp/bank.json
Requires Pillow and numpy. No original images are bundled or published.
"""
import sys,os
os.chdir(sys.argv[1])
import numpy as np,json,glob
from PIL import Image
samples=[]
def grid(id,xx,yy,names,trim=.06):
 im=Image.open(glob.glob('IMG_'+str(id)+'.*')[0]).convert('RGB')
 W,H=im.size
 for j,(a,b) in enumerate(yy):
  for i,(u,v) in enumerate(xx):
   name=names.split()[j*len(xx)+i]
   if name=='-':continue
   x,y,z=np.asarray(im.crop((int(u*W),int(a*H),int(v*W),int(b*H))),dtype=float).transpose(2,0,1)
   mask=((x>y*1.34+15)&(x>z*1.32+10))|((y>x*1.24+15)&(y>z*1.12+6))
   # discard horizontal annotations
   mask[mask.mean(axis=1)>.44]=False
   h,w=mask.shape
   xs=np.flatnonzero(mask.sum(axis=0)>=max(2,h*.03))
   if len(xs)<16:raise ValueError((id,name))
   path=[]
   for seg in np.array_split(np.arange(xs[0],xs[-1]+1),16):
    pts=np.where(mask[:,seg])[0]
    path.append(-np.median(pts) if len(pts) else np.nan)
   ok=np.isfinite(path)
   if sum(ok)<12:raise ValueError((id,name))
   path=np.interp(range(16),np.flatnonzero(ok),np.array(path)[ok])
   samples.append([name,id,np.rint((path-path.min())*100/np.ptp(path)).astype(int).tolist()])
grid(2126,[(.027,.3),(.365,.637),(.696,.959)],[(.18,.323),(.38,.515),(.57,.71),(.776,.913)],'Asc M BF - RW HS Sym+ FW Desc UF Sym- W')
grid(2130,[(.5,.844)],[(.193,.28),(.29,.38),(.385,.46),(.47,.552),(.565,.64),(.662,.74),(.755,.834),(.85,.94)],'Asc Desc UF BF Cup HS M Round')
grid(2151,[(.015,.212),(.27,.443),(.52,.686),(.76,.925)],[(.155,.29),(.38,.498),(.606,.72),(.814,.925)],'Asc Desc W M FW RW W3 M3 UF BF IHS HS Sym+ Sym- FW RW')
grid(2149,[(.018,.4),(.525,.985)],[(.225,.37),(.425,.57),(.636,.768),(.823,.965)],'Cup Cup InvCup InvCup Box+ Box+ Box- Box-')
grid(2152,[(.015,.44),(.543,.96)],[(.121,.365),(.428,.656),(.729,.97)],'M W UF BF Demand Supply')
grid(2138,[(.015,.233),(.263,.467),(.502,.738),(.78,.98)],[(.152,.325),(.431,.618),(.728,.927)],'Break+ Break- Break+ Asc Break+ Break+ Break- Break- Pull+ Pull+ Pull- Pull-')
grid(2134,[(.015,.48),(.512,.985)],[(.118,.462)],'IHS HS')
grid(2139,[(.015,.308),(.328,.596),(.675,.98)],[(.121,.316),(.405,.559),(.656,.858)],'Down Down Down Down BF Down Down Down Down')
curves=[]
def line(id,name,key,box,col):
 im=Image.open(glob.glob('IMG_'+str(id)+'.*')[0]).convert('RGB')
 r,g,b=np.array(im.crop(tuple(int(x*(im.width if i%2==0 else im.height)) for i,x in enumerate(box))),float).transpose(2,0,1)
 mask={'blue':(b-r>45)&(b-g>15),'dark':(b-r>20)&(g<115)&(b>g+15),'teal':(g-r>50)&(b-r>40),'orange':(r-b>68)&(r-g>25)&(g>120)&(g<205)&(b<135),'green':(g-r>35)&(g-b>15)}[col]
 p=[]
 for seg in np.array_split(np.arange(mask.shape[1]),16):
  pts=np.where(mask[:,seg])[0];p.append(-np.median(pts) if len(pts) else np.nan)
 if sum(np.isfinite(p))<15:return
 p=np.interp(range(16),np.flatnonzero(np.isfinite(p)),np.array(p)[np.isfinite(p)])
 curves.append([name,id,np.rint((p-p.min())*100/np.ptp(p)).astype(int).tolist(),key])
line(2114,'MACD · đáy tới đỉnh','m',(.015,.18,.823,.92),'blue')
line(2113,'MACD · hai đỉnh','m',(.01,.61,.68,.87),'blue')
line(2106,'RSI · phá xu hướng','r',(.042,.764,.935,.951),'dark')
for i,box in enumerate([(.02,.318,.474,.388),(.53,.31,.969,.385),(.02,.63,.46,.69),(.52,.63,.956,.69)]):
 line(2105,['RSI · quá bán','RSI · quá mua','RSI · đáy nâng','RSI · đỉnh hạ'][i],'r',box,'dark')
line(2110,'EMA 20 · tăng','e20',(.55,.27,.995,.51),'blue')
line(2110,'EMA 20 · giảm','e20',(.375,.728,.755,.89),'blue')
# Learn candle body bounds and shadows using separate colour components.
im=np.array(Image.open('IMG_2123.jpeg').convert('RGB'),float)
candles=[]
for name,y,centers in [('Nhấn chìm tăng',380,[178,249]),('Nhấn chìm giảm',380,[471,542]),('Búa',380,[816]),('Sao băng',380,[1116]),('Sao mai',905,[154,215,273]),('Sao hôm',905,[433,504,569]),('Ba lính trắng',905,[745,811,878]),('Ba quạ đen',905,[1043,1112,1182])]:
 pts=[]
 for x in centers:
  r,g,b=im[y:y+277,x-24:x+24].transpose(2,0,1)
  v=np.maximum(r-g,g-r)>37
  yy=np.flatnonzero(v.sum(1)>=2);body=np.flatnonzero(v.sum(1)>21)
  a,c=-body[0],-body[-1]
  if (g-r)[v].mean()>0:a,c=c,a
  pts.extend([a,-yy[0],-yy[-1],c])
 pts=np.array(pts);candles.append([name,2123,np.rint((pts-pts.min())*100/np.ptp(pts)).astype(int).tolist()])
a,b,c=samples,curves,candles

b=[x for x in b if x[3]!='signal']
a=[x for x in a if not(x[1]==2151 and x[0]=="Sym+")]
labels=dict(zip('Asc Desc M W M3 W3 HS IHS UF BF FW RW Cup InvCup Round Down Demand Supply'.split(),'Tam giác tăng|Tam giác giảm|Hai đỉnh|Hai đáy|Ba đỉnh|Ba đáy|Vai đầu vai|Vai đầu vai ngược|Cờ tăng|Cờ giảm|Nêm giảm|Nêm tăng|Cốc tay cầm|Cốc ngược|Đáy tròn|Xu hướng giảm|Vùng cầu|Vùng cung'.split('|')))
for x in a:
 k=x[0];x[0]=labels.get(k) or {'Box':'Hộp','Pull':'Hồi','Break':'Phá và thử lại','Sym':'Tam giác cân'}[k[:-1]]+(' ↑' if k[-1]=='+' else ' ↓')
print(json.dumps([a,b,c],ensure_ascii=False))
