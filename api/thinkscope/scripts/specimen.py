# Procedural botanical illustrations. Generate SVG sources from Voronoi cells.
from scipy.spatial import Voronoi
import random as R,math as M
R.seed(12)
def cells(points):
 v=Voronoi(points)
 for i,pt in enumerate(points):
  poly=v.regions[v.point_region[i]]
  if -1 in poly or not poly:continue
  yield pt,v.vertices[poly]
def path(p,scale=.87):
 p=p*scale+p.mean(axis=0)*(1-scale)
 return 'M%.1f %.1f'%tuple((p[0]+p[-1])/2)+''.join('Q%.1f %.1f %.1f %.1f'%(*a,*((a+p[(i+1)%len(p)])/2)) for i,a in enumerate(p))+'Z'
with open('public/tissue.svg','w') as f:
 print('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640"><g stroke="#C2379D" fill="none">',file=f)
 for _,p in cells([(R.randrange(-200,840),R.randrange(-200,840)) for i in range(185)]):print('<path d="'+path(p,.99)+'"/>',file=f)
 print('</g></svg>',file=f)
for maize in [0,1]:
 f=open('/tmp/'+['sunflower','maize'][maize]+'.svg','w')
 def emit(s):print(s,file=f)
 emit('''<svg width="1440" height="720" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="a"><stop stop-color="#fffced"/><stop offset=".77" stop-color="#d4eee4"/><stop offset="1" stop-color="#73c6bf"/></radialGradient><radialGradient id="b"><stop stop-color="#fffef5"/><stop offset=".72" stop-color="#ffe8ca"/><stop offset="1" stop-color="#e36282"/></radialGradient></defs><rect width="100%" height="100%" fill="#268787"/>''')
 for (x,y),p in cells([(i+R.uniform(-17,17),j+R.uniform(-15,15)) for i in range(-150,1600,36) for j in range(-150,900,32)]):
  emit('<path d="%s" fill="url(#a)" opacity="%.2f" stroke="#166777" stroke-width="2"/>'%(path(p,.99),R.uniform(.62,1)))
 for i in range(-5,6):
  theta=i*.44+.12
  x,y=770+820*M.sin(theta),1050-820*M.cos(theta)
  if maize:x,y=740+i*266,210+(i%2)*310
  emit('<g transform="translate(%d %d) rotate(%d) scale(%.2f)">'%(x,y,theta*57 if not maize else i*24,R.uniform(.87,1.1)))
  emit('<ellipse rx="162" ry="221" fill="#722456" stroke="#174b61" stroke-width="9"/>')
  holes=[(-65,30,52),(65,30,52),(0,134,37),(0,94,14),(-24,-41,22),(28,-43,18)]
  pts=[(j+R.uniform(-6,6),k+R.uniform(-6,6)) for j in range(-222,226,16) for k in range(-280,280,15)]
  for (u,v),p in cells(pts):
   d=(u/163)**2+(v/224)**2
   if d>1.04 or any(M.hypot(u-h,v-k)<r+3 for h,k,r in holes):continue
   c=R.choice(['#ea6082','#fe9197','#f6b4aa','#d74378']) if d>.8 or v>-63 else R.choice(['#6cd4c7','#b5ece0','#378ea1'])
   emit('<path fill="%s" d="%s"/>'%(c,path(p,R.uniform(.68,.99))))
  for u,v,r in holes:emit('<circle cx="%d" cy="%d" r="%d" fill="url(#b)" stroke="#b5235a" stroke-width="7"/>'%(u,v,r))
  emit('</g>')
 emit('</svg>');f.close()
