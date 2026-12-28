// Effets des tenues. Trois couches : matière animée du costume, particules prises dans un même courant, voiles et lumière au sol.
// Réservés aux tenues or : le costume se transforme et l'air bouge autour. 
// Exceptions : Épave garde les siens, et les tenues poisson (pa) leurs particules seules, sans lumière ni matière animée.
import * as T from './three.module.min.js';
const S=Math.sin,C=Math.cos,R=Math.random,PI=Math.PI,rr=(a,b)=>a+(b-a)*R(),cl=(v,a,b)=>v<a?a:v>b?b:v,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),col=v=>new T.Color(v);
export const HEURE={value:0};
// Particules : 0 trait de lumière, 1 bulle irisée, 2 fumée, 3 flamme, 4 pétale, 5 plume, 6 écaille
const TR=0,BU=1,FU=2,FL=3,PE=4,PL=5,EC=6;
// g genre, c couleurs, n débit, d'où (mains, pieds, corps, sol, tour, main), z taille, l durée, up montée, cu remous, sw rotation autour du corps, gr poids, a opacité, add lumière (1) ou matière (0)
const e=(g,c,n,src,z,l,o)=>({g,c:c.map(col),n,src,z,l,up:.25,cu:.25,sw:0,gr:0,a:1,add:g==FU||g>3?0:1,...o});
const F={
 5:{t:'Lueurs flottantes des grands fonds',pa:1,r:2,k:0,c:[0x50ffe0,0x4aa8ff],em:[e(TR,[0x60ffe4,0x6ab8ff,0xd0fff6],26,'corps',.012,3,{up:.06,cu:.32}),e(FU,[0x0c2c38],4,'sol',.4,2.6,{a:.4,up:.05,sw:.3})]},
 12:{t:'Étincelles électriques',pa:1,r:2,k:0,c:[0xb4ff4a,0xe8ffc0],em:[e(TR,[0xc0ff50,0x80ffb0],18,'corps',.012,.9,{cu:.9,up:.2})]},
 17:{t:'Bulles irisées',pa:1,r:1,k:0,c:[0xffd080,0xffffff],em:[e(BU,[0xfff0d0],2.6,'corps',.065,2.8,{up:.38}),e(TR,[0xffd890],5,'corps',.011,2)]},
 18:{t:'Feux follets et corps spectral',r:2,k:2,c:[0x4affb0,0xd0ffe8],so:[2,.5],em:[e(FL,[0x40e8a0],5,'mains',.13,.9,{up:.5,cu:.2,a:.75}),e(FU,[0x16463a,0x1f5a48],6,'sol',.42,2.4,{a:.4,up:.08,sw:.4,add:.35}),e(TR,[0x70ffc4],10,'corps',.012,2.2,{cu:.35})]},
 19:{t:'Écailles irisées et courant marin',pa:1,r:2,k:0,c:[0x40f0f0,0xffe08a],em:[e(EC,[0x7ae8e0,0xffd878],2.2,'tour',.034,2.6,{sw:.9,up:.08}),e(TR,[0x7af4f0,0xffe6a0],16,'corps',.011,2.4,{sw:.7})]},
 7:{t:'Tenue changée en or liquide, voile de lumière',r:3,k:1,c:[0xffb428,0xfff0b8],so:[1,.75],vo:[.5,0xff9a18,0xffe6a0],ru:{n:2,r:.62,h:[.15,1.75],w:.15,v:1.5,l:3.6,c:[0xff9c14,0xffeeb8],a:.85},em:[e(TR,[0xffc040,0xffe8a8,0xff9a20],46,'tour',.013,2.3,{sw:1.5,up:.3,cu:.35}),e(TR,[0xfff4d0],7,'mains',.017,1.2,{up:.35,cu:.4})]},
 13:{t:'Corps qui se dissout en brume, flammes froides',r:3,k:2,c:[0x58b0ff,0xdcf4ff],so:[2,.9],vo:[.42,0x2f78d8,0xb8e4ff],ru:{n:2,r:.6,h:[.05,1.4],w:.2,v:-.9,l:3.6,c:[0x3a7ad8,0xc8ecff],a:.5},em:[e(FU,[0x34507c,0x4e6fa4,0x22365c],20,'sol',.52,3,{a:.5,up:.12,sw:.6,add:.25}),e(FL,[0x3f9cff],13,'mains',.15,.7,{up:.55,cu:.25,a:.85}),e(TR,[0x90d0ff,0xe0f6ff],26,'tour',.012,2.6,{sw:-.8,up:.18,cu:.4})],lu:[['tete',-.085,1.715,-.27,.14,0x8fd0ff],['tete',.085,1.715,-.27,.14,0x8fd0ff]]},
 15:{t:'Étoffe de nacre vivante, pétales et soie de corail',r:3,k:3,c:[0xff6a90,0xffe0a0],so:[1,.7],vo:[.34,0xff3a70,0xffc890],ru:{n:3,r:.64,h:[.2,1.75],w:.17,v:1.1,l:3.8,c:[0xff4a78,0xffd8b0],a:.75},em:[e(PE,[0xff8078,0xffb0a0,0xff6070],6,'tour',.05,3.2,{sw:1,up:-.05,cu:.4}),e(TR,[0xffa0b0,0xffe0a8],44,'tour',.012,2.4,{sw:1.2,up:.24,cu:.35})]},
 21:{t:'Or liquide sous l’armure, bulles dorées',r:3,k:1,c:[0xffb428,0xfff0b8],so:[1,.7],vo:[.42,0xff9a18,0xffe6a0],ru:{n:2,r:.64,h:[.2,1.8],w:.12,v:-1.2,l:3.4,c:[0xffa820,0xfff0c0],a:.75},em:[e(BU,[0xffe6a0,0xffffff],3,'tour',.06,2.8,{up:.42,sw:.4}),e(TR,[0xffc040,0xffe8a8,0xff9a20],40,'tour',.013,2.3,{sw:-1.2,up:.34,cu:.35})]},
 22:{t:'Nacre de corail vivante, étincelles et écailles d’or',r:3,k:3,c:[0xff5a3c,0xffd070],so:[1,.8],vo:[.42,0xff4a28,0xffd890],ru:{n:3,r:.66,h:[.1,1.85],w:.15,v:1.25,l:3.8,c:[0xff4a30,0xffdc90],a:.8},em:[e(EC,[0xffc850,0xff8a5c],4,'tour',.036,2.8,{sw:1.1,up:.14}),e(BU,[0xffd8c0],2,'corps',.06,2.8,{up:.4}),e(TR,[0xff9a60,0xffe8a8,0xff6a40],46,'tour',.013,2.4,{sw:1.4,up:.3,cu:.35})]},
 23:{t:'Nuit étoilée vivante, poussière de comète',r:3,k:5,c:[0x7a4cff,0xffe0a0],so:[2,.7],vo:[.36,0x4a2ad8,0xd8c0ff],ru:{n:2,r:.68,h:[.25,1.8],w:.13,v:1.05,l:3.6,c:[0x6a3cff,0xffe6b8],a:.75},em:[e(TR,[0xffe2a0,0xb89aff,0xffffff],44,'tour',.013,2.6,{sw:1.15,up:.16,cu:.32}),e(TR,[0xfff4d8],6,'mains',.018,1.3,{up:.3,cu:.4}),e(FU,[0x24135c,0x1a1a58],8,'sol',.42,2.8,{a:.4,up:.08,sw:.5,add:.2})]},
 20:{t:'Roche en fusion et foudre',r:3,k:4,c:[0xff5a10,0xffd070],arc:{n:3,p:.45,c:0xffb050},em:[]}};
export const effet=i=>F[i]?.t||'',rang=i=>F[i]?F[i].r||1:0;

// ---------- Matière animée ----------
// fx : numéro de tenue, force locale (extrémités, bas de cape), tête, niveau
const hyp=(a,b)=>{const t=cl((b[0]-a)/(b[0]-b[1]),0,1);return t*t*(3-2*t)};
export function lueur(g,i,p){const f=F[i],P=g.attributes.position,n=P?.count;if(!f||f.pa||!n)return g;const q=new Uint8Array(n*4),r=rang(i)*85;for(let k=0;k<n;k++){const y=P.getY(k),z=P.getZ(k);let m=0;
  if(p=='shin')m=hyp(y,[.02,-.24])*.75;else if(p=='foot')m=.95;else if(p=='thigh')m=hyp(y,[-.24,-.44])*.2;else if(p=='fA'||p=='fL')m=.25+.75*hyp(y,[.0,-.2]);else if(p=='uA')m=hyp(y,[-.1,-.34])*.25;else if(p=='body')m=z>.13&&y<1.2?hyp(y,[1.15,.35]):hyp(y,[.95,.7])*.12;
  const ti=i==18&&p=='shin'; // Épave : le voile des pieds remonte en fondu, calculé au pixel (repère .25 lu par la matière)
  if(i==18&&p=='body')m=Math.max(m,.68*Math.exp(-(((y-1.4)/.05)**2)),.62*Math.exp(-(((y-.92)/.045)**2))); // Épave : col et ceinture de corde hantés, comme le col et la boucle verts d'origine
  if(i==13&&(p=='fA'||p=='fL'))m*=.62;
  if(i==13&&p=='body'&&y>1.02&&Math.hypot(P.getX(k),z*1.3)>.3&&z<.1)m=hyp(y,[1.25,1.07])*.9; // Brume : l'ourlet de la pèlerine se dissout comme la cape
  const po=i==13&&p=='head'&&z>.4;if(po)m=hyp(-z,[-.42,-.62])*.7; // et la pointe de la capuche
  q[k*4]=i;q[k*4+1]=m*255;q[k*4+2]=p=='head'?po?0:255:ti?64:0;q[k*4+3]=r}g.setAttribute('fx',new T.BufferAttribute(q,4,true));return g}
const N=24,uA=[...Array(N)].map((_,i)=>F[i]?col(F[i].c[0]):col(0)),uB=[...Array(N)].map((_,i)=>F[i]?col(F[i].c[1]):col(0)),uK=[...Array(N)].map((_,i)=>F[i]?.k||0);
export const brancher=s=>Object.assign(s.uniforms,{uH:HEURE,fA:{value:uA},fB:{value:uB},fK:{value:uK}});
// Fonctions et corps greffés dans la matière des personnages (bq : bruit 2D, vL : point local, tq : plan dominant)
export const TETE=`varying vec4 vX;uniform float uH;uniform vec3 fA[${N}],fB[${N}];uniform float fK[${N}];
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float v3(vec3 x){return b3v(x);}
float f3(vec3 p){return v3(p)*.53+v3(p*2.1+3.1)*.29+v3(p*4.3+7.7)*.18;}
vec3 cel(vec3 x){vec3 b=floor(x-.5),q=x-b;float a=9.,c=9.,id=0.;for(int k=0;k<8;k++){vec3 o=vec3(float(k&1),float((k>>1)&1),float((k>>2)&1));float h=h3(b+o+.37);vec3 r=o+vec3(h,fract(h*37.7),fract(h*91.3))*.8+.1-q;float d=dot(r,r);if(d<a){c=a;a=d;id=h;}else if(d<c)c=d;}return vec3(sqrt(a),sqrt(c),id);}
vec3 xE=vec3(0.);\n`;
// Avant l'éclairage : change la matière elle-même
export const AVANT=`int xi=int(vX.x*255.+.5);float xN=floor(vX.w*3.+.5),xk=xi>0&&xi<${N}?fK[xi]:-1.;xE=vec3(0.);
if(xk>.5&&xi>0){vec3 a=fA[xi],b=fB[xi];float m=vX.y,tt=vX.z>.5?0.:1.,F3=xN>2.5?1.:.6;vec3 P=vL;if(vX.z>.2&&vX.z<.3)m=mix(.05,1.,1.-smoothstep(-.15,.08,P.y));
 if(xk<1.5){ // or liquide : gagne le tissu depuis les extrémités, bord net et brillant
  float n=f3(P*vec3(9.,6.,9.)-vec3(0.,uH*.22,0.)),e=m*1.15*F3-n*.9-.02,g=smoothstep(0.,.035,e)*tt,l=f3(P*14.+vec3(uH*.35,-uH*.5,0.)+n*2.);
  vec3 or=mix(vec3(.62,.27,.03),vec3(1.,.72,.22),l);diffuseColor.rgb=mix(diffuseColor.rgb,or,g);metalnessFactor=mix(metalnessFactor,1.,g);roughnessFactor=mix(roughnessFactor,.16+.16*l,g);
  xE+=a*g*pow(l,3.)*.9+mix(a,b,.6)*smoothstep(.05,0.,abs(e))*step(.02,m)*tt*1.5;}
 else if(xk<2.5){ // spectre : les bords se défont en filaments
  float n=f3(P*vec3(8.,4.5,8.)+vec3(0.,-uH*.45,uH*.1)),e=m*(xN>2.5?1.22+.6*step(.9,m):.8)-n;if(xN>2.5&&tt>.5&&e>.36)discard;
  float g=smoothstep(-.35,.3,e)*tt;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(xN>2.5?vec3(.25):vec3(.05,.17,.13))+a*.12,g);xE+=a*g*g*(xN>2.5?.6:.3)+b*(xN>2.5?1.:.35)*smoothstep(xN>2.5?.24:.0,xN>2.5?.36:.3,e)*tt*F3*1.3;}
 else if(xk<3.5){ // nacre : couleurs d'interférence selon l'angle
  vec3 v=normalize(vViewPosition);float c=saturate(dot(normalize(vNormal),v)),n=f3(P*vec3(5.,4.,5.)+vec3(0.,uH*.1,0.)),ph=c*1.35+n*1.1+uH*.05;vec3 ir=.5+.5*cos(6.2832*(ph+vec3(0.,.33,.67)));ir=mix(vec3(dot(ir,vec3(.33))),ir,.5)*.55+mix(a,b,smoothstep(.3,.7,n))*.5;
  float g=(.16+.84*smoothstep(.1,.75,m))*tt*F3;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.5+ir*.42,g*.85);roughnessFactor=mix(roughnessFactor,.18,g*.85);xE+=ir*g*(.03+.4*pow(1.-c,2.5));}
 else if(xk<4.5){ // roche en fusion : croûte sombre, fissures nettes, chaleur qui respire
  vec3 q=P*13.+f3(P*9.)*1.3,z=cel(q);float w=z.y-z.x,n=f3(P*4.-vec3(0.,uH*.25,0.)),g=smoothstep(.15,.6,m+n*.35-.1)*tt,h=(.55+.45*sin(uH*1.6+n*9.))*g*F3;
  float cr=smoothstep(.1,.015,w),ch=smoothstep(.42,.0,w);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(.22+.3*z.z),g*.85);roughnessFactor=mix(roughnessFactor,.85,g);metalnessFactor*=1.-g*.8;
  xE+=(a*a*ch*ch*.4+mix(a,b,cr*cr*.7)*cr*1.55)*h;}
 else if(xk<5.5){ // nuit étoilée : le ciel gagne le tissu depuis les extrémités, liseré net, étoiles qui scintillent
  float n=f3(P*vec3(7.,5.,7.)+vec3(uH*.05,-uH*.14,0.)),e=m*1.2*F3-n*.85-.03,g=smoothstep(0.,.05,e)*tt;vec3 q=P*15.+vec3(0.,-uH*.12,0.),z=cel(q),z2=cel(P*31.+7.);
  float ne=f3(P*5.+vec3(uH*.06,0.,-uH*.09)),t1=.55+.45*sin(uH*(1.4+3.*z.z)+z.z*50.),s1=smoothstep(.13+.1*z.z,.02,z.x)*step(.35,z.z)*t1,s2=smoothstep(.16,.04,z2.x)*step(.45,z2.z)*.6;
  vec3 ciel=mix(vec3(.012,.008,.05),a*vec3(.34,.22,.5),smoothstep(.42,.72,ne));diffuseColor.rgb=mix(diffuseColor.rgb,ciel,g);roughnessFactor=mix(roughnessFactor,.5,g);metalnessFactor*=1.-g;
  xE+=g*(a*smoothstep(.46,.78,ne)*.55+mix(b,vec3(1.),.45)*s1*1.9+mix(a,vec3(1.),.6)*s2)+mix(a,b,.55)*smoothstep(.045,0.,abs(e))*step(.02,m)*tt*1.2;}
}\n`;
// Après l'éclairage : contour et reflet qui passe
export const APRES=`if(xi>0&&xN>.5){vec3 a=fA[xi],b=fB[xi];outgoingLight+=xE;float up=.5+.5*nW.y;outgoingLight+=a*pow(f1,3.2)*(.35+.65*up)*(xN<1.5?.16:xN<2.5?.38:.6);
 float s=fract(uH*(xN<1.5?.16:.22)-vL.y*.42-vL.x*.16),ba=pow(max(0.,1.-abs(s-.5)*(xN<1.5?16.:11.)),3.);outgoingLight+=mix(b,vec3(1.),.3)*ba*(.05+.5*f1+.35*me)*(xk>3.5?0.:xN<1.5?.5:.75);}\n`;

// ---------- Particules, voiles, rubans, sol ----------
// Attention : pow(x,…) avec x négatif donne un résultat invalide sur une vraie carte graphique, donc un point blanc éblouissant. Au bord des formes,
// l'anticrénelage fait dépasser les valeurs interpolées (un peu plus que 1) : toujours max(0.,…) avant pow, et un produit pour un carré.
const BR='float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}float fb(vec2 p){return n2(p)*.5+n2(p*2.03+5.1)*.27+n2(p*4.1+9.7)*.15+n2(p*8.3)*.08;}';
// ad : 1 lumière ajoutée, 0 matière opaque
const FIN='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*A,A*(1.-ad));';
const melange={transparent:true,depthWrite:false,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,side:T.DoubleSide};
const matP=()=>new T.ShaderMaterial({...melange,uniforms:{t:HEURE},
 vertexShader:`attribute vec4 iP,iV,iC,iK;uniform float t;varying vec2 u;varying vec4 k,c;varying float vi,wy,li;
mat3 ro(vec3 a){vec3 s=sin(a),c=cos(a);return mat3(c.y*c.z,c.y*s.z,-s.y,s.x*s.y*c.z-c.x*s.z,s.x*s.y*s.z+c.x*c.z,s.x*c.y,c.x*s.y*c.z+s.x*s.z,c.x*s.y*s.z-s.x*c.z,c.x*c.y);}
void main(){u=position.xy;k=iK;c=iC;vi=iV.w;li=1.;vec4 v;float g=iK.x;
 if(g>3.5){vec3 a=vec3(iK.y*6.3+t*(.8+iK.y),iK.y*17.+t*(1.3-iK.y*.6),iK.y*31.+t*.5);mat3 m=ro(a);vec3 q=vec3(position.x*(g>4.5&&g<5.5?.36:g>5.5?.9:.75),position.y,.22*position.x*position.x-.24*position.y*position.y+.08);vec3 n=normalize(m*normalize(vec3(-.6*position.x,.7*position.y,1.)));vec4 w=modelMatrix*vec4(iP.xyz+m*q*iP.w,1.);wy=w.y;v=viewMatrix*w;li=.42+.75*abs(dot(n,normalize(vec3(-.4,.8,-.35))));u=position.xy;vi=iV.w;}
 else{vec4 w=modelMatrix*vec4(iP.xyz,1.);v=viewMatrix*w;vec2 o=position.xy*iP.w;if(g<.5){vec3 q=(viewMatrix*vec4(iV.xyz,0.)).xyz;float s=length(q.xy);vec2 d=s>.02?q.xy/s:vec2(0.,1.);float L=iP.w*2.4*(1.+min(s*s*.55,2.6));o=vec2(d.y,-d.x)*position.x*iP.w*2.4+d*position.y*L;}
  else if(g<1.5){}else if(g<2.5){float a=iK.z;o=mat2(cos(a),sin(a),-sin(a),cos(a))*o;}else o*=vec2(.62,1.25);v.xy+=o;wy=w.y+(g<2.5?o.y:o.y);}
 c.a*=smoothstep(.45,1.2,-v.z);gl_Position=projectionMatrix*v;}`,
 fragmentShader:`uniform float t;varying vec2 u;varying vec4 k,c;varying float vi,wy,li;${BR}
void main(){float A=0.,ad=0.,g=k.x,r=length(u);vec3 K=c.rgb;
 if(g<.5){float q=u.x*u.x,y=u.y*u.y,co=exp(-q*34.-y*15.)*smoothstep(1.,.5,abs(u.y)),ha=exp(-(q+y)*5.)*smoothstep(1.,.5,r);A=co*.95+ha*.2;K=mix(K*1.1,mix(K,vec3(1.),.25)*1.6,co*co);ad=.4;}
 else if(g<1.5){if(r>1.)discard;float z=sqrt(1.-r*r),n=fb(u*1.4+k.y*20.+t*.25);vec3 ir=.5+.5*cos(6.2832*(z*1.1+n*.9+vec3(0.,.33,.67)));float f=pow(max(0.,1.-z),2.2),s=exp(-pow(length((u-vec2(-.38,.44))*vec2(1.,1.5)),2.)*42.)+.4*exp(-pow(length(u-vec2(.42,-.48)),2.)*60.);K=mix(ir,K,.35)*(.55+f)+s*1.6;A=clamp(f*.8+.05+s,0.,1.)*smoothstep(1.,.96,r);ad=.72;}
 else if(g<2.5){vec2 q=u*1.25+k.y*31.;float w=fb(q+vec2(t*.13,-t*.1)),n=fb(q*1.3+w*1.5),d=smoothstep(1.,.15,r)*(.45+n)-.28-vi*.42;d=smoothstep(0.,.55,d);float l=fb((q+vec2(-.12,.18))*1.3+w*1.5)-n;K*=clamp(.75-l*3.4,.25,1.7);A=d;ad=max(0.,k.x-2.1);}
 else if(g<3.5){float y=u.y*.5+.5,w=(fb(vec2(u.x*1.3+k.y*9.,y*1.7-t*1.5+k.y*5.))-.5);float x=u.x+w*1.5*y*1.2,b=(1.-y)*smoothstep(0.,.22,y)*1.55,d=1.-abs(x)/max(b*.62,.02);d-=vi*.7;float o=smoothstep(0.,.35,d),h=smoothstep(.35,.95,d+.25*(1.-y));K=mix(K*K*1.2,mix(K,vec3(1.),.5)*1.35,h*h);A=o*(.22+.55*h);ad=.9;}
 else{float y=u.y*.5+.5,x=abs(u.x),s;if(g<4.5){float w=sin(pow(clamp(y,0.,1.),.72)*3.1416)*.98;s=w-x-.12*smoothstep(.86,1.,y)*(1.-x*3.);K*=.72+.4*y+.1*sin(u.x*26.)*(1.-y);K=mix(K,vec3(1.,.93,.88),.3*smoothstep(.35,0.,y));}
  else if(g<5.5){float w=pow(sin(clamp(y*1.04,0.,1.)*3.1416),.6)*(.55+.4*y);float ba=fb(vec2((u.x+sign(u.x)*0.)*2.5,y*24.-x*13.));s=w-x-.07*ba*step(.1,y);s=max(s,.05-x);K*=.8+.25*ba;K*=1.-.3*smoothstep(.05,.0,x);}
  else{s=1.-length(vec2(u.x,u.y*.9+.1*x));vec3 ir=.5+.5*cos(6.2832*(li*1.3+y*.5+vec3(0.,.33,.67)));K=mix(K,ir,.45)*(.7+.6*smoothstep(.3,.0,s));}
  A=smoothstep(0.,fwidth(s)*1.5+.01,s);K*=li;ad=0.;}
 A*=c.a*smoothstep(0.,g>1.5&&g<2.5?.3:.03,wy-k.w);if(A<.003)discard;gl_FragColor=vec4(K,1.);${FIN}}`});
// Lumière au sol : 0 nappe douce, 1 reflets d'eau, 2 brume tournante, 3 œil de tempête
const plaque=()=>new T.ShaderMaterial({...melange,uniforms:{s:{value:0},t:{value:0},a:{value:1},c1:{value:col(0)},c2:{value:col(0)}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 u;uniform float s,t,a;uniform vec3 c1,c2;${BR}
float cau(vec2 p){float v=0.,q=1.;for(int i=0;i<3;i++){vec2 d=vec2(fb(p*.9+float(i)*7.+t*.12),fb(p*.9-float(i)*5.-t*.1));p+=d*1.3;v+=q*pow(max(0.,1.-abs(sin(p.x*1.7+t*.4)+cos(p.y*1.6-t*.35))*.5),7.);q*=.75;}return v;}
void main(){float r=length(u),A=0.,ad=.85;if(r>1.)discard;vec3 K=c1;float f=pow(max(0.,1.-r),1.7),so=smoothstep(.0,.32,r);
 if(s<.5){A=f*(.55+.35*fb(u*3.+t*.15));K=mix(c1,c2,f*.5);}
 else if(s<1.5){float c=cau(u*2.6);A=f*.4+f*c*.85;K=mix(c1,c2,clamp(c,0.,1.))*(1.+c*.6);}
 else if(s<2.5){float q=atan(u.y,u.x)+2.2*r-t*.35;vec2 p=vec2(cos(q),sin(q))*r*3.2;float n=fb(p+fb(p*1.6-t*.12)*1.5);A=smoothstep(1.,.35,r)*smoothstep(.32,.72,n)*.75;K=mix(c1*.55,c2,smoothstep(.5,.85,n));ad=.6;}
 else{float l=log(r+.06),q=atan(u.y,u.x)*1.+l*2.6+t*1.25;vec2 p=vec2(cos(q),sin(q));float n=fb(p*1.9+vec2(l*2.6+t*.25,0.)+fb(p*3.+l*3.)*.9),b=smoothstep(.36,.78,n);A=b*smoothstep(1.,.55,r)*smoothstep(.1,.26,r)*.95+exp(-(r-.2)*(r-.2)*289.)*.35;K=mix(c1*.7,c2*1.25,smoothstep(.55,.85,n));ad=.7;}
 A=clamp(A,0.,1.)*a;gl_FragColor=vec4(K,1.);${FIN}}`});
// Voile : nappe de lumière qui monte autour du corps, effacée de face
const voile=()=>new T.ShaderMaterial({...melange,uniforms:{t:{value:0},a:{value:1},ph:{value:0},c1:{value:col(0)},c2:{value:col(0)}},vertexShader:'uniform float t;varying vec2 u;varying float f;void main(){u=uv;vec3 p=position;float w=sin(uv.x*18.85+t*1.7+uv.y*4.)*.03+sin(uv.x*31.4-t*1.1)*.02;p.xz*=1.+w*uv.y*2.;vec3 n=normalize(normalMatrix*normalize(vec3(p.x,0.,p.z)));vec4 v=modelViewMatrix*vec4(p,1.);f=abs(dot(n,normalize(-v.xyz)));gl_Position=projectionMatrix*v;}',
 fragmentShader:`uniform float t,a,ph;uniform vec3 c1,c2;varying vec2 u;varying float f;${BR}
void main(){float x=u.x*8.+ph,y=u.y;vec2 p=vec2(x,y*2.1-t*.55);p.x+=(fb(p*.9)-.5)*2.2;float wr=smoothstep(0.,.08,u.x)*smoothstep(1.,.92,u.x),n=fb(vec2(p.x*1.5,p.y)),l=pow(max(0.,1.-abs(n-.5)*2.),5.);float d=smoothstep(.42+y*.32,.95,n+.16)*.5+l*.5*(1.-y);
 float A=d*wr*pow(max(0.,1.-y),1.25)*smoothstep(0.,.07,y)*smoothstep(.05,.55,f)*a,ad=.45;gl_FragColor=vec4(mix(c1,c2,clamp(l*.8-y*.4,0.,1.))*(1.+l*.6),1.);${FIN}}`});
// Ruban de soie lumineuse : faisceau de filaments
const ruban=()=>new T.ShaderMaterial({...melange,uniforms:{t:{value:0},a:{value:1},ph:{value:0},R:{value:.6},ev:{value:0},w:{value:.06},v:{value:2},l:{value:2.4},h:{value:new T.Vector2(0,1.7)},c1:{value:col(0)},c2:{value:col(0)}},
 vertexShader:'uniform float t,ph,R,ev,w,v,l;uniform vec2 h;varying vec2 q;void main(){float k=position.x,sd=position.y,a=t*v+ph-k*l*sign(v),b=.5+.5*sin(t*.55+ph*1.7-k*1.6),y=mix(h.x,h.y,b)+.05*sin(t*1.9+k*7.+ph),r=R*(1.+ev*(y-.8))*(1.+.1*sin(t*1.3+ph+k*5.));float tw=sin(k*5.-t*1.2+ph);vec3 p=vec3(cos(a)*(r+sd*w*.55*tw),y+sd*w*(.55+.45*cos(k*4.+t)),sin(a)*(r+sd*w*.55*tw));q=vec2(k,sd);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
 fragmentShader:`uniform float a,t,ph;uniform vec3 c1,c2;varying vec2 q;${BR}
void main(){float k=q.x,L=0.;for(int i=0;i<6;i++){float j=float(i),o=(j-2.5)*.3+(.32*sin(k*(5.+j*1.3)+j*2.1+t*(.8+j*.13)+ph));float w=mix(26.,70.,fract(j*.37));L+=exp(-(q.y-o)*(q.y-o)*w)*(.45+.55*fb(vec2(k*7.-t*1.3+j*3.,j)));}
 float e=smoothstep(1.,.7,abs(q.y)),fo=smoothstep(0.,.1,k)*pow(max(0.,1.-k),1.3),A=clamp(L*.5+.07*(1.-q.y*q.y),0.,1.)*e*fo*a,ad=.35;gl_FragColor=vec4(mix(c1,c2,clamp(L*L*.07*(1.-k*.8),0.,1.))*(1.1+L*.3),1.);${FIN}}`});
// Foudre : ligne brisée entre deux points, cœur blanc et halo
const foudre=()=>new T.ShaderMaterial({...melange,uniforms:{A0:{value:V()},B0:{value:V()},s:{value:0},a:{value:0},c1:{value:col(0)}},vertexShader:`uniform vec3 A0,B0;uniform float s;varying vec2 q;${BR}
vec3 pt(float k){vec3 p=mix(A0,B0,k),d=B0-A0;float L=length(d),e=sin(k*3.1416);vec3 u=normalize(cross(d,vec3(.3,1.,.2))),w=normalize(cross(d,u));float x=(n2(vec2(k*5.,s))-.5)*.42+(n2(vec2(k*13.,s+3.))-.5)*.17+(n2(vec2(k*29.,s+7.))-.5)*.06,y=(n2(vec2(k*5.,s+11.))-.5)*.42+(n2(vec2(k*13.,s+13.))-.5)*.17+(n2(vec2(k*29.,s+17.))-.5)*.06;return p+(u*x+w*(y+.22*e))*L*e;}
void main(){float k=position.x;vec4 a=viewMatrix*vec4(pt(k),1.),b=viewMatrix*vec4(pt(min(k+.012,1.02)),1.);vec2 d=normalize(b.xy-a.xy+1e-5);a.xy+=vec2(-d.y,d.x)*position.y*.055;q=vec2(k,position.y);gl_Position=projectionMatrix*a;}`,
 fragmentShader:`uniform float a;uniform vec3 c1;varying vec2 q;void main(){float y=q.y*q.y,co=exp(-y*190.),A=(co+exp(-y*7.)*.17*smoothstep(1.,.5,abs(q.y)))*a*smoothstep(0.,.05,q.x)*smoothstep(1.,.9,q.x),ad=1.;gl_FragColor=vec4(mix(c1,vec3(1.),co*.8)*(1.+co*1.6),1.);${FIN}}`});
const bande=(n=>{const P=[],X=[];for(let i=0;i<=n;i++){P.push(i/n,-1,0,i/n,1,0);if(i<n)X.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(X);return g})(72),carre=new T.PlaneGeometry(2,2),
 jupe=new T.LatheGeometry([[.5,0],[.47,.25],[.45,.6],[.48,1],[.54,1.45],[.62,1.95],[.7,2.4]].map(p=>new T.Vector2(...p)),56);

const l2=x=>x*x,p0=V(),p1=V(),cam0=V(),UP=V(0,0,1),nS=V();
// Un système par scène. NP particules au plus, 'postes' personnages rares décorés à la fois
export function systeme(scene,NP=700,postes=6){
  const aP=new Float32Array(NP*4),aV=new Float32Array(NP*4),aC=new Float32Array(NP*4),aK=new Float32Array(NP*4),g=new T.InstancedBufferGeometry(),q0=new T.PlaneGeometry(2,2,4,4);g.index=q0.index;g.setAttribute('position',q0.attributes.position);
  const B=[['iP',aP],['iV',aV],['iC',aC],['iK',aK]].map(([n,a])=>{const b=new T.InstancedBufferAttribute(a,4);b.setUsage(T.DynamicDrawUsage);g.setAttribute(n,b);return b});g.instanceCount=0;
  const pts=new T.Mesh(g,matP());pts.frustumCulled=false;pts.renderOrder=6;scene.add(pts);
  // État côté calcul, puis rangement compact des vivantes (les fumées d'abord)
  const L=[];const pool=[];
  const os=(o,n,d)=>{const b=n=='main'?o.dA[0].children[0]:n=='mains'?o.dA[R()*2|0].children[0]:o[R()<.5?'l':'r'].children[0].children[0];d.set(rr(-.05,.05),n=='pieds'?rr(-.1,.05):rr(-.36,-.2),rr(-.06,.06));d.b=b;d.l0=(d.l0||V()).copy(d);d.applyMatrix4(b.matrixWorld);d.w0=(d.w0||V()).copy(d);return d};
  function nait(E,o,b,sc,al,vx,vz){if(L.length>=NP)return;const q=pool.pop()||{p:V(),v:V()},a=R()*6.2832,r=E.src=='tour'?rr(.42,.72):E.src=='sol'?rr(.1,.45):rr(.2,.42);if(E.src=='main'||E.src=='mains'||E.src=='pieds')os(o,E.src,q.p);else q.p.set(b.x+C(a)*r*sc,b.y+(E.src=='sol'?rr(.02,.2):E.src=='tour'?rr(.05,1.9)*Math.sqrt(R()):rr(.1,1.85))*sc,b.z+S(a)*r*sc);
    q.v.set(rr(-1,1)*.16+vx*.25,E.up*rr(.4,1.3),rr(-1,1)*.16+vz*.25);if(E.gr)q.v.set(rr(-1,1)*E.cu,E.up*rr(.4,1.4),rr(-1,1)*E.cu);q.E=E;q.o=o;q.b=b;q.r=r*sc;q.l=0;q.d=E.l*rr(.7,1.3);q.z=E.z*Math.pow(rr(.55,1.45),1.4)*sc;q.s=R();q.a=E.a*al;q.c=E.c[R()*E.c.length|0];q.t=rr(0,6.28);q.gy=b.y-.05;L.push(q)}
  function avance(dt,t){for(let i=L.length-1;i>=0;i--){const q=L[i],E=q.E,p=q.p,v=q.v;q.l+=dt/q.d;if(q.l>=1){L[i]=L[L.length-1];L.pop();pool.push(q);continue}
      // Courant commun, sans source ni puits, plus rotation autour du porteur
      const k=4.6,x=p.x*k+q.s*2,y=p.y*k,z=p.z*k,f=E.cu*1.5;let ux=(S(y*1.7+t*1.1)+C(z*2.1-t*.8))*f*.5,uy=E.up+(S(z*1.8+t*.9)+C(x*1.6+t*.7))*f*.35,uz=(S(x*1.9-t*.9)+C(y*2.2+t))*f*.5;
      if(E.sw){const dx=p.x-q.b.x,dz=p.z-q.b.z,d=Math.hypot(dx,dz)+.001,w=E.sw,e=1+(q.o.fxE||0)*(p.y-q.b.y-.8)*.8,g=(q.r*e-d)*5;ux+=(-dz*w+dx*g)/d*(E.src=='sol'?.5:.62);uz+=(dx*w+dz*g)/d*(E.src=='sol'?.5:.62)}
      if(E.gr){v.y-=E.gr*dt;v.multiplyScalar(1-.5*dt);if(p.y<q.gy+.06&&v.y<0){v.y*=-.35;v.x*=.6;v.z*=.6}}else{const m=1-Math.exp(-dt*(E.g==TR?5:2.5));v.x+=(ux-v.x)*m;v.y+=(uy-v.y)*m;v.z+=(uz-v.z)*m}p.addScaledVector(v,dt);if(E.g==FL){p1.copy(p.l0).applyMatrix4(p.b.matrixWorld);p.addScaledVector(p0.copy(p1).sub(p.w0),1-l2(q.l));p.w0.copy(p1)}}
    // écriture : matières d'abord, lumières ensuite
    let n=0;for(const ph of [0,1])for(const q of L){const E=q.E;if((E.add>=.7?1:0)!=ph)continue;const j=n*4,l=q.l;let w=E.g==TR?S(Math.pow(l,.6)*PI)*(.62+.38*S(t*(3+5*q.s)+q.s*40)):E.g==FU?S(Math.pow(l,.55)*PI):Math.min(1,l*7)*Math.min(1,(1-l)*5);if(E.gr)w=1-l*l;
      aP[j]=q.p.x;aP[j+1]=q.p.y;aP[j+2]=q.p.z;aP[j+3]=q.z*(E.g==FU?.6+l*.9:E.g==FL?1-l*.25:1);aV[j]=q.v.x;aV[j+1]=q.v.y;aV[j+2]=q.v.z;aV[j+3]=l;aC[j]=q.c.r;aC[j+1]=q.c.g;aC[j+2]=q.c.b;aC[j+3]=w*q.a;aK[j]=E.g+.1+(E.g==FU?Math.min(.35,E.add):0);aK[j+1]=q.s;aK[j+2]=q.t+l*.5;aK[j+3]=q.gy;n++}
    g.instanceCount=n;pts.visible=n>0;for(const b of B){b.clearUpdateRanges();b.addUpdateRange(0,n*4);b.needsUpdate=true}}
  const POS=[...Array(postes)].map(()=>{const G=new T.Group(),mk=(q,m,o)=>{const x=new T.Mesh(q,m);x.frustumCulled=false;x.renderOrder=o;G.add(x);return x},so=mk(carre,plaque(),3),vo=mk(jupe,voile(),4),ru=[0,1,2].map(()=>mk(bande,ruban(),5)),ar=[0,1,2].map(()=>mk(bande,foudre(),7));G.visible=false;scene.add(G);return{G,so,vo,ru,ar,z:ar.map(()=>0)}});
  const AR=[['dA0','ep1'],['dA1','ep0'],['dA0','r'],['dA1','l'],['ep1','l'],['ep0','r']];
  const pt=(o,n,d)=>(n=='ep0'||n=='ep1'?d.set(n=='ep0'?.3:-.3,1.36,0).applyMatrix4(o.body.matrixWorld):n=='l'||n=='r'?d.set(0,rr(-.12,.1),-.08).applyMatrix4(o[n].children[0].children[0].matrixWorld):d.set(0,-.33,0).applyMatrix4(o.dA[+n[2]].children[0].matrixWorld));
  function place(q,o,f,t,k,d,dt){const s=d.s,r=f.r||1,b=o.fxP;q.G.visible=true;const vs=k*cl(1-(d.haut||0)*.9,0,1);
    q.so.visible=!!f.so&&vs>.02;if(f.so){const u=q.so.material.uniforms,E=(r>2?1.35:.95)*s;u.s.value=f.so[0];u.t.value=t;u.a.value=vs*f.so[1];u.c1.value.set(f.c[0]);u.c2.value.set(f.c[1]);q.so.position.set(b.x,(d.y??b.y)+.045,b.z);q.so.scale.set(E,E,1);q.so.quaternion.setFromUnitVectors(UP,d.n||nS.set(0,1,0))}
    q.vo.visible=!!f.vo;if(f.vo){const u=q.vo.material.uniforms;u.t.value=t;u.a.value=f.vo[0]*k*(d.ra??1);u.c1.value.set(f.vo[1]);u.c2.value.set(f.vo[2]);q.vo.position.copy(b);q.vo.scale.setScalar(s*.98)}
    q.ru.forEach((m,i)=>{const w=f.ru;m.visible=!!w&&i<w.n&&k>.03;if(!m.visible)return;const v=m.material.uniforms;v.t.value=t;v.ph.value=i*6.2832/w.n;v.a.value=Math.min(1,k)*w.a;v.R.value=w.r;v.ev.value=w.ev||0;v.w.value=w.w;v.v.value=w.v;v.l.value=w.l;v.h.value.set(...w.h);v.c1.value.set(w.c[0]);v.c2.value.set(w.c[1]);m.position.copy(b);m.scale.setScalar(s)});
    q.ar.forEach((m,i)=>{const w=f.arc,u=m.material.uniforms;m.visible=!!w&&i<w.n;if(!m.visible)return;q.z[i]-=dt;if(q.z[i]<-w.p*2.2*(.3+u.s.value%1)||q.z[i]<-9){q.z[i]=rr(.1,.2);const [a,c]=AR[R()*AR.length|0];pt(o,a,u.A0.value);pt(o,c,u.B0.value);u.s.value=R()*90;u.c1.value.set(w.c)}else if(q.z[i]>0&&R()<dt*14)u.s.value+=.35;const z=q.z[i];u.a.value=z>0?Math.min(1,z*14)*k*(.6+.4*S(z*190)):0;if(u.a.value<=0)m.visible=false})}
  const fixes=[];let nf=0;
  function point(o,[os_,x,y,z,tail,c],k,s){let m=fixes[nf];if(!m){m=new T.Sprite(new T.SpriteMaterial({map:rond(),blending:T.AdditiveBlending,depthWrite:false,transparent:true}));m.renderOrder=7;scene.add(m);fixes.push(m)}nf++;m.visible=true;m.position.copy(p0.set(x,y-1.47,z).applyMatrix4(o.head.matrixWorld));m.scale.setScalar(tail*s);m.material.color.set(c);m.material.opacity=k*.75}
  const cache=()=>{for(const q of POS)q.G.visible=false;for(const m of fixes)m.visible=false};
  return{
    // Ld : [{o, k force, v vitesse, s échelle, y sol, n pente, haut hauteur au-dessus du sol, ra force du voile, vel}]
    maj(dt,t,Ld,cam){HEURE.value=t%1e3;cam.getWorldPosition(cam0);let ip=0;nf=0;for(const d of Ld){const o=d.o,f=F[o.look];if(!f||d.k<=.02)continue;const s=d.s||1;(o.fxP??=V()).copy(o.g.position);if(d.bas!=null)o.fxP.y=d.bas;o.fxE=f.ru?.ev||0;o.g.updateWorldMatrix(true,true);const r=f.r||1,z=1+cl((d.v||0)/7,0,1)*(r-1)*.35;
        for(const E of f.em){E.id??=Symbol();const q=(o.fxD??={});q[E.id]=(q[E.id]??R())+E.n*z*d.k*dt;while(q[E.id]>=1){q[E.id]--;nait(E,o,o.fxP,s,Math.min(1,.4+d.k*.6),d.vel?.x||0,d.vel?.z||0)}}
        if(r>1&&!f.pa&&ip<POS.length)place(POS[ip++],o,f,t,d.k,{...d,s},dt);
        if(f.lu)for(const l of f.lu)point(o,l,Math.min(1,d.k),s)}
      for(;ip<POS.length;ip++)POS[ip].G.visible=false;for(let i=nf;i<fixes.length;i++)fixes[i].visible=false;avance(dt,t)},
    eclat(o,n=1){const f=F[o.look];if(!f)return;const r=f.r||1;(o.fxP??=V()).copy(o.g.position);o.g.updateWorldMatrix(true,true);for(const E of f.em)for(let i=0;i<Math.round(E.n*.5*n*(.4+r*.3));i++)nait(E,o,o.fxP,1.05,1,0,0)},
    vide(){pool.push(...L.splice(0));avance(0,0);cache()},debug:{pts,POS,fixes,L}}}
let RD=null;function rond(){if(RD)return RD;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),d=g.createImageData(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const r=Math.hypot(x-63.5,y-63.5)/63.5,v=r>=1?0:cl(.012/(r*r+.012),0,1)*Math.pow(1-r,1.5);d.data.set([255,255,255,v*255],(y*128+x)*4)}g.putImageData(d,0,0);RD=new T.CanvasTexture(c);RD.colorSpace=T.SRGBColorSpace;return RD}
