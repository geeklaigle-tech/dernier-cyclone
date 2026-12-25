// Vie de l'île : plantes semées autour du joueur, oiseaux, poissons, bernard-l'ermite, papillons, lucioles, fumées et voiles au large.
import * as T from './three.module.min.js';
import {clock,night} from './villes.js';
const P2=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,rr=(a,b)=>a+Math.random()*(b-a),M4=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(0,0,0,'YXZ'),A=new T.Vector3(),S=new T.Vector3(),C=new T.Color(),ZERO=new T.Matrix4().makeScale(0,0,0);
const hs=(x,y,s=0)=>{const v=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return v-Math.floor(v)};
const poser=(m,i,x,y,z,ry=0,s=1,rx=0,rz=0)=>m.setMatrixAt(i,M4.compose(A.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),S.set(s,s,s)));
let X,volee,poissons,ermites,papillons,lucioles,fumee,voiles,sol=[],bandes=[],pos=[],erm=[],pap=[];
export function init(x){X=x;const {scene,geo,mat,touch}=X;
  // battement d'ailes calculé par la carte graphique : amplitude lue dans la couleur d'instance
  const aile=(m,f)=>{const o=m.onBeforeCompile;m.onBeforeCompile=(q,r)=>{o?.call(m,q,r);q.uniforms.uTn=clock;q.vertexShader='uniform float uTn;attribute float bat;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+f)};const k=m.customProgramCacheKey;m.customProgramCacheKey=()=>k.call(m)+f.length;return m};
  const mk=(g,m,n,o=1)=>{const i=new T.InstancedMesh(g,m,n);i.frustumCulled=false;i.castShadow=!!o&&!touch;for(let k=0;k<n;k++)i.setMatrixAt(k,ZERO);g.setAttribute('bat',new T.InstancedBufferAttribute(new Float32Array(n).fill(1),1));scene.add(i);return i};
  const bt='{float k=max(abs(transformed.x)-.07,0.),t=uTn*(bat>1.5?17.:7.)+instanceMatrix[3].x*.4;transformed.y+=bat>.5?k*sin(t)*.6+k*k*.45*sin(t-.8):-k*.35;if(bat<.5)transformed.x*=.3;}';
  if(geo('mouette')){volee=mk(geo('mouette'),aile(mat(),bt),44);const T0=X.TOWNS;for(let i=0;i<4;i++){const t=T0[i*2%T0.length];bandes.push({x:t.x,z:t.z,r:rr(26,44),h:rr(24,34),v:rr(.13,.2)*(i%2?1:-1),a:rr(0,6)})}for(let i=0;i<14;i++)sol.push({e:0,x:0,z:0,y:-50})}
  if(geo('poisson'))poissons=mk(geo('poisson'),mat(),10,0),pos=[...Array(10)].map(()=>({t:rr(-6,0)}));
  if(geo('ermite'))ermites=mk(geo('ermite'),mat(),10),erm=[...Array(10)].map(()=>({x:1e4,z:0,a:0,c:0,s:0}));
  {const g=new T.BufferGeometry(),P=[],K=[],N=[];for(const s of [-1,1])for(const [a,b,c,k] of [[[0,0,-.02],[s*.13,0,-.1],[s*.11,0,.02],1],[[0,0,.01],[s*.11,0,.02],[s*.07,0,.1],.7]])for(const v of [a,b,c]){P.push(...v);K.push(k,k,k);N.push(0,1,0)}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));
   papillons=mk(g,aile(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'{float w=sin(uTn*19.+instanceMatrix[3].x*5.)*1.05+.25;transformed.y+=abs(transformed.x)*sin(w);transformed.x*=cos(w);}'),touch?10:22,0);pap=[...Array(papillons.count)].map((_,i)=>({x:1e4,z:0,p:rr(0,6),c:[0xff9a3c,0xffe066,0x8fd3ff,0xff8fc0,0xfff6e8][i%5]}))}
  // lucioles : points qui clignotent la nuit
  {const n=touch?40:90,g=new T.BufferGeometry(),P=[],F=[];for(let i=0;i<n;i++){P.push(rr(-20,20),rr(.4,2.6),rr(-20,20));F.push(rr(0,1))}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('ph',new T.Float32BufferAttribute(F,1));
   lucioles=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:clock,n:night,c:{value:new T.Vector3()},h:{value:600}},vertexShader:'attribute float ph;uniform float t,h;uniform vec3 c;varying float a;void main(){vec3 p=position;p.x+=sin(t*.5+ph*40.)*1.4;p.z+=cos(t*.43+ph*31.)*1.4;p.y+=sin(t*.8+ph*20.)*.4;p.xz=mod(p.xz-c.xz+20.,40.)-20.+c.xz;p.y+=c.y;a=smoothstep(.35,1.,sin(t*(1.2+ph)+ph*60.))*(1.-smoothstep(14.,20.,distance(p.xz,c.xz)));vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(h*.16/-v.z,1.5,26.);}',fragmentShader:'uniform float n;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.,k=exp(-d*d*5.)+smoothstep(.25,.0,d);gl_FragColor=vec4(vec3(1.,.92,.38)*k*1.3,k*a*n);}'}));lucioles.frustumCulled=false;scene.add(lucioles)}
  // fumée des cheminées : flocons ronds, position calculée d'après l'heure
  fumee=new T.InstancedMesh(new T.IcosahedronGeometry(.5,2),new T.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.42,depthWrite:false}),100);fumee.material.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=pow(abs(dot(normalize(vNormal),normalize(vViewPosition))),2.2);\n#include <opaque_fragment>')};fumee.frustumCulled=false;fumee.count=0;scene.add(fumee);
  if(X.barque){voiles=new T.InstancedMesh(X.barque,X.mbarque,7);voiles.frustumCulled=false;scene.add(voiles)}
}
// ---------- Plantes : cases de 3 m tirées au sort de façon fixe, retenues tant qu'on reste dans le coin ----------
const memo=new Map(),G=3;let aw=0,ax=1e4,az=1e4,chx=[];
function plantes(i,j){const k=i*4096+j;let o=memo.get(k);if(o!==undefined)return o;o=null;const e=hs(i,j,1),x=(i+hs(i,j,2))*G,z=(j+hs(i,j,3))*G,h=X.H(x,z);
  if(h>.12&&!X.occupe(x,z)){const s=hyp(X.H(x+1,z)-X.H(x-1,z),X.H(x,z+1)-X.H(x,z-1))/2,kd=X.sol(h,s,x,z),d=hs(Math.floor(i/5),Math.floor(j/5),4);let n=null,t=.75+hs(i,j,5)*.6,c=null;
   if(kd==1&&h<3.2){if(e<.2)n=['coquillage','etoile','coquillage','boisflotte','galets'][hs(i,j,6)*5|0]}
   else if(kd==1){if(e<.045)n='galets';else if(e<.07)n='buisson',t*=.7,c=0xf2e2a0}
   else if(kd==2){if(e<.2)n=e<.13?'galets':'fougere'}
   else if(kd==0){const r=X.region(x,z);if(h<2.1&&e<.4)n='roseaux';else if(d>.6&&e<.55)n='fleurs'+(hs(Math.floor(i/5),Math.floor(j/5),7)*3|0);else if(d<.25&&e<.34)n=e<.24?'fougere':'champis';else if(e<.16)n=e<.06?'buisson':e<.11?'fougere':'fleurs'+(hs(i,j,8)*3|0);if(r==2&&n&&!n.startsWith('fle')&&n!='champis')c=0xffc070}
   if(n)o={n,x,y:h-.03,z,co:c==null?null:new T.Color(c),mx:new T.Matrix4().compose(new T.Vector3(x,h-.03,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),hs(i,j,9)*6),new T.Vector3(t,t,t))}}
  if(memo.size>9000)memo.clear();memo.set(k,o);return o}
export function semer(p){if(hyp(p.x-ax,p.z-az)<5)return;ax=p.x;az=p.z;const R=X.touch?30:48,n=Math.ceil(R/G),a=Math.round(ax/G),b=Math.round(az/G),L={};for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){if(i*i+j*j>n*n)continue;const o=plantes(a+i,b+j);if(o)(L[o.n]??=[]).push(o)}X.planter(L)}
export function oublier(){memo.clear();ax=1e4}
// ---------- Animaux ----------
const plage=(p,r0,r1,f)=>{for(let q=0;q<8;q++){const a=rr(0,P2),d=rr(r0,r1),x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d,h=X.H(x,z);if(f(h,x,z))return[x,h,z]}return null};
export function vivre(p,dt){const t=clock.value,nuit=night.value,all=X.acteurs();semer(p);
  if(volee){let n=0;const B=volee.geometry.attributes.bat;for(const b of bandes){b.a+=b.v*dt;for(let i=0;i<6;i++){const a=b.a-i*.13*Math.sign(b.v),r=b.r+Math.sin(i*2.1+t*.3)*3,x=b.x+Math.cos(a)*r,z=b.z+Math.sin(a)*r;B.array[n]=Math.sin(t*.5+i*1.7+b.r)>.1?1:.51;poser(volee,n++,x,b.h+Math.sin(t*.6+i)*1.4+i*.3,z,Math.atan2(Math.sin(a)*b.v,-Math.cos(a)*b.v),1.35,.03,-.35*Math.sign(b.v))}}
   // mouettes posées sur la plage : elles s'envolent quand on approche
   for(const m of sol){if(m.e==0){m.w=(m.w||rr(0,3))-dt;if(m.w<0){m.w=2;const q=plage(p,16,48,(h,x,z)=>h>.25&&h<2.6&&!X.occupe(x,z));if(q){[m.x,m.y,m.z]=q;m.a=rr(0,P2);m.e=1}}B.array[n]=0;volee.setMatrixAt(n++,ZERO);continue}
    if(m.e==1){let f=null;for(const a of all)if(a.alive&&hyp(a.pos.x-m.x,a.pos.z-m.z)<9&&Math.abs(a.pos.y-m.y)<8)f=a;if(f||m.peur){m.e=2;m.peur=0;m.vy=4.5;const d=f?Math.atan2(m.x-f.pos.x,m.z-f.pos.z):rr(0,P2);m.a=d+Math.PI+rr(-.5,.5);m.v=5;if(f&&f===all[0]&&Math.random()<.35)X.cri?.();for(const o of sol)if(o.e==1&&hyp(o.x-m.x,o.z-m.z)<6)o.peur=1}else if(hyp(p.x-m.x,p.z-m.z)>70)m.e=0;B.array[n]=0;poser(volee,n++,m.x,m.y+.13,m.z,m.a+Math.sin(t*.7+m.x)*.5,1.05,Math.max(0,Math.sin(t*1.3+m.z*3)-.8)*3)}
    else{m.v=Math.min(9,m.v+dt*4);m.vy=Math.max(1.6,m.vy-dt*1.4);m.x-=Math.sin(m.a)*m.v*dt;m.z-=Math.cos(m.a)*m.v*dt;m.y+=m.vy*dt;m.a+=.25*dt;B.array[n]=2;poser(volee,n++,m.x,m.y,m.z,m.a,1.05,.25);if(m.y>32||hyp(p.x-m.x,p.z-m.z)>90)m.e=0}}
   B.needsUpdate=volee.instanceMatrix.needsUpdate=true}
  if(poissons){pos.forEach((o,i)=>{o.t+=dt;if(o.t>1.25||o.t>0&&o.x===undefined){const q=plage(p,14,62,h=>h<-1.4);o.t=rr(-7,-.4);if(o.x!==undefined&&o.go)X.gerbe(o.x+o.dx*1.25,o.z+o.dz*1.25);o.go=0;if(q){o.x=q[0];o.z=q[2];const a=rr(0,P2);o.dx=Math.sin(a)*2.2;o.dz=Math.cos(a)*2.2;o.a=a+Math.PI;o.s=rr(1,2)}else o.x=undefined}
    if(o.t<0||o.x===undefined)return poissons.setMatrixAt(i,ZERO);if(!o.go){o.go=1;X.gerbe(o.x,o.z)}const v=6.1-9.8*o.t;poser(poissons,i,o.x+o.dx*o.t,-.35+6.1*o.t-4.9*o.t*o.t,o.z+o.dz*o.t,o.a+Math.sin(t*26)*.12,o.s,Math.atan2(v,2.2)*.8)});poissons.instanceMatrix.needsUpdate=true}
  if(ermites){erm.forEach((o,i)=>{if(hyp(p.x-o.x,p.z-o.z)>60){o.w=(o.w||0)-dt;if(o.w>0)return ermites.setMatrixAt(i,ZERO);o.w=1.5;const q=plage(p,12,44,(h,x,z)=>h>.2&&h<3.4&&X.sol(h,0,x,z)==1&&!X.occupe(x,z));if(!q)return ermites.setMatrixAt(i,ZERO);o.x=q[0];o.z=q[2];o.a=rr(0,P2);o.g=rr(.8,1.5)}
    let peur=0;for(const a of all)if(a.alive&&hyp(a.pos.x-o.x,a.pos.z-o.z)<3.6)peur=1;o.c=cl(o.c+(peur?6:-.7)*dt,0,1);const mv=o.c<.05&&Math.sin(t*.4+i*2)>-.2?1:0;if(mv){o.a+=Math.sin(t*.5+i*3)*dt*.8;const x=o.x-Math.sin(o.a+1.3)*.45*dt,z=o.z-Math.cos(o.a+1.3)*.45*dt,h=X.H(x,z);if(h>.15&&h<3.6){o.x=x;o.z=z}else o.a+=2}
    poser(ermites,i,o.x,X.H(o.x,o.z)-.11*o.c*o.g+(mv?Math.abs(Math.sin(t*9+i))*.018:0),o.z,o.a,o.g,0,mv*Math.sin(t*9+i)*.07)});ermites.instanceMatrix.needsUpdate=true}
  papillons.visible=nuit<.6;if(papillons.visible){pap.forEach((o,i)=>{if(hyp(p.x-o.x,p.z-o.z)>34){const q=plage(p,5,30,(h,x,z)=>h>1.8&&h<20&&X.sol(h,0,x,z)==0);if(!q)return papillons.setMatrixAt(i,ZERO);o.x=q[0];o.z=q[2];papillons.setColorAt(i,C.set(o.c));papillons.instanceColor.needsUpdate=true}
    const a=Math.sin(t*.7+o.p*3)*2+t*.25+o.p;o.x-=Math.sin(a)*1.1*dt;o.z-=Math.cos(a)*1.1*dt;poser(papillons,i,o.x,X.H(o.x,o.z)+.9+Math.sin(t*1.9+o.p)*.35+Math.sin(t*5.3+o.p*2)*.1,o.z,a,1.25,.2)});papillons.instanceMatrix.needsUpdate=true}
  lucioles.visible=nuit>.25;if(lucioles.visible){lucioles.material.uniforms.c.value.set(p.x,Math.max(.2,X.H(p.x,p.z)),p.z);lucioles.material.uniforms.h.value=innerHeight}
  // fumée : les dix foyers les plus proches
  aw-=dt;if(aw<0){aw=1.5;chx=X.fumees.map(f=>[hyp(f.x-p.x,f.z-p.z),f]).filter(f=>f[0]<110).sort((a,b)=>a[0]-b[0]).slice(0,X.touch?5:10)}
  let n=0;for(const [,f] of chx)for(let i=0;i<10;i++){const k=((t*.13+i/10+hs(f.x,f.z)*3)%1),s=(.55+k*2.1)*Math.min(1,k*8)*Math.min(1,(1-k)*2.6);poser(fumee,n++,f.x+k*k*2.6+Math.sin(k*9+f.x)*.18,f.y+k*4.6,f.z+k*1.1+Math.cos(k*7+f.z)*.18,k*3,s)}fumee.count=n;fumee.instanceMatrix.needsUpdate=true;fumee.material.color.setScalar(1-nuit*.55);
  if(voiles){for(let i=0;i<7;i++){const r=300+i*17,a=i*.9+t*.0035*(i%2?1:-1),x=Math.cos(a)*r,z=Math.sin(a)*r;poser(voiles,i,x,-.2+Math.sin(t*.8+i)*.25,z,-a+(i%2?Math.PI:0),3.2+i%3*.6,Math.sin(t*.7+i*2)*.04,Math.sin(t*.9+i)*.06)}voiles.instanceMatrix.needsUpdate=true}}
export const debug={sol,erm,pap,pos,get chx(){return chx}};
