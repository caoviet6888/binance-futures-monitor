"""python fit-live14.py folder1 folder2 > refs14.mjs
Extract one labelled path per selected chart. Coordinates in percent, left/top/right/bottom.
"""
from pathlib import Path
import sys,json
import numpy as np
from PIL import Image
files={int(p.name[4:8]):p for d in sys.argv[1:] for p in Path(d).glob('IMG_*') if '(' not in p.name}
groups=[
 ('EMA + Supertrend',[2110]),('Dải EMA + OB',[2107]),('Dải EMA',[2108,2109,2155,2160]),
 ('EMA + RSI',[2103]),('MACD',[2104,2113,2114]),('Giá + RSI',[2105,2106]),
 ('BB + dòng tiền',[2158,2159]),('Đa khung',[2205]),
 ('Hồi theo xu hướng',[2034,2035,2046,2065,2092,2138,2139]),
 ('Râu nến',[2036,2053,2096,2097,2123,2124,2144,2150]),
 ('Đảo chiều nến',[2037,2042,2047,2055,2061,2069,2071,2072,2078,2079,2082,2083,2090,2094,2125,2145,2147,2148]),
 ('Phá cấu trúc',[2038,2043,2052,2068,2091,2118,2137,2142,2146]),
 ('Quét thanh khoản',[2039,2051,2054,2058,2059,2062,2081,2086,2095,2115,2132,2136,2141]),
 ('OB / FVG',[2044,2060,2064,2066,2116,2152,2153,2156,2157]),
 ('Đảo chiều đáy',[2040,2041,2045,2057,2070,2073,2085,2088,2140]),
 ('Đảo chiều đỉnh',[2050,2056,2067,2075,2076,2080,2084]),
 ('Tiếp diễn',[2048,2063,2077,2117,2127,2131,2133,2135,2143]),
 ('Hình giá',[2074,2089,2093,2119,2120,2121,2122,2126,2130,2134,2149,2151])]
boxes={}
def box(ids,*coords):
 for i in ids:boxes[i]=coords
box([2036,2096],5,40,95,85)
box([2047],36,21,95,78)
box([2069,2083],33,28,95,82)
box([2072],30,24,96,82)
box([2048,2077,2070,2085],4,29,95,88)
box([2091,2092],5,16,94,88)
box([2106],1,23,98,72)
box([2108],2,56,98,91)
box([2109],1,33,99,88)
box([2110],48,15,99,50)
box([2113],1,20,70,49)
box([2116],3,20,93,83)
box([2145],27,9,96,42)
paths=[]
for i in [2034,2035,2036,2039,2040,2041,2043,2045,2046,2047,2048,2050,2051,2054,2056,2057,2058,2059,2062,2063,2065,2066,2067,2068,2069,2070,2071,2072,2073,2075,2076,2077,2079,2080,2081,2083,2084,2085,2086,2088,2091,2092,2095,2096,2097,*range(2106,2111),2113,2116,2145]:
 im=Image.open(files[i]).convert('RGB')
 w,h=im.size
 r,g,b=np.asarray(im.crop(tuple(round(x*y/100) for x,y in zip(boxes.get(i,(5,20,95,86)),[w,h,w,h]))),float).transpose(2,0,1)
 m=((r>g*1.3+18)&(r>b*1.25))|((g>r*1.32+10)&(g>b*1.02))
 m[m.mean(1)>.28]=False
 a=[]
 for part in np.array_split(m,16,axis=1):
  y=np.where(part)[0]
  a.append(-np.median(y) if len(y)>4 else np.nan)
 ok=np.isfinite(a)
 if ok.sum()<14 or np.nanmax(a)-np.nanmin(a)<len(m)*.23:continue
 x=np.interp(range(16),np.flatnonzero(ok),np.array(a)[ok])
 paths.append([i,np.rint((x-x.min())*100/np.ptp(x)).astype(int).tolist()])
ids=[i for _,g in groups for i in g]
assert len(set(ids))==len(ids)==116 and set(ids)<=files.keys()
print('export const refs14='+json.dumps(dict(groups=groups,paths=paths),ensure_ascii=False))
