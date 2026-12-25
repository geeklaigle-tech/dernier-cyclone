// Modèles sculptés dans Blender : chargement, teinte par zones et matière (couleur, relief, usure, métal).
import * as T from './three.module.min.js';
const idx={},cache={},mk=()=>({mA:{value:null},mN:{value:null},mO:{value:null}}),SETS=[mk(),mk(),mk(),mk()];
export const has=n=>!!idx[n];
// Téléchargement suivi à l'octet près pour la barre de chargement (tailles connues, en ko)
const POIDS={'formes3d.json':6450,'ville3d.json':5387,'deco3d.json':3274,'planeurs3d.json':3209,'alb.webp':3923,'nrm.webp':4255,'orm.webp':3559,'alb_v.webp':3450,'nrm_v.webp':3302,'orm_v.webp':2766,'alb_d.webp':3329,'nrm_d.webp':3188,'orm_d.webp':950,'alb_p.webp':1678,'nrm_p.webp':1575,'orm_p.webp':569,'alb2k.webp':1356,'nrm2k.webp':1331,'orm2k.webp':1421,'alb_v2k.webp':1096,'nrm_v2k.webp':997,'orm_v2k.webp':1062,'alb_d2k.webp':953,'nrm_d2k.webp':868,'orm_d2k.webp':950,'alb_p2k.webp':894,'nrm_p2k.webp':800,'orm_p2k.webp':296};
const recu={};let total=1;const compte=(u,k)=>{recu[u]=Math.min(k,POIDS[u]);let s=0;for(const q in recu)s+=recu[q];window.CHARGE?.maj(.03+.83*s/total)};
async function flux(u){const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);if(!r.body?.getReader){const b=await r.blob();compte(u,1e9);return b}const L=[],R=r.body.getReader();let k=0;for(;;){const {done,value}=await R.read();if(done)break;L.push(value);compte(u,(k+=value.length)/1e3)}compte(u,1e9);return new Blob(L,{type:u.endsWith('webp')?'image/webp':'application/json'})}
const ouvre=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src});let parBlob=false; // certaines pages interdisent les images en mémoire : on vérifie d'abord
const img=async(u,srgb,max)=>{let i;if(parBlob){const l=URL.createObjectURL(await flux(u));i=await ouvre(l);URL.revokeObjectURL(l)}else{i=await ouvre(u);compte(u,1e9)}let s=i;if(i.width>max){s=document.createElement('canvas');s.width=s.height=max;s.getContext('2d').drawImage(i,0,0,max,max)}const t=new T.Texture(s);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=8;t.needsUpdate=true;return t};
const octets=async u=>{const d=JSON.parse(await (await flux(u)).text()),t=atob(d.b64),q=new Uint8Array(t.length);for(let i=0;i<t.length;i++)q[i]=t.charCodeAt(i);return q.buffer};
// Quatre lots : personnages, armes et nature ; villes et véhicules ; décors ; planeurs
export async function load(touch,maxTex){const M=Math.min(maxTex,touch?2048:4096),q=M<4096?'2k':'',LOTS=[['modeles.json','formes3d.json',''],['ville.json','ville3d.json','_v'],['deco.json','deco3d.json','_d'],['planeurs.json','planeurs3d.json','_p']];
  {const g=URL.createObjectURL(new Blob([Uint8Array.from(atob('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'),c=>c.charCodeAt(0))],{type:'image/gif'}));parBlob=await ouvre(g).then(()=>true,()=>false);URL.revokeObjectURL(g)}
  total=LOTS.reduce((s,[,f,x])=>s+POIDS[f]+['alb','nrm','orm'].reduce((a,n)=>a+POIDS[n+x+q+'.webp'],0),0);
  await Promise.all(LOTS.map(async([j,f,x],n)=>{try{const [ix,bin,a,nn,o]=await Promise.all([fetch(j).then(r=>r.json()),octets(f),img('alb'+x+q+'.webp',1,M),img('nrm'+x+q+'.webp',0,M),img('orm'+x+q+'.webp',0,M)]);const U=SETS[n];U.mA.value=a;U.mN.value=nn;U.mO.value=o;for(const k in ix)if(!(idx[k]?.n>n))idx[k]={...ix[k],bin,n}}catch(e){console.warn('Modèles détaillés indisponibles, formes simples utilisées',e)}}))}
// Géométrie brute partagée ; low : version allégée
function raw(n,low){const k=n+(low?'b':'h');if(cache[k])return cache[k];const [s,v,t,ox,oy,oz,sx,sy,sz]=idx[n][low?'b':'h'],bin=idx[n].bin,q=new Uint16Array(bin,s,v*3),uv=new Uint16Array(bin,s+v*6,v*2),ix=new Uint16Array(bin,s+v*10,t),nn=new Int8Array(bin,s+v*10+t*2,v*3),zl=new Uint8Array(bin,s+v*13+t*2,v*2),P=new Float32Array(v*3),N=new Float32Array(v*3),A=new Float32Array(v*3),Z=new Uint8Array(v);
  for(let i=0;i<v;i++){P[i*3]=ox+q[i*3]/65535*sx;P[i*3+1]=oy+q[i*3+1]/65535*sy;P[i*3+2]=oz+q[i*3+2]/65535*sz;for(let c=0;c<3;c++)N[i*3+c]=nn[i*3+c]/127;A[i*3]=uv[i*2]/65535;A[i*3+1]=uv[i*2+1]/65535;A[i*3+2]=1+zl[i*2+1]/255;Z[i]=zl[i*2]}
  return cache[k]={P,N,A,Z,I:ix}}
// Lot d'un modèle, et code de mouvement de chaque point (planeurs)
export const lot=n=>idx[n]?.n??-1,zones=(n,low)=>Float32Array.from(raw(n,low).Z);
export const M=(n,cols=[],...x)=>[{model:n},cols,...x];
// Ajoute un modèle aux tableaux de fuse. cols : couleur de chaque zone ; mx : Matrix4 ; flip : miroir gauche/droite
const v=new T.Vector3(),k=new T.Color(),n3=new T.Matrix3();
// Sépare un modèle en tête et corps : morceaux d'un seul tenant classés selon leur hauteur
function split(g){if(g.K)return g.K;const n=g.Z.length,W=new Map(),p=[...Array(n).keys()],f=i=>{while(p[i]!==i)i=p[i]=p[p[i]];return i};for(let i=0;i<n;i++){const k=(g.P[i*3]*2e3|0)+','+(g.P[i*3+1]*2e3|0)+','+(g.P[i*3+2]*2e3|0),q=W.get(k);q===undefined?W.set(k,i):p[f(i)]=f(q)}for(let i=0;i<g.I.length;i+=3){p[f(g.I[i])]=f(g.I[i+1]);p[f(g.I[i+2])]=f(g.I[i+1])}const Q=new Map();for(let i=0;i<n;i++){const r=f(i),q=Q.get(r)||Q.set(r,[9,-9,0,0]).get(r),y=g.P[i*3+1];q[0]=Math.min(q[0],y);q[1]=Math.max(q[1],y);q[2]+=y;q[3]++}const K=new Uint8Array(n);for(let i=0;i<n;i++){const q=Q.get(f(i));K[i]=q[2]/q[3]>1.46&&q[1]>1.55?1:0}return g.K=K}
// Moitié avant d'un mur à deux faces : l'autre côté est habillé par les intérieurs
function moitie(g){if(g.dm)return g.dm;const mp=new Int32Array(g.Z.length).fill(-1),L=[],I=[];for(let i=0;i<g.I.length/2;i++){const v=g.I[i];if(mp[v]<0){mp[v]=L.length;L.push(v)}I.push(mp[v])}const tk=(A,c)=>L.flatMap(v=>[...A.slice(v*c,v*c+c)]);return g.dm={P:tk(g.P,3),N:tk(g.N,3),A:tk(g.A,3),Z:tk(g.Z,1),I}}
export function push(o,name,cols,mx,low,part){let g=raw(name,low);if(part=='demi'){g=moitie(g);part=null}const b=o.P.length/3;if(part){const K=split(g),w=part=='tete'?1:0,key='s'+w;if(!g[key]){const mp=new Int32Array(K.length).fill(-1),L=[],I=[];for(let i=0;i<g.I.length;i++){const v=g.I[i];if(K[v]!==w)continue;if(mp[v]<0){mp[v]=L.length;L.push(v)}I.push(mp[v])}const tk=(A,c)=>L.flatMap(v=>[...A.slice(v*c,v*c+c)]);g[key]={P:tk(g.P,3),N:tk(g.N,3),A:tk(g.A,3),Z:tk(g.Z,1),I}}g=g[key]}n3.getNormalMatrix(mx);const C=[0,1,2,3,4,5,6,7].map(z=>{k.set(z&&cols[z]!=null?cols[z]:0xffffff);return[k.r,k.g,k.b]});
  for(let i=0;i<g.Z.length;i++){v.fromArray(g.P,i*3).applyMatrix4(mx);o.P.push(v.x,v.y,v.z);v.fromArray(g.N,i*3).applyMatrix3(n3).normalize();o.N.push(v.x,v.y,v.z);const c=C[g.Z[i]];o.C.push(c[0],c[1],c[2]);o.W.push(0);o.A.push(g.A[i*3],g.A[i*3+1],g.A[i*3+2])}
  const f=mx.determinant()<0;for(let i=0;i<g.I.length;i+=3)f?o.I.push(b+g.I[i],b+g.I[i+2],b+g.I[i+1]):o.I.push(b+g.I[i],b+g.I[i+1],b+g.I[i+2])}
// Mouvement des planeurs selon la zone : 1 toile, 2 aile battante, 3 traîne, 4 tourbillon, 5 hélice, 6 ombrelle, 7 aurore
const VOL=`attribute float mv;varying float vM;uniform float uVo;
vec3 voler(vec3 p){float t=uVo;
 if(mv<.5)return p;
 if(mv<1.5){float w=smoothstep(.45,1.6,length(p.xz));p.y+=w*(sin(t*7.+p.x*2.6+p.z*1.9)*.03+sin(t*13.-p.z*4.3+p.x)*.012);}
 else if(mv<2.5){float k=max(abs(p.x)-.15,0.);p.y+=k*(.15*sin(t*3.4)-.02)+k*k*.08*sin(t*3.4-.9);p.x*=1.-.02*k*abs(sin(t*3.4));}
 else if(mv<3.5){float w=max(max(p.z-1.9,2.45-p.y),p.y>4.9?p.z*1.6:0.);w=clamp(w,0.,2.);p.x+=w*.14*sin(t*3.-p.z*1.8+p.y*2.2);p.y+=w*.06*sin(t*3.6-p.z*2.1);p.z+=w*.07*sin(t*2.4+p.x*3.);}
 else if(mv<4.5){float a=t*3.2,c=cos(a),s=sin(a);p.z+=.09;p.xz=vec2(c*p.x+s*p.z,c*p.z-s*p.x);p.z-=.09;p.x+=sin(t*2.1+p.y*2.)*.06*(p.y-2.4);}
 else if(mv<5.5){float a=t*21.,c=cos(a),s=sin(a);p.y-=2.86;p.xy=vec2(c*p.x-s*p.y,s*p.x+c*p.y);p.y+=2.86;}
 else if(mv<6.5){float q=sin(t*2.6);p.xz*=1.+.055*q*smoothstep(3.7,2.5,p.y);p.y-=.03*q*smoothstep(2.6,3.7,p.y);}
 else{float w=smoothstep(.3,1.3,abs(p.x))+max(p.z,0.)*.45;p.y+=w*(.07*sin(t*1.7+p.x*2.2)+.03*sin(t*3.1+p.z*3.));p.z+=w*.05*sin(t*1.3+p.x*1.6);}
 return p;}\n`;
// Greffe la lecture de l'atlas sur une matière existante : seules les géométries marquées (atl.z ≥ 1) l'utilisent
export function patch(m,{set=0,nuit=null,vent=null,jour=null,vol=null}={}){const U=SETS[set],old=m.onBeforeCompile,key=m.customProgramCacheKey;m.onBeforeCompile=(s,r)=>{old?.call(m,s,r);Object.assign(s.uniforms,U);if(nuit||jour)s.uniforms.uNu=nuit||jour;if(vent)s.uniforms.uVe=vent;if(vol)s.uniforms.uVo=vol;
  s.vertexShader='attribute vec3 atl;varying vec3 vA;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvA=atl;'+(vent?'\n#ifdef USE_INSTANCING\n{vec3 ip=instanceMatrix[3].xyz;float k=max(position.y-2.4,0.),p=uVe*1.3+ip.x*.13+ip.z*.17;transformed.xz+=k*k*.016*vec2(sin(p)+.4*sin(p*2.3),cos(p*.8));transformed.y+=k*.018*sin(uVe*3.1+position.x*2.3+position.z*1.7+ip.x);}\n#endif':''));if(vent)s.vertexShader='uniform float uVe;varying vec3 vG;\n'+s.vertexShader.replace('vA=atl;','vA=atl;vG=position;');
  if(vol)s.vertexShader=VOL+s.vertexShader.replace('vA=atl;','vA=atl;vM=mv;transformed=voler(transformed);');
  let f=(vol?'varying float vM;':'')+(nuit||jour?'uniform float uNu;':'')+'uniform sampler2D mA,mN,mO;varying vec3 vA;\n'+s.fragmentShader;
  f=f.replace('#include <color_fragment>',`vec3 tint=vec3(1.),aO=vec3(1.,.8,0.);bool onA=vA.z>.5;vec2 aU=onA?vA.xy:vec2(0.);vec2 ux=dFdx(aU),uy=dFdy(aU);vec3 aN=vec3(.5,.5,0.);\n#include <color_fragment>`);
  // après les détails d'origine : remplace la couleur
  f=f.replace('#include <roughnessmap_fragment>',`if(onA){vec3 a=textureGrad(mA,aU,ux,uy).rgb;aN=textureGrad(mN,aU,ux,uy).rgb;aO=textureGrad(mO,aU,ux,uy).rgb;vec3 vc=vColor.rgb;
   #ifdef USE_INSTANCING_COLOR
   diffuseColor.rgb=a*vc;
   #else
   diffuseColor.rgb=mix(a,a*vc*1.32,clamp(aN.z*1.18,0.,1.));
   #endif
   diffuseColor.rgb*=mix(1.,aO.r,.55);}\n#include <roughnessmap_fragment>\nif(onA)roughnessFactor=clamp(aO.g,.05,1.);`)
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nif(onA)metalnessFactor=aO.b;')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(onA){totalEmissiveRadiance+=(vA.z-1.)*'+(jour?'(vA.z<1.75?diffuseColor.rgb*mix(1.9,.12,clamp(uNu,0.,1.)):diffuseColor.rgb*2.2)':nuit?'mix(diffuseColor.rgb*.35,vec3(1.25,.78,.3),clamp(uNu,0.,1.))':'diffuseColor.rgb*1.5')+';vec3 e0=dFdx(-vViewPosition),e1=dFdy(-vViewPosition),n0=normalize(vNormal);\n#ifdef DOUBLE_SIDED\nn0*=gl_FrontFacing?1.:-1.;\n#endif\nvec3 p1=cross(e1,n0),p0=cross(n0,e0),tt=p1*ux.x+p0*uy.x,bb=p1*ux.y+p0*uy.y;float dt=max(dot(tt,tt),dot(bb,bb));float sc=dt==0.?0.:inversesqrt(dt);vec2 xy=(aN.xy*2.-1.)*1.15;vec3 tn=vec3(xy,sqrt(max(.05,1.-dot(xy,xy))));normal=normalize(tt*sc*tn.x+bb*sc*tn.y+n0*tn.z);}');
  // Toile et ailes : la lumière traverse, le dessous n'est jamais noir
  if(vol)f=f.replace('#include <lights_physical_fragment>','if(vM>.5&&vM<7.5){vec3 wn=inverseTransformDirection(normalize(vNormal)*(gl_FrontFacing?1.:-1.),viewMatrix);totalEmissiveRadiance+=diffuseColor.rgb*(.34*max(0.,-wn.y)+(vM>5.5?.16:0.));}\n#include <lights_physical_fragment>');
  // Décors naturels : grain fin, fissures et mousse sur la pierre, calculés pour rester nets de près
  if(vent)f=f.replace('void main() {',`varying vec3 vG;float gh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}float gn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(gh(i),gh(i+vec3(1,0,0)),f.x),mix(gh(i+vec3(0,1,0)),gh(i+vec3(1,1,0)),f.x),f.y),mix(mix(gh(i+vec3(0,0,1)),gh(i+vec3(1,0,1)),f.x),mix(gh(i+vec3(0,1,1)),gh(i+vec3(1,1,1)),f.x),f.y),f.z);}\nvoid main() {`)
   .replace('#include <roughnessmap_fragment>\nif(onA)',`{float dp=length(vViewPosition),np=1.-smoothstep(14.,42.,dp);if(onA&&np>0.){vec3 dc=diffuseColor.rgb;float mx=max(dc.r,max(dc.g,dc.b)),mn=min(dc.r,min(dc.g,dc.b)),pi=1.-smoothstep(.28,.5,(mx-mn)/max(mx,.01));float g1=gn(vG*9.),g2=gn(vG*27.);diffuseColor.rgb*=1.+((g1-.5)*.22+(g2-.5)*.2)*np;if(pi>0.){float st=gn(vec3(vG.x*1.3,vG.y*7.5+gn(vG*1.6)*2.4,vG.z*1.3));diffuseColor.rgb*=mix(1.,.72+.5*smoothstep(.3,.62,st),pi*np);diffuseColor.rgb*=1.+(gn(vG*55.)-.5)*.3*pi*np;float mo=smoothstep(.62,.8,gn(vG*2.2+7.)*.75+g1*.25+(vG.y-.9)*.16)*pi*np;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.2,.055)*(.6+g2*.9),mo*.7);}}}\n#include <roughnessmap_fragment>\nif(onA)`);
  s.fragmentShader=f};m.customProgramCacheKey=()=>(key?key.call(m):'')+'|atlas'+set+!!nuit+!!vent+!!jour+!!vol;return m}
// Reflets : petit ciel synthétique pour les métaux et le verre
export function sky(ren){const s=new T.Scene();s.add(new T.Mesh(new T.SphereGeometry(10,32,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float y=p.y;vec3 c=y>0.?mix(vec3(1.,.86,.66),vec3(.32,.58,.82),smoothstep(0.,.6,y)):mix(vec3(.62,.56,.38),vec3(.2,.2,.13),smoothstep(0.,.7,-y));c+=vec3(9.,7.,4.6)*smoothstep(.965,.99,dot(p,normalize(vec3(.6,.7,.35))));c+=vec3(1.2)*smoothstep(.9,.97,dot(p,normalize(vec3(-.7,.55,-.5))));gl_FragColor=vec4(c,1.);}'})));const g=new T.PMREMGenerator(ren),t=g.fromScene(s,.02).texture;g.dispose();return t}

// Lumière de dessin animé : ombres franches mais douces, contour éclairé et couleurs plus vives, pour toutes les matières
{const K=T.ShaderChunk,a='float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',b=K.lights_physical_pars_fragment,rx=/float dotNL\s*=\s*saturate\(\s*dot\(\s*geometryNormal,\s*directLight\.direction\s*\)\s*\);/;K.lights_physical_pars_fragment=b.replace(rx,m=>m+'dotNL=mix(dotNL,smoothstep(.02,.5,dotNL)*.94,.6);');K.opaque_fragment='{float yl=dot(outgoingLight,vec3(.3,.59,.11));outgoingLight=clamp(mix(vec3(yl),outgoingLight,1.17),0.,9.);if(!(yl<1e4))outgoingLight=diffuseColor.rgb*.6;}\n'+K.opaque_fragment}
