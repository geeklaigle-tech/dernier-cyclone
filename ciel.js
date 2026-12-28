// Ciel, mer, herbe et mur de cendres : nuages en volume, reflets, vagues, vent. Tout est calculé par la carte graphique.
import * as T from './three.module.min.js';import {deux} from './fluide.js';
const N=256,hs=(x,y,s)=>{const v=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return v-Math.floor(v)},lerp=(a,b,t)=>a+(b-a)*t,md=(a,n)=>(a%n+n)%n;
const pn=(x,y,p,s)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,f=u*u*(3-2*u),g=v*v*(3-2*v),w=(i,j)=>hs(md(i,p),md(j,p),s);return lerp(lerp(w(a,b),w(a+1,b),f),lerp(w(a,b+1),w(a+1,b+1),f),g)};
const fbm=(x,y,p,s,n=4)=>{let v=0,a=.5,t=0;for(let i=0;i<n;i++){v+=a*pn(x*p,y*p,p,s+i);t+=a;a*=.5;p*=2}return v/t},bou=(x,y,p,s)=>{let v=0,a=.5,t=0;for(let i=0;i<4;i++){v+=a*Math.abs(pn(x*p,y*p,p,s+i)*2-1);t+=a;a*=.52;p*=2}return 1-v/t};
const alv=(x,y,p)=>{let a=9,b=9;const X=Math.floor(x*p),Y=Math.floor(y*p);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const u=md(X+i,p),v=md(Y+j,p),d=Math.hypot(X+i+.1+.8*hs(u,v,3)-x*p,Y+j+.1+.8*hs(u,v,4)-y*p);if(d<a){b=a;a=d}else if(d<b)b=d}return b-a};
const tex=f=>{const d=new Uint8Array(N*N*4);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=f(i/N,j/N,i,j);for(let c=0;c<4;c++)d[(j*N+i)*4+c]=Math.max(0,Math.min(255,q[c]*255))}const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t};
// Bruit : R moutonneux, G nuageux, B réseau de mailles (écume, lumière au fond de l'eau), A large et doux
export const BRU={value:tex((x,y)=>[fbm(x,y,4,2)*.55+bou(x,y,5,11)*.45,fbm(x,y,8,5),1-Math.min(1,alv(x+.02*Math.sin(6.283*(y*3)),y+.02*Math.sin(6.283*(x*2)),9)*1.5),fbm(x,y,3,21,2)])};
// Rides de l'eau : normale en R et G, hauteur en B
const ho=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i/N,y=j/N;ho[j*N+i]=bou(x,y,5,31)*.65+fbm(x,y,12,37,3)*.35}
export const RID={value:tex((x,y,i,j)=>{const h=(a,b)=>ho[md(j+b,N)*N+md(i+a,N)];return[.5+(h(-1,0)-h(1,0))*2.6,.5+(h(0,-1)-h(0,1))*2.6,h(0,0),1]})};
export const U={h:{value:new T.Color()},top:{value:new T.Color()},sd:{value:new T.Vector3(0,1,0)},sc:{value:new T.Color()},n:{value:0},t:{value:0},cv:{value:.5},tN:BRU};
const DEC='uniform vec3 h,top,sd,sc;uniform float t,n,cv;uniform sampler2D tN;\n';
// Voûte : dégradé, voile de lumière autour du soleil ; nuage plat pour les reflets, en volume pour le vrai ciel
export const CIEL=`${DEC}
 vec3 voute(vec3 p){float y=max(p.y,0.),m=max(dot(p,sd),0.);vec3 c=mix(h,top,1.-exp(-y*3.6));c=mix(c,top*vec3(.6,.68,.86),smoothstep(.28,1.,y)*.75);float ras=exp(-y*7.);c+=sc*(.2*pow(m,5.)*ras+.05*pow(m,24.))*mix(1.,.3,smoothstep(.6,1.05,n));return c;}
 vec2 gA=vec2(0.),gB=vec2(0.);float cou(vec2 q,float k){float v=textureGrad(tN,q*.115,gA*.115,gB*.115).r*.6+textureGrad(tN,q*.37+.31,gA*.37,gB*.37).r*.28+textureGrad(tN,q*1.27+t*.0016,gA*1.27,gB*1.27).g*.12;return smoothstep(0.,.075,v-cv-k*k*.17-.05*(1.-smoothstep(0.,.14,k)));}
 vec2 pla(vec3 p,float k){return p.xz/(p.y+.13)*(1.+k*.2*min(1.,.18+p.y*1.7))+t*vec2(.0052,.0034);}
 vec3 nua(float lu,float m){float nk=smoothstep(.6,1.05,n);vec3 bas=mix(h*.74,top*.8,.45)+.05,haut=mix(h,vec3(1.),.45)*.55+sc*mix(.52,.12,nk);return mix(bas,haut,lu)+sc*pow(m,7.)*.55*lu*mix(1.,.25,nk);}
 vec3 cielR(vec3 p){p.y=abs(p.y);vec3 c=voute(p);float m=max(dot(p,sd),0.);vec2 q=pla(p,.3);gA=dFdx(q);gB=dFdy(q);if(p.y>.015){float d=cou(q,.28)*smoothstep(.02,.16,p.y);c=mix(c,nua(clamp(.85-.6*cou(q+sd.xz*.14,.5),0.,1.),m),d*.9);}return c;}\n`;
const FCIEL=`varying vec3 p0;uniform sampler2D tC;${CIEL}
 float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
 void main(){vec3 p=normalize(p0),c=voute(p);float m=max(dot(p,sd),0.),nu=0.,nk=smoothstep(.6,1.05,n);
  if(nk>0.&&p.y>0.){vec3 g=p*130.,ce=floor(g);float e=hh(ce.xy+ce.z*17.3);if(e>.988){vec3 o=fract(g)-.5;c+=vec3(.85,.92,1.)*nk*smoothstep(.34,0.,length(o))*(1.1+.9*sin(t*2.+e*900.))*smoothstep(.02,.3,p.y)*(e>.997?2.4:1.);}
   float vl=texture2D(tN,p.xz*.35+p.y*.2).g*texture2D(tN,p.zx*.9).r;c+=vec3(.1,.13,.24)*vl*nk*smoothstep(.45,0.,abs(p.x*.7+p.z*.5-.15));}
  float hz=smoothstep(.01,.1,p.y);if(hz>0.){float ci=texture2D(tN,p.xz/(p.y+.35)*vec2(.09,.31)+t*.0011).g*texture2D(tN,p.xz/(p.y+.35)*vec2(.31,.66)).r;c=mix(c,nua(.9,m),smoothstep(.22,.5,ci)*.34*hz);
   vec4 N_=texture2D(tC,p.xz/(1.+p.y)*.495+.5);nu=N_.a*hz;c=c*(1.-nu)+N_.rgb*hz;float lo=1.-exp(-max(p.y,0.)*11.);c=mix(mix(h,c,.35),c,mix(1.,lo,nu));}
  float di=smoothstep(mix(.99905,.9984,nk),mix(.9993,.99855,nk),m);c+=sc*(pow(m,220.)*.9+pow(m,30.)*.12)*(1.-nu*.75)*mix(1.,.3,nk);
  vec3 lune=vec3(1.5,1.6,1.75)*(.72+.5*texture2D(tN,p.xy*5.).r-.1);c=mix(c,mix(sc*9.,lune,nk),di*(1.-nu*.9));
  gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`;
// Carte des nuages : la voûte vue du sol, à plat, recalculée par bandes (coût infime par image, quelle que soit la définition)
const FNUA=pas=>`varying vec2 u;${CIEL}
 float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
 void main(){vec2 s=(u-.5)/.495;float r2=dot(s,s);if(r2>1.06){gl_FragColor=vec4(0.);return;}vec3 p=vec3(2.*s.x,max(1.-r2,0.),2.*s.y)/(1.+r2);p=normalize(p);float m=max(dot(p,sd),0.),tr=1.;vec3 ac=vec3(0.);
  {vec2 q=pla(p,.4);gA=dFdx(q);gB=dFdy(q);vec2 pas_=(pla(p,1.)-pla(p,0.))*${(.75/pas).toFixed(4)};if(dot(pas_,pas_)>dot(gB,gB))gB=pas_;}
  float jit=hh(gl_FragCoord.xy*.013);
  for(int i=0;i<${pas};i++){float k=(float(i)+.2+jit*.6)/${pas}.;vec2 q=pla(p,k);float d=cou(q,k);if(d>.003){float o=cou(q+sd.xz*.05,min(k+.12,1.))*.55+cou(q+sd.xz*.15,min(k+.3,1.))*.6;float lu=clamp(k*.75+.62-o*.62,0.,1.);float a=1.-exp(-d*${(26/pas).toFixed(2)});ac+=tr*a*nua(lu,m*(1.-.6*o));tr*=1.-a;if(tr<.03)break;}}
  gl_FragColor=vec4(ac,1.-tr);}`;
let CN=null;const tC={value:null},cle=()=>[U.h.value.r,U.h.value.g,U.h.value.b,U.sc.value.r*.4,U.sc.value.b*.4,U.n.value,U.cv.value*4];
export function nuages(ren,leger,tout=0){if(!CN){const S=leger?1024:1536,N_=leger?40:64,o={type:T.HalfFloatType,depthBuffer:false,generateMipmaps:false},q=f=>{const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{...U,tG:{value:null}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:f}));m.frustumCulled=false;const s=new T.Scene();s.add(m);return s};
  CN={S,N:N_,i:0,A:new T.WebGLRenderTarget(S,S,o),B:new T.WebGLRenderTarget(320,320,o),c:new T.Camera(),q:q(FNUA(leger?7:11)),k:q('varying vec2 u;uniform sampler2D tG;void main(){gl_FragColor=texture2D(tG,u);}'),v:null};CN.k.children[0].material.uniforms.tG.value=CN.B.texture;tC.value=CN.A.texture}
 const {A,B,S,N}=CN,v=cle(),rt=ren.getRenderTarget(),ac=ren.autoClear;ren.autoClear=false;let d=0;if(CN.v)v.forEach((x,i)=>d+=Math.abs(x-CN.v[i]));
 // Changement brusque (nouvelle partie, autre heure) : ébauche immédiate de toute la voûte, affinée dans la seconde
 if(!CN.v||d>.22){ren.setRenderTarget(B);ren.render(CN.q,CN.c);A.scissorTest=false;ren.setRenderTarget(A);ren.render(CN.k,CN.c);CN.v=v;CN.i=0}else if(CN.i==0)CN.v=v;
 for(let k=0;k<(tout?N:1);k++){const y=Math.floor(S*CN.i/N);A.scissorTest=true;A.scissor.set(0,y,S,Math.floor(S*(CN.i+1)/N)-y);ren.setRenderTarget(A);ren.render(CN.q,CN.c);CN.i=(CN.i+1)%N}
 ren.setRenderTarget(rt);ren.autoClear=ac}
const VCIEL='varying vec3 p0;void main(){p0=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
export const dome=leger=>{const m=new T.Mesh(new T.SphereGeometry(800,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{...U,tC},vertexShader:VCIEL,fragmentShader:FCIEL}));m.renderOrder=.5;return m};
// Reflets des matières : le vrai ciel du moment, recalculé de temps en temps dans la même image
let RT=null,sEnv=null,blit=null,GP=null;
export function reflets(ren){if(!sEnv){sEnv=new T.Scene();sEnv.add(new T.Mesh(new T.SphereGeometry(10,32,16),new T.ShaderMaterial({side:T.BackSide,uniforms:U,vertexShader:VCIEL,
  fragmentShader:`varying vec3 p0;${CIEL}void main(){vec3 p=normalize(p0),c=p.y>0.?cielR(p):mix(h*vec3(.5,.46,.36),vec3(.16,.17,.11),smoothstep(0.,.6,-p.y));float m=dot(p,sd);c+=sc*mix(6.,2.,smoothstep(.6,1.05,n))*smoothstep(.965,.99,m);c+=(h*.5+.2)*smoothstep(.9,.97,dot(p,normalize(vec3(-.7,.55,-.5))));gl_FragColor=vec4(max(c,.02),1.);}`})))
  // Même matière que le fond interne du calcul des reflets, réduite à un point : son programme reste prêt au lieu d'être recompilé à chaque passage
  const f=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial({side:T.BackSide,depthWrite:false,depthTest:false}));f.scale.setScalar(1e-6);f.position.y=-9;f.frustumCulled=false;sEnv.add(f)}
 const cible=ren.getRenderTarget(),g=GP??=new T.PMREMGenerator(ren),r=g.fromScene(sEnv,.015);if(!RT){RT=r;return RT.texture}
 if(!blit){const q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{a:{value:null}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D a;void main(){gl_FragColor=texture2D(a,u);}',depthTest:false,depthWrite:false}));q.frustumCulled=false;blit=new T.Scene();blit.add(q)}
 blit.children[0].material.uniforms.a.value=r.texture;ren.setRenderTarget(RT);ren.render(blit,new T.Camera());ren.setRenderTarget(cible);r.dispose();return RT.texture}

// Reflet dans l'image précédente : on suit le rayon jusqu'à ce qu'il passe derrière quelque chose. rgb couleur, a force
export const REFLET=`float rY=-1e3;uniform sampler2D rT;uniform mat4 rV;uniform vec4 rO;
 vec4 reflet(vec3 w,vec3 r,float pas,float ru){if(rO.x<.5)return vec4(0.);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=pas*(.6+.8*j),tp=0.;
  for(int i=0;i<20;i++){vec4 c=rV*vec4(w+r*s,1.);if(c.w<.15)break;vec2 u=c.xy/c.w*.5+.5;if(u.x<.0||u.x>1.||u.y<0.||u.y>1.)break;float d=texture2D(rT,u).a,z=c.w-d;
   if(z>.0&&z<.35+(s-tp)*1.6&&w.y+r.y*s>rY){float a=tp,b=s;for(int k=0;k<4;k++){float h_=(a+b)*.5;c=rV*vec4(w+r*h_,1.);u=c.xy/c.w*.5+.5;if(c.w>texture2D(rT,u).a)b=h_;else a=h_;}
    vec2 e=smoothstep(vec2(0.),vec2(.1,.08),u)*smoothstep(vec2(0.),vec2(.1,.05),1.-u);vec2 px=(1.6+ru*min(s,6.)*9.)/vec2(textureSize(rT,0));vec3 co=texture2D(rT,u).rgb*.36;co+=(texture2D(rT,u+px).rgb+texture2D(rT,u-px).rgb+texture2D(rT,u+vec2(px.x,-px.y)).rgb+texture2D(rT,u-vec2(px.x,-px.y)).rgb)*.16;return vec4(min(co,vec3(6.)),e.x*e.y*(d>600.?0.:1.));}
   tp=s;s=s*1.32+pas;if(s>170.)break;}return vec4(0.);}\n`;

// ---------- Mer ----------
export function mer({hTex,HALF,STEP,GN,ff,R}){const AN=matchMedia('(pointer:coarse)').matches?72:128,RA=matchMedia('(pointer:coarse)').matches?46:84,P=[],I=[];for(let i=0;i<=RA;i++){const r=i?.6*Math.pow(1450,i/RA)-.0:0;for(let j=0;j<AN;j++){const a=j/AN*6.28319;P.push(Math.cos(a)*r,0,Math.sin(a)*r);if(i<RA){const k=i*AN+j,l=i*AN+(j+1)%AN;I.push(k,l,k+AN,l,l+AN,k+AN)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);
 const FOND=`uniform sampler2D hm;float fond(vec2 p){vec2 q=clamp((p+${HALF}.)/${STEP.toFixed(1)},0.,${GN-1}.001),i=floor(q),f=q-i;ivec2 a=ivec2(i),m=ivec2(${GN-1});return mix(mix(texelFetch(hm,min(a,m),0).r,texelFetch(hm,min(a+ivec2(1,0),m),0).r,f.x),mix(texelFetch(hm,min(a+ivec2(0,1),m),0).r,texelFetch(hm,min(a+ivec2(1,1),m),0).r,f.x),f.y);}
 float prof(vec2 p){return mix(-fond(p),7.,smoothstep(${HALF-22}.,${HALF-1}.,max(abs(p.x),abs(p.y))));}
 vec3 onde(vec2 p,vec2 d,float l,float a,float v){float k=6.2832/l,f=dot(p,d)*k-T*v*k;return vec3(d*cos(f)*a*k,sin(f)*a);}
 vec3 vagues(vec2 p){return onde(p,vec2(.8,.6),17.,.075,2.6)+onde(p,vec2(-.35,.94),11.,.05,2.1)+onde(p,vec2(.98,-.2),6.7,.028,1.7)+onde(p,vec2(-.7,-.71),4.1,.015,1.4);}\n`;
 const m=new T.ShaderMaterial({transparent:true,uniforms:{...U,...R,T:{value:0},hm:{value:hTex},ff,tR2:RID,ce:{value:new T.Vector3()}},
  vertexShader:`uniform float T;varying vec3 w;varying float vh;${FOND}void main(){w=(modelMatrix*vec4(position,1.)).xyz;float L=distance(w.xz,cameraPosition.xz),d=prof(w.xz);vec3 o=vagues(w.xz)*smoothstep(.1,2.4,d)*(1.-smoothstep(60.,190.,L));w.y+=o.z;vh=o.z;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`varying vec3 w;varying float vh;uniform float T,ff;uniform sampler2D tR2;${CIEL}${FOND}${REFLET}
  void main(){vec2 p=w.xz;vec3 I=w-cameraPosition;float L=length(I),d=prof(p);I/=L;float pres=1.-smoothstep(40.,260.,L);
   vec2 a=texture2D(tR2,p*.055+T*vec2(.011,.007)).rg-.5,b=texture2D(tR2,p*.17-T*vec2(.017,-.012)).rg-.5,c_=texture2D(tR2,p*.013+T*vec2(-.003,.004)).rg-.5,e=texture2D(tR2,p*.61+T*vec2(.03,.041)).rg-.5;
   vec2 s=vagues(p).xy*(1.-smoothstep(40.,170.,L))*smoothstep(0.,1.5,d)*.9+a*.42+b*.3*pres+c_*.34+e*.16*(1.-smoothstep(8.,40.,L));s*=mix(.45,1.,smoothstep(0.,1.6,d));
   vec3 N=normalize(vec3(-s.x,1.,-s.y));float nv=max(dot(N,-I),.0);
   // Eau : claire au bord, profonde au large, traversée par la lumière dans les crêtes
   vec3 li=mix(vec3(1.),sc,.35)*mix(1.,.34,smoothstep(.5,1.1,n));vec3 c=mix(vec3(.24,.80,.72),vec3(.03,.46,.58),smoothstep(0.,2.4,d));c=mix(c,vec3(.012,.17,.33),smoothstep(1.8,7.,d));c*=li;
   float cr=clamp(vh*4.+.45+dot(s,sd.xz)*.8,0.,1.);c+=vec3(.05,.42,.38)*li*cr*(.12+.5*pow(max(dot(I,sd),0.),3.))*smoothstep(.6,3.,d);
   // Reflets : décor de l'image précédente, ciel ailleurs
   vec3 r=reflect(I,normalize(mix(N,vec3(0.,1.,0.),smoothstep(30.,300.,L)*.55)));r.y=abs(r.y)+.012;r=normalize(r);vec3 re=cielR(r);rY=.3;vec3 rs=reflect(I,normalize(vec3(N.x*.4,1.,N.z*.4)));rs.y=abs(rs.y)+.004;vec4 q=reflet(w,normalize(rs),.14+L*.004,0.);re=mix(re,q.rgb,q.a);
   float F=.022+.978*pow(max(0.,1.-nv),5.);F=min(F,.86);c=mix(c,re,F);
   vec3 H=normalize(sd-I);float nh=max(dot(N,H),0.),ec=mix(520.,150.,smoothstep(20.,240.,L));float sp=pow(nh,ec)*(ec+8.)*.018;sp*=.45+1.1*smoothstep(.45,.62,texture2D(tR2,p*.9+T*.07).b);c+=sc*min(sp,14.)*mix(1.,.3,smoothstep(.6,1.05,n))*(1.-q.a);
   // Écume : dentelle au bord, lignes qui montent sur la plage, moutons au large
   float m1=texture2D(tN,p*.16+vec2(T*.012,-T*.009)+a*.05).b,m2=texture2D(tN,p*.43-vec2(T*.016,T*.01)+b*.06).b,nb=texture2D(tN,p*.021+T*.003).r,de=m1*.6+m2*.4;
   float ri=.2+.17*sin(T*.85+p.x*.07+p.y*.055)+nb*.25,f=smoothstep(ri+.16,ri-.08,d+(.55-de)*.5);float v=fract(d*.5+T*.11+nb*.7);
   f*=mix(.22,1.,smoothstep(.36,.66,de+.22*smoothstep(ri*.6,ri+.1,d)));
   f=max(f,smoothstep(.78,.97,v)*smoothstep(1.,.975,v)*smoothstep(3.,.8,d)*smoothstep(.42,.74,de)*.95);f=max(f,smoothstep(.60,.86,de+cr*.22-.12)*smoothstep(.5,.66,nb)*.55*smoothstep(1.6,4.5,d)*pres);
   c=mix(c,(vec3(.62)+sc*.36)*mix(1.,.34,smoothstep(.5,1.1,n)),f);
   float g=smoothstep(110.,ff,L);vec3 ho=voute(normalize(vec3(I.x,.012,I.z)));gl_FragColor=vec4(mix(c,ho,g),max(max(max(mix(.34,.95,smoothstep(0.,2.,d)),F),f),g));\n#include <colorspace_fragment>\n}`});
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=1;return o}

// ---------- Herbe : placée par la carte graphique autour du joueur, aucune attente en marchant ----------
export function herbe({HALF,STEP,GN,hTex,cTex,c,r,cote,brins,large,haut,sal,mat0}){const P=[],B=[],I=[];for(let i=0;i<brins;i++){const a=i*2.4+.4,q=(.1+.9*Math.sqrt((i+.5)/brins))*r*2/cote*.62,x=Math.cos(a)*q,z=Math.sin(a)*q,b=a*1.7,l=large*(.75+.5*hs(i,1,3)),dx=Math.cos(b)*l,dz=Math.sin(b)*l,k=P.length/3,h=haut*(.62+.6*hs(i,2,5));
  for(const [e,y] of [[1,0],[-1,0],[.9,.34],[-.9,.34],[.58,.7],[-.58,.7],[0,1]]){P.push(x+dx*e,y*h,z+dz*e);B.push(y,Math.sin(b),Math.cos(b)*-1)}I.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4,k+4,k+3,k+5,k+4,k+5,k+6)}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(P.map((_,i)=>i%3==1?1:0),3));g.setAttribute('br',new T.Float32BufferAttribute(B,3));g.setIndex(I);const C=[];for(let i=0;i<cote;i++)for(let j=0;j<cote;j++)if(Math.hypot(i+.5-cote/2,j+.5-cote/2)<cote/2+.8)C.push(i-(cote>>1),j-(cote>>1));
 const u={gC:c,gT:U.t,gR:{value:r},gS:{value:r*2/cote},hm:{value:hTex},cm:{value:cTex},gE:sal,tN:BRU,sdW:U.sd,scW:U.sc,uNn:U.n};
 const m=new T.MeshLambertMaterial({side:T.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader=`attribute vec2 ce;attribute vec3 br;uniform vec3 gC;uniform float gT,gR,gS;uniform sampler2D hm,cm,tN;uniform vec4 gE;varying vec3 vCo;varying float vY;varying vec3 vW;
  float ha(vec2 p){return fract(sin(dot(mod(p,511.),vec2(127.1,311.7)))*43758.5);}
  float sol(vec2 p){vec2 q=clamp((p+${HALF}.)/${STEP.toFixed(1)},0.,${GN-1}.001),i=floor(q),f=q-i;ivec2 a=ivec2(i);float A=texelFetch(hm,a,0).r,B=texelFetch(hm,a+ivec2(1,0),0).r,C=texelFetch(hm,a+ivec2(0,1),0).r,D=texelFetch(hm,a+1,0).r;return f.x+f.y<1.?A+(B-A)*f.x+(C-A)*f.y:D+(C-D)*(1.-f.x)+(B-D)*(1.-f.y);}\n`+s.vertexShader.replace('#include <begin_vertex>',`
   vec2 cel=floor(gC.xz/gS)+ce;float e1=ha(cel),e2=ha(cel+31.7);vec2 pc=(cel+vec2(.5)+(vec2(e1,e2)-.5)*1.1)*gS;float an=e1*6.283,ca=cos(an),sa=sin(an);vec2 lo=mat2(ca,sa,-sa,ca)*position.xz;
   vec4 co=texture2D(cm,(pc+${HALF}.)/${(HALF*2).toFixed(1)}*${((GN-1)/GN).toFixed(6)}+${(.5/GN).toFixed(6)});float di=distance(pc,gC.xz),k=smoothstep(.45,.75,co.a+e2*.12)*(1.-smoothstep(gR*.72,gR*.98,di));vec2 dq=pc-gE.xy;float su=dot(dq,gE.zw),sv=abs(dq.x*gE.w-dq.y*gE.z);if(su>-1.5&&su<9.&&sv<2.8)k*=.3;
   float to=texture2D(tN,pc*.031).r;k*=.55+.9*to;float yy=position.y*k*(.8+e2*.5);lo*=min(k*1.4,1.);vec2 pw=pc+lo;float y0=sol(pw);if(y0<1.3)yy=0.;
   float ra=texture2D(tN,pw*.012-vec2(gT*.021,gT*.013)).r,vt=smoothstep(.38,.72,ra);vec2 dv=vec2(.8,.55)*(vt*.62+.05)+vec2(sin(gT*2.6+pw.x*1.7+e1*6.),cos(gT*2.1+pw.y*1.5))*(.05+vt*.09);
   vec2 fu=pw-gC.xz;float pr=smoothstep(.85,.15,length(fu));dv+=normalize(fu+1e-4)*pr*1.3;float b2=br.x*br.x;pw+=dv*b2*yy;yy*=1.-b2*min(dot(dv,dv)*.5,.55)-pr*.4*br.x;
   vec3 transformed=vec3(pw.x,y0+yy-.02,pw.y);vY=br.x;vW=transformed;vCo=co.rgb*co.rgb*(mix(vec3(.62),vec3(1.36,1.42,1.02),br.x*(.55+.45*br.x))*(.86+e1*.28)+vec3(.32,.34,.16)*vt*br.x);
   `);
  s.fragmentShader='uniform vec3 sdW,scW;uniform float uNn;varying vec3 vCo;varying float vY;varying vec3 vW;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=vCo;').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
   .replace('#include <emissivemap_fragment>','{float cj=max(dot(normalize(vW-cameraPosition),sdW),0.);totalEmissiveRadiance+=vCo*scW*vY*vY*(.1+.9*pow(cj,4.))*mix(1.,.2,smoothstep(.5,1.1,uNn));}')};
 // Parts de tarte : celles qui sont derrière la caméra ne sont pas dessinées
 const NS=cote<60?6:10,S=[...Array(NS)].map(()=>[]),gs=r*2/cote;for(let i=0;i<C.length;i+=2)S[Math.min(NS-1,Math.floor((Math.atan2(C[i+1]+.5,C[i]+.5)/6.28319+.5)*NS))].push(C[i],C[i+1]);
 return S.map(L=>{const q=new T.InstancedBufferGeometry();for(const k of ['position','normal','br'])q.setAttribute(k,g.attributes[k]);q.setIndex(g.index);q.setAttribute('ce',new T.InstancedBufferAttribute(new Float32Array(L),2));q.instanceCount=L.length/2;let x=0,z=0,R=0;for(let i=0;i<L.length;i+=2){x+=L[i];z+=L[i+1]}x/=L.length/2;z/=L.length/2;for(let i=0;i<L.length;i+=2)R=Math.max(R,Math.hypot(L[i]-x,L[i+1]-z));q.boundingSphere=new T.Sphere(new T.Vector3(),(R+1)*gs+r*.1+1);
  const o=new T.Mesh(q,m);o.receiveShadow=true;o.matrixAutoUpdate=false;o.suit=p=>q.boundingSphere.center.set(p.x+x*gs,p.y,p.z+z*gs);return o})}

// ---------- Mur de cendres ----------
export function mur(uT){const uR={value:300};const m=new T.Mesh(new T.CylinderGeometry(1,1,1,96,1,true),new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{...U,T:uT,R:uR},
 vertexShader:'varying vec3 w;varying vec2 l;void main(){l=position.xz;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
 fragmentShader:`varying vec3 w;varying vec2 l;uniform float T,R;${CIEL}
 void main(){float an=atan(l.y,l.x)/6.28319,n1=max(2.,floor(R*6.283/120.)),L=distance(w,cameraPosition),y=max(w.y,0.);
  // tours complets : aucune couture ; les colonnes tournent, plus vite en bas
  vec2 g1=vec2(length(vec2(dFdx(w.x),dFdx(w.z))),abs(dFdy(y)))/60.;
  float a=textureGrad(tN,vec2(an*n1-T*.016+y*.004,y*.0045-T*.004),vec2(g1.x,0.),vec2(0.,g1.y)).a,b=textureGrad(tN,vec2(an*n1*2.-T*.045+a*.35,y*.012-T*.012),vec2(g1.x*2.+.004,0.),vec2(0.,g1.y+.004)).r,c1=textureGrad(tN,vec2(an*n1*6.-T*.16+b*.3,y*.05-T*.05),vec2(g1.x*6.+.006,0.),vec2(0.,g1.y*4.+.006)).g;
  float v=a*.5+b*.36+c1*.14*exp(-L*.006),ha=48.+42.*a+22.*b,dens=smoothstep(.34,.62,v),bord=smoothstep(ha,ha*.3,y);
  float br=exp(-y*.2);vec3 som=mix(vec3(.075,.045,.075),h*.26,.4),cla=mix(vec3(.40,.21,.18),h*.62,.4)+sc*.05;vec3 c=mix(som,cla,smoothstep(.36,.72,v));c+=vec3(1.6,.46,.1)*br*(.25+1.6*smoothstep(.48,.72,b));
  float cl=floor(T*3.),zz=fract(sin(cl*91.7)*4375.8),li=smoothstep(.012,.0,abs(fract(an*3.+zz)-.5+(texture2D(tN,vec2(y*.013,cl*.37)).g-.5)*.22+(texture2D(tN,vec2(y*.06,cl*.71)).g-.5)*.05))*step(.72,fract(zz*17.3));float ecl=step(.72,fract(zz*17.3))*exp(-fract(T*3.)*4.);c+=(vec3(1.,.72,.5)*4.*li+vec3(.6,.3,.25)*smoothstep(.25,.0,abs(fract(an*3.+zz)-.5)))*ecl*smoothstep(75.,30.,y);
  float br2=smoothstep(60.,420.,L);c=mix(c,voute(normalize(vec3(w.x-cameraPosition.x,6.,w.z-cameraPosition.z))),br2*.72);
  float al=bord*(.45+.5*dens)*mix(1.,.62,br2)*mix(.55,1.,smoothstep(1.,14.,L))+br*.35;gl_FragColor=vec4(c,clamp(al,0.,.96));\n#include <colorspace_fragment>\n}`}));m.frustumCulled=false;m.renderOrder=2;m.uR=uR;return m}

// ---------- Feuillage : touffes de feuilles découpées posées sur la couronne ----------
let FE=null;export function feuille(){if(FE)return FE;const S=256,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.clearRect(0,0,S,S);for(let i=0;i<34;i++){const a=i*2.4,q=Math.sqrt((i+.5)/34)*92,l=30+hs(i,3,1)*16,g=120+hs(i,5,1)*120|0;x.save();x.translate(S/2+Math.cos(a)*q,S/2+Math.sin(a)*q);x.rotate(a+(hs(i,7,1)-.5)*1.5);x.beginPath();x.moveTo(-l*.5,0);x.quadraticCurveTo(0,-l*.42,l*.62,0);x.quadraticCurveTo(0,l*.42,-l*.5,0);const d=x.createLinearGradient(-l*.5,0,l*.6,0);d.addColorStop(0,`rgb(${g*.55|0},${g*.55|0},${g*.55|0})`);d.addColorStop(1,`rgb(${g},${g},${g})`);x.fillStyle=d;x.fill();x.strokeStyle='rgba(255,255,255,.22)';x.lineWidth=1.6;x.beginPath();x.moveTo(-l*.45,0);x.lineTo(l*.5,0);x.stroke();x.restore()}
 FE=new T.CanvasTexture(c);FE.anisotropy=4;return FE}
// loin : couronne allégée, touffes moins nombreuses et plus larges
export function feuillage(g,{n,t,y0,r0=0,teintes,loin=false}){const P=g.attributes.position,X0=g.index?g.index.array:[...Array(P.count).keys()],nn=g.userData.n,X=nn?X0.slice(0,nn[0]):X0,XL=nn?X0.slice(nn[0]):X0,A=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),m=new T.Vector3(),o=new T.Vector3(),ab=new T.Vector3(),ac=new T.Vector3();let tot=0,cx=0,cy=0,cz=0,hi=-9;
 for(let i=0;i<X.length;i+=3){a.fromBufferAttribute(P,X[i]);b.fromBufferAttribute(P,X[i+1]);c.fromBufferAttribute(P,X[i+2]);m.copy(a).add(b).add(c).divideScalar(3);if(m.y<y0||Math.hypot(m.x,m.z)<r0&&m.y<y0*1.4)continue;const s=ab.subVectors(b,a).cross(ac.subVectors(c,a)).length()/2;tot+=s;cx+=m.x*s;cy+=m.y*s;cz+=m.z*s;hi=Math.max(hi,m.y);A.push([tot,a.clone(),b.clone(),c.clone(),ab.clone().normalize()])}
 if(!A.length)return g;cx/=tot;cy/=tot;cz/=tot;const O={position:[],normal:[],color:[],glow:[],atl:[]},I=[],n0=P.count,C=teintes.map(h=>new T.Color(h)),u=new T.Vector3(),w=new T.Vector3(),k=new T.Color();
 for(let i=0;i<n;i++){const f=(i+hs(i,1,6))/n*tot,q=A.find(e=>e[0]>=f)||A.at(-1);let r1=hs(i,2,6),r2=hs(i,3,6);if(r1+r2>1){r1=1-r1;r2=1-r2}m.copy(q[1]).addScaledVector(ab.subVectors(q[2],q[1]),r1).addScaledVector(ac.subVectors(q[3],q[1]),r2);o.set(m.x-cx,(m.y-cy)*1.25+.25,m.z-cz).normalize().lerp(q[4],.25).normalize();m.addScaledVector(o,-t*.12+hs(i,8,6)*t*.2);
  // carte presque à plat sur la couronne, penchée au hasard
  w.copy(o).add(new T.Vector3(hs(i,4,6)-.5,hs(i,5,6)-.5,hs(i,6,6)-.5).multiplyScalar(1.5)).normalize();u.set(hs(i,7,6)-.5,hs(i,9,6)-.5,hs(i,10,6)-.5).cross(w).normalize();const v=w.clone().cross(u),d=t*(.75+.5*hs(i,11,6)),h=Math.max(0,Math.min(1,(m.y-y0)/(hi-y0)));k.copy(C[0]).lerp(C[1],h*.8+hs(i,12,6)*.25).multiplyScalar(.8+.4*hs(i,13,6));
  for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){O.position.push(m.x+(u.x*x+v.x*y)*d,m.y+(u.y*x+v.y*y)*d,m.z+(u.z*x+v.z*y)*d);O.normal.push(o.x,o.y,o.z);O.color.push(k.r,k.g,k.b);O.glow.push(0);O.atl.push(x*.5+.5,y*.5+.5,3)}const e=n0+i*4;I.push(e,e+1,e+2,e,e+2,e+3)}
 const N_=new T.BufferGeometry();for(const [q,z] of [['position',3],['normal',3],['color',3],['glow',1],['atl',3]]){const s0=g.attributes[q],F=new Float32Array(n0*z+O[q].length);if(s0)F.set(s0.array.subarray?s0.array.subarray(0,n0*z):s0.array);F.set(O[q],n0*z);N_.setAttribute(q,new T.BufferAttribute(F,z))}return deux(N_,[...(loin?XL:X),...I],[...XL,...I])}
// Ombre découpée des feuilles
export function ombreFeuilles(vent){const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.fE={value:feuille()};s.vertexShader='attribute vec3 atl;varying vec3 vA;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvA=atl;');s.fragmentShader='varying vec3 vA;uniform sampler2D fE;\n'+s.fragmentShader.replace('void main() {','void main() {if(vA.z>2.5&&texture2D(fE,vA.xy).a<.5)discard;')};return m}
