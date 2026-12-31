import numpy as np
from build import *
en=np.array([r[0] for r in L]);pop=np.array([r[4] for r in L]);W=feat(past(N))
def km(i,j):
    a,b=np.radians(lat[i]),np.radians(lat[j]);dl=np.radians(lon[i]-lon[j]);return 12742*np.arcsin(np.sqrt(np.clip(np.sin((a-b)/2)**2+np.cos(a)*np.cos(b)*np.sin(dl/2)**2,0,1)))
al=np.arange(len(L))
def match(f,i,W=W):                                         # same rule as site/js/climate.js
    d=np.sqrt((((W-f[i])/SD[i])**2).mean(1));k=km(i,al);far=(k>20)|(al==i);m=d[far].min();lim=max(m*1.25,.35)
    if d[i]<=lim:return d,m,al[:0],i,0.
    g=np.where((d<=lim)&far)[0];return d,m,g,g[np.argmin(k[g])],k[g].min()
E=lambda a,b:feat(past((yr>=a)&(yr<b)))
C70=E(1970,1980)
if __name__=="__main__":
    for q in("Toulouse","Salamanca","Cairo","Algiers","Casablanca","Mecca","Damascus","Baghdad","Tunis","Khartoum","London","Tokyo","Delhi","São Paulo","Sydney","Moscow","Singapore","Phoenix","Sana'a","Constantine"):
        w=np.where(en==q)[0]
        if not len(w):print(q,"?");continue
        i=w[0];d,m,g,b,k=match(C70,i);print(f"{q:12} own {d[i]:.2f} best {m:.2f} n={len(g):4} -> {en[b]} {L[b][3]} {k:.0f}km | absolute best {en[d.argmin()]} {L[d.argmin()][3]} | T {C70[i].reshape(4,3)[:,:2].mean():.1f} now {W[i].reshape(4,3)[:,:2].mean():.1f}")
    rng=np.random.default_rng(1);sm=rng.choice(len(L),1500,replace=False,p=np.sqrt(pop.astype(float))/np.sqrt(pop.astype(float)).sum())
    o,e=yr%2==1,yr%2==0;t=(yr>=1970)&(yr<1980)
    A,B=feat(past(t&o)),feat(past(t&e));NU=feat(past(N&o));WE=feat(past(N&e))           # control: odd recent years looked up in even recent years
    r=[(match(C70,i),match(A,i),match(B,i),match(NU,i,WE)) for i in sm]
    print("moved",np.mean([x[0][3]!=i for x,i in zip(r,sm)]),"null moved",np.mean([x[3][3]!=i for x,i in zip(r,sm)]),"best dist quantiles",np.quantile([x[0][1] for x in r],[.1,.5,.9,.97]).round(2),"median km",np.median([x[0][4] for x in r]))
    g=np.array([km(x[1][3],x[2][3]) for x in r]);print("stability <150km",np.mean(g<150),"<300",np.mean(g<300))
    g=np.array([km(x[1][0].argmin(),x[2][0].argmin()) for x in r]);print("  if absolute best used instead <150km",np.mean(g<150))
