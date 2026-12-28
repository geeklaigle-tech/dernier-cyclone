// Profil du joueur : une sauvegarde abîmée, ancienne ou modifiée est réparée champ par champ au lieu de bloquer le jeu.
const ent=(v,a,b,d=a)=>{v=typeof v=='string'&&v.trim()?+v:v;return typeof v=='number'&&isFinite(v)?Math.max(a,Math.min(b,Math.trunc(v))):d},obj=v=>v&&typeof v=='object'&&!Array.isArray(v)?v:null;
const liste=(v,n,z=[0])=>[...new Set([...z,...(Array.isArray(v)?v:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<n)])];
// L : { look, tool, gl, em, ti } longueurs des rayons ; nd : nombre de défis ; nv : nombre de villes
export function reparer(P,L,nd,nv,nr=24){
  P.lv=ent(P.lv,1,9999);P.xp=ent(P.xp,0,1e5);P.pearls=ent(P.pearls,0,1e9);for(const k of ['best','wins','gift','tu','rvn'])if(P[k]!=null)P[k]=ent(P[k],0,1e9);
  for(const [k,o] of [['look','own'],['tool','ownT'],['gl','ownG'],['em','ownE'],['ti','ownI']]){P[o]=liste(P[o],L[k]);P[k]=ent(P[k],0,1e6);if(!P[o].includes(P[k]))P[k]=0}
  for(const k of ['cl','cp'])P[k]=liste(P[k],51,[]).filter(Boolean);P.pp=P.pp?1:0;if(P.pv!=null)P.pv=ent(P.pv,0,9);P.vis=liste(P.vis,nv,[]);
  const c=[...new Set((Array.isArray(P.ch)?P.ch:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<nd))].slice(0,3),memes=Array.isArray(P.ch)&&c.length==3&&P.ch.length==3;for(let i=0;c.length<3;i++)if(!c.includes(i))c.push(i);P.ch=c;P.pr=[0,1,2].map(i=>memes&&Array.isArray(P.pr)?Math.max(0,+P.pr[i]||0):0);P.nx=ent(P.nx,0,1e6,11);
  if(P.rg!=null)P.rg=ent(P.rg,0,1e7,0);if(P.rgm!=null)P.rgm=ent(P.rgm,0,nr,0);
  if(P.rec!=null){const r=obj(P.rec)||{};P.rec={k:ent(r.k,0,1e6),d:ent(r.d,0,1e7),s:ent(r.s,0,1e6)}}
  const v=obj(P.rv);if(v&&typeof v.n=='string'&&v.n)P.rv={n:v.n.slice(0,40),l:ent(v.l,0,L.look-1),t:ent(v.t,0,L.tool-1),g:ent(v.g,0,L.gl-1),v:ent(v.v,1,5),w:ent(v.w,0,999),s:ent(v.s,0,999),m:typeof v.m=='string'&&v.m?v.m.slice(0,40):'court toujours'};else delete P.rv;
  const f=obj(P.cf);if(f&&Array.isArray(f.l)&&f.l.length<=3&&f.l.every(q=>Array.isArray(q)&&['look','tool','gl','em'].includes(q[0])&&Number.isInteger(q[1])&&q[1]>=0&&q[1]<L[q[0]]&&q[2]>0&&q[2]<1))P.cf={d:f.d,v:f.v,l:f.l,r:f.l.map((_,i)=>f.r?.[i]?1:0),...Array.isArray(f.c)&&f.c.length==4?{c:f.c.map(x=>ent(x,0,100))}:{}};else delete P.cf;
  delete P.nv;return P}
