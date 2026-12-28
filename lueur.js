// Lueur des coffres : la lumière filtre entre les valves tant que le bénitier est fermé, puis s'échappe et s'éteint à l'ouverture.
// Un seul maillage instancié pour tous les coffres proches : deux nappes de rayons collées à la fente, une flaque au sol, un halo derrière la coquille et des poussières qui montent.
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
    vertexShader:`attribute vec2 dec;attribute vec3 gen;attribute vec4 lieu;attribute vec3 etat;uniform float t;varying vec3 vG;varying vec2 vC;varying vec3 vE;
void main(){vec3 p=position;float o=etat.y;vG=gen;vC=dec;vE=etat;
if(gen.x<1.5)p+=normalize(vec3(p.x,.35,p.z))*o*gen.z*.7;
else if(gen.x>3.5){float l=fract(t*.21+gen.y+etat.z);vG.z=l;p.y+=l*.95+o*.4;p.xz*=1.+l*.22;p.x+=sin(t*1.3+gen.y*40.)*.07*l;p.z+=cos(t*1.1+gen.y*31.)*.07*l;}
float c=cos(lieu.w),s=sin(lieu.w);p.xz=vec2(c*p.x+s*p.z,c*p.z-s*p.x);
vec4 v=viewMatrix*vec4(p+lieu.xyz,1.);if(gen.x>2.5)v.xy+=dec*(1.+o*.5);gl_Position=projectionMatrix*v;}`,
    fragmentShader:`uniform float t;varying vec3 vG;varying vec2 vC;varying vec3 vE;
void main(){float k=vG.x,v=vG.z,u=vG.y,a=0.,q=t+vE.z*37.;vec3 F=vec3(.04,.70,1.),J=vec3(.92,1.,.90),C;
float pouls=.86+.14*sin(q*1.7);
if(k<1.5){float r=sin(u*19.+q*.55)*sin(u*31.-q*.38)+.55*sin(u*57.+q*.9);r=smoothstep(-.7,1.35,r);float f=1.-v;a=(pow(f,1.7)*(.26+.74*r)+pow(f,9.)*.8)*(1.-pow(abs(u),7.))*(k<.5?.85:.62);C=mix(F,J,pow(f,6.));}
else if(k<2.5){float f=1.-v;a=f*f*f*.55;C=F;}
else if(k<3.5){float d=length(vC)/1.7;a=pow(max(0.,1.-d),2.)*.62;C=mix(F,J,.12);}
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
