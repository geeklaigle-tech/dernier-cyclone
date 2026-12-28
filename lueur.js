// Lueur des coffres : la lumière filtre entre les valves tant que le bénitier est fermé, puis s'échappe et s'éteint à l'ouverture.
// Un seul maillage instancié pour tous les coffres proches : deux nappes de lumière douce collées à la fente (ni rayons, ni trait blanc ; elles s'effacent là où elles se présentent par la tranche), une flaque au sol, un halo derrière la coquille et des poussières qui montent.
import * as T from './three.module.min.js';
let m,geo,inf,U,N=0,temps=0;
// Bord de la coquille vu de dessus, dans le repère du coffre (mêmes courbes que modeles/objets.py) : u de -1 à 1, charnière en +z
const bord=u=>{const l=.70*(1-.1*u*u)+.085*(.5+.5*Math.cos(5*Math.PI*u)),a=u*1.45;return[Math.sin(a)*l*1.02,.5-Math.cos(a)*l*1.3,Math.cos(5*Math.PI*u)*.052]};
export function init(scene,clock,touch,max=24){N=max;const P=[],D=[],K=[],I=[],pt=(x,y,z,dx,dy,k,u,v)=>{P.push(x,y,z);D.push(dx,dy);K.push(k,u,v);return P.length/3-1};
  const n=touch?40:76,nv=touch?2:4,cz=.1;
  // nappes : [longueur vers l'extérieur, montée]
  for(const [ex,mo,k] of [[.95,.16,0],[.42,.92,1]]){const b=P.length/3;for(let i=0;i<=n;i++){const u=-.97+1.94*i/n,[x,z,w]=bord(u),l=Math.hypot(x,z-cz);for(let j=0;j<=nv;j++){const v=j/nv,r=v*ex;pt(x*.93+x/l*r,.365+w+mo*v,cz+(z-cz)*.93+(z-cz)/l*r,0,0,k,u,v)}}
    for(let i=0;i<n;i++)for(let j=0;j<nv;j++){const a=b+i*(nv+1)+j;I.push(a,a+1,a+nv+1,a+1,a+nv+2,a+nv+1)}}
  {const c=pt(0,.05,-.1,0,0,2,0,0),q=28;for(let i=0;i<=q;i++){const a=i/q*6.2832;pt(Math.cos(a)*1.55,.05,-.1+Math.sin(a)*1.55,0,0,2,i/q,1)}for(let i=0;i<q;i++)I.push(c,c+2+i,c+1+i)}
  const carre=(x,y,z,s,k,u)=>{const a=pt(x,y,z,-s,-s,k,u,0);pt(x,y,z,s,-s,k,u,0);pt(x,y,z,s,s,k,u,0);pt(x,y,z,-s,s,k,u,0);I.push(a,a+1,a+2,a,a+2,a+3)};
  carre(0,.45,0,1.7,3,0);for(let i=0;i<(touch?7:13);i++){const u=-.9+1.8*((i*.618)%1),[x,z]=bord(u);carre(x*.95,.38,z*.95,.034,4,(i*.37)%1)}
  geo=new T.InstancedBufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('dec',new T.Float32BufferAttribute(D,2));geo.setAttribute('gen',new T.Float32BufferAttribute(K,3));geo.setIndex(I);
  inf=new T.InstancedBufferAttribute(new Float32Array(N*4),4);inf.setUsage(T.DynamicDrawUsage);const et=new T.InstancedBufferAttribute(new Float32Array(N*3),3);et.setUsage(T.DynamicDrawUsage);geo.setAttribute('lieu',inf);geo.setAttribute('etat',et);geo.et=et;geo.instanceCount=0;U={t:clock};
  m=new T.Mesh(geo,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
    // lieu : position et angle du coffre ; etat : force, ouverture (0 fermé, 1 éteint), phase
    vertexShader:`attribute vec2 dec;attribute vec3 gen;attribute vec4 lieu;attribute vec3 etat;uniform float t;varying vec3 vG;varying vec2 vC;varying vec3 vE;varying float vF;
void main(){vec3 p=position;float o=etat.y;vG=gen;vC=dec;vE=etat;
if(gen.x<1.5)p+=normalize(vec3(p.x,.35,p.z))*o*gen.z*.7;
else if(gen.x>3.5){float l=fract(t*.21+gen.y+etat.z);vG.z=l;p.y+=l*.95+o*.4;p.xz*=1.+l*.22;p.x+=sin(t*1.3+gen.y*40.)*.07*l;p.z+=cos(t*1.1+gen.y*31.)*.07*l;}
float c=cos(lieu.w),s=sin(lieu.w);vF=1.;if(gen.x<1.5){vec2 e=normalize(p.xz-vec2(0.,.1))*mix(.16,.92,gen.x);vec3 N=normalize(vec3(c*e.x+s*e.y,-mix(.95,.42,gen.x),c*e.y-s*e.x));vec3 P=vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x)+lieu.xyz;vF=dot(N,normalize(cameraPosition-P));}
p.xz=vec2(c*p.x+s*p.z,c*p.z-s*p.x);
vec4 v=viewMatrix*vec4(p+lieu.xyz,1.);if(gen.x>2.5)v.xy+=dec*(1.+o*.5);gl_Position=projectionMatrix*v;}`,
    fragmentShader:`uniform float t;varying vec3 vG;varying vec2 vC;varying vec3 vE;varying float vF;
void main(){float k=vG.x,v=vG.z,u=vG.y,a=0.,q=t+vE.z*37.;vec3 F=vec3(.04,.70,1.),J=vec3(.30,.90,1.),C;
float pouls=.86+.14*sin(q*1.7);
if(k<1.5){float r=.8+.2*sin(u*4.+q*.5)*sin(u*2.6-q*.35),f=max(0.,1.-v);a=(pow(f,2.)*.5*r+pow(f,5.)*.22)*smoothstep(1.,.55,abs(u))*(k<.5?.9*smoothstep(.04,.5,abs(vF)):.75*smoothstep(.0,.55,abs(vF)));C=mix(F,J,f*f);}
else if(k<2.5){float f=1.-v;a=f*f*f*.55;C=F;}
else if(k<3.5){float d=length(vC)/1.7;a=pow(max(0.,1.-d),2.)*.66*smoothstep(-.6,.15,vC.y);C=mix(F,J,.12);}
else{float d=length(vC)/.034;a=(exp(-d*d*6.)+.35*max(0.,1.-d))*sin(v*3.14)*.95;C=mix(F,vec3(1.,.93,.62),step(.5,fract(u*7.)));}
a*=pouls*vE.x*(1.-vE.y)*(1.+vE.y*1.5);if(a<.004)discard;
gl_FragColor=vec4(C*1.5,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
gl_FragColor=vec4(gl_FragColor.rgb*a,a*(k<1.5?.62:k<2.5?.12:k<3.5?.3:.5));}`}));
  m.frustumCulled=false;m.renderOrder=6;m.visible=false;scene.add(m);return m}
// À chaque image : retient les coffres fermés les plus utiles, et laisse filer la lumière de ceux qu'on vient d'ouvrir. po : portée en mètres
export function maj(chests,cam,dt,po){let n=0;temps+=dt;const p2=po*po,X=inf.array,E=geo.et.array;
  for(const c of chests){if(c.mun||c.jelly)continue;if(c.open){if(c.lu>=1)continue;c.lu=Math.min(1,(c.lu||0)+dt*2.1)}const dx=c.pos.x-cam.x,dz=c.pos.z-cam.z,d=dx*dx+dz*dz+(c.pos.y-cam.y)**2;if(d>p2||n>=N||c.g.visible===false)continue;
    if(!c.open&&c.t&&d<900)c.t.rotation.x=.034+.016*Math.sin(temps*1.7+c.n); // la coquille respire, à peine entrouverte
    const i=n*4,j=n*3;X[i]=c.pos.x;X[i+1]=c.pos.y;X[i+2]=c.pos.z;X[i+3]=c.g.rotation.y;E[j]=Math.min(1,(po-Math.sqrt(d))/(po*.25));E[j+1]=c.lu||0;E[j+2]=(c.n*.618)%1;n++}
  geo.instanceCount=n;m.visible=n>0;if(n){inf.needsUpdate=geo.et.needsUpdate=true}return n}

// ---------- Lueur des objets au sol : la rareté de l'arme se lit de loin ----------
// Colonne, halo, cercle au sol et étincelles, d'autant plus forts que l'arme est rare ; un halo neutre et discret pour le reste (soins, munitions, matériaux).
const TEINTE=[0xc9d6e2,0xff4a0c,0x1ff0cc,0xffb300].map(c=>new T.Color(c)),NEUTRE=new T.Color(0xfff0cc),HAUT=[1.1,1.6,2.15,2.8],FORT=[.62,.85,1,1.25];
let mo,go,No=0,A1,A2,A3;
export function initObjets(scene,clock,touch){No=touch?32:64;const P=[],D=[],K=[],I=[],pt=(x,y,z,dx,dy,k,u,v)=>{P.push(x,y,z);D.push(dx,dy);K.push(k,u,v);return P.length/3-1};
  for(let i=0;i<=5;i++){pt(0,0,0,-1,i/5,0,0,i/5);pt(0,0,0,1,i/5,0,1,i/5)}for(let i=0;i<5;i++){const a=i*2;I.push(a,a+1,a+3,a,a+3,a+2)}
  const carre=(k,u)=>{const a=pt(0,0,0,-1,-1,k,u,0);pt(0,0,0,1,-1,k,u,0);pt(0,0,0,1,1,k,u,0);pt(0,0,0,-1,1,k,u,0);I.push(a,a+1,a+2,a,a+2,a+3)};
  carre(1,0);carre(2,0);for(let i=0;i<(touch?6:12);i++)carre(3,i/(touch?6:12));
  go=new T.InstancedBufferGeometry();go.setAttribute('position',new T.Float32BufferAttribute(P,3));go.setAttribute('dec',new T.Float32BufferAttribute(D,2));go.setAttribute('gen',new T.Float32BufferAttribute(K,3));go.setIndex(I);
  const at=(n,k)=>{const a=new T.InstancedBufferAttribute(new Float32Array(No*k),k);a.setUsage(T.DynamicDrawUsage);go.setAttribute(n,a);return a};A1=at('lieu',4);A2=at('teinte',3);A3=at('etat',4);go.instanceCount=0;
  mo=new T.Mesh(go,new T.ShaderMaterial({uniforms:{t:clock},transparent:true,depthWrite:false,side:T.DoubleSide,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
    // lieu : position au sol, hauteur de l'objet ; etat : force, hauteur de la colonne (0 : aucune), rang de 0 à 1, phase
    vertexShader:`attribute vec2 dec;attribute vec3 gen;attribute vec4 lieu;attribute vec3 teinte;attribute vec4 etat;uniform float t;varying vec3 vG;varying vec2 vC;varying vec3 vT;varying vec4 vE;
void main(){vG=gen;vC=dec;vT=teinte;vE=etat;vec3 p=lieu.xyz;vec4 v;float g=1.+max(0.,distance(cameraPosition,p)-7.)*.045;
if(gen.x<.5){float r=(.34+.16*etat.z)*g;vec3 d=normalize(vec3(cameraPosition.x-p.x,.0001,cameraPosition.z-p.z));p+=vec3(d.z,0.,-d.x)*dec.x*r*(etat.y>0.?1.:0.);p.y+=dec.y*etat.y;v=viewMatrix*vec4(p,1.);}
else if(gen.x<1.5){p.y+=lieu.w;v=viewMatrix*vec4(p,1.);v.xy+=dec*(etat.y>0.?(.78+.3*etat.z)*g:.5);v.z-=.25;}
else if(gen.x<2.5){float a=t*.5+etat.w*6.;p.xz+=mat2(cos(a),sin(a),-sin(a),cos(a))*dec*(etat.y>0.?.95:.55);p.y+=.09;v=viewMatrix*vec4(p,1.);}
else{float l=fract(t*(.22+.12*fract(gen.y*7.3))+gen.y*5.7+etat.w),a=gen.y*39.+t*.6,on=step(gen.y+.01,etat.z);vG.z=l;p.xz+=vec2(cos(a),sin(a))*(.2+.32*fract(gen.y*17.7));p.y+=.1+l*etat.y*.85;v=viewMatrix*vec4(p,1.);v.xy+=dec*.045*g*on;}
gl_Position=projectionMatrix*v;}`,
    fragmentShader:`uniform float t;varying vec3 vG;varying vec2 vC;varying vec3 vT;varying vec4 vE;
void main(){float k=vG.x,a=0.,b=0.,q=t+vE.w*31.,co=.5;vec3 C=vT;
if(k<.5){float x=vC.x,y=vG.z,f=max(0.,1.-y);float r=.72+.28*sin(x*9.+q*1.1)*sin(y*7.-q*2.3+x*4.);a=(exp(-x*x*4.5)*.62*r+exp(-x*x*42.)*.55)*pow(f,1.25)*(1.-pow(abs(x),4.));b=exp(-x*x*42.)*f*.55;}
else if(k<1.5){float d=length(vC);a=pow(max(0.,1.-d),1.7)*.85;b=.12;}
else if(k<2.5){float d=length(vC),g=atan(vC.y,vC.x);a=smoothstep(.10,.0,abs(d-.58))*.95*(vE.z>.6?.55+.45*smoothstep(-.2,.3,sin(g*6.)):1.)+pow(max(0.,1.-d),1.5)*.6;b=.15;co=.42;}
else{float d=length(vC);a=(exp(-d*d*7.)+.4*max(0.,1.-d))*sin(vG.z*3.14);b=.65*exp(-d*d*9.);}
a*=vE.x*(.9+.1*sin(q*2.1));if(a<.004)discard;
gl_FragColor=vec4(mix(C,vec3(1.),b)*1.6,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
a=min(a,1.);gl_FragColor=vec4(gl_FragColor.rgb*a,a*co);}`}));
  mo.frustumCulled=false;mo.renderOrder=6;mo.visible=false;scene.add(mo);return mo}
// Les armes d'abord : s'il n'y a plus de place, ce sont les petits objets qui perdent leur halo
export function majObjets(items,cam,po){let n=0;const p2=po*po,X=A1.array,Y=A2.array,Z=A3.array;
  for(let tour=0;tour<2;tour++)for(const o of items){const arme=o.kind=='gun';if(arme==!!tour||n>=No)continue;const d=o.pos.distanceToSquared(cam);if(d>(arme?p2:p2*.2))continue;const r=o.v.r|0,c=arme?TEINTE[r]:NEUTRE,i=n*4,j=n*3,l=arme?po:po*.447;
    X[i]=o.pos.x;X[i+1]=o.pos.y;X[i+2]=o.pos.z;X[i+3]=arme?.68:.5;Y[j]=c.r;Y[j+1]=c.g;Y[j+2]=c.b;Z[i]=Math.min(1,o.age*1.8)*Math.min(1,(l-Math.sqrt(d))/(l*.25))*(arme?FORT[r]:.42);Z[i+1]=arme?HAUT[r]:0;Z[i+2]=arme?r/3:0;Z[i+3]=((o.pos.x*7.31+o.pos.z*3.77)%1+1)%1;n++}
  go.instanceCount=n;mo.visible=n>0;if(n)A1.needsUpdate=A2.needsUpdate=A3.needsUpdate=true;return n}
