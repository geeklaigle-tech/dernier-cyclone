// Soleil par les fenêtres : la tache de lumière est projetée au sol dans la vraie direction du soleil, croisillons compris, avec le rai de poussière au-dessus.
import * as T from './three.module.min.js';import {U as CU,BRU} from './ciel.js';
// Fenêtres d'un pan de mur : [centre x, centre y, demi-largeur, demi-hauteur, forme (0 carrée, 1 ronde, 2 cintrée), croisillons en largeur]
const FEN={slit:[[0,1.62,.48,.6,0,4]],slitb:[[-.95,1.62,.16,.6,0,2],[.95,1.62,.16,.6,0,2]],round:[[0,1.67,.58,.58,1,2]],arch:[[0,1.7,.48,.78,2,2]],rect:[[0,1.5,.48,.54,0,2]]};
const forme=(win,b)=>FEN[win=='slit'&&b?'slitb':win=='timber'?(b?'round':'rect'):win];
function geo(L,sol){const P=[],F=[],K=[],I=[];const pt=(x,y,t,q,w)=>{P.push(x,y,0);F.push(q[0],q[1],t);K.push(...w)};for(const [cx,cy,a,b,f,n] of L){const w=[a,b,f,n];
  if(sol){const k=P.length/3;for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]])pt(cx+u*a*1.12,cy+v*b*1.12,1,[u*1.12,v*1.12],w);I.push(k,k+1,k+2,k,k+2,k+3)}
  else for(let i=0;i<4;i++){const u=(i-1.5)/1.5*.86,k=P.length/3;for(const [v,t] of [[-1,0],[1,0],[1,1],[-1,1]])pt(cx+u*a,cy+v*b,t,[u,v],w);I.push(k,k+1,k+2,k,k+2,k+3)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('fe',new T.Float32BufferAttribute(F,3));g.setAttribute('fk',new T.Float32BufferAttribute(K,4));g.setIndex(I);return g}
const VS=sol=>`attribute vec3 fe;attribute vec4 fk;varying vec3 vF;varying vec4 vK;varying float vI,vH;varying vec3 vW;uniform vec3 sd;
 void main(){vF=fe;vK=fk;mat4 m=modelMatrix*instanceMatrix;vec4 w=m*vec4(position,1.);vec3 n=normalize(mat3(m)*vec3(0.,0.,1.));float base=m[3].y+.1,nl=dot(n,sd);vI=smoothstep(.12,.42,nl)*smoothstep(.16,.34,sd.y);
  float d=(w.y-base)/max(sd.y,.1);vH=d;w.xyz-=sd*${sol?'d':'fe.z*min(d,3.4)'};${sol?'w.y+=.012;':''}vW=w.xyz;vI*=step(d,7.);gl_Position=projectionMatrix*viewMatrix*w;if(vI<.01)gl_Position=vec4(2.,2.,2.,1.);}`;
const VITRE=`uniform vec3 sc;uniform float n,t;uniform sampler2D tN;varying vec3 vF;varying vec4 vK;varying float vI,vH;varying vec3 vW;
 float vitre(vec2 q,float fl){float b=vK.z>.5&&vK.z<1.5?1.-smoothstep(1.-fl,1.+fl,length(q)):(1.-smoothstep(1.-fl,1.+fl,abs(q.x)))*(vK.z>1.5&&q.y>.3?1.-smoothstep(1.-fl,1.+fl,length(vec2(q.x,(q.y-.3)/.7))):1.-smoothstep(1.-fl,1.+fl,abs(q.y)));
  float e=.075/vK.x*.5,c=vK.w>3.5?abs(abs(q.x)-.5):abs(q.x);return b*smoothstep(e-fl*.5,e+fl*.7,c)*smoothstep(.06/vK.y*.5-fl*.5,.06/vK.y*.5+fl*.7,abs(q.y-.1));}\n`;
const mSol=new T.ShaderMaterial({uniforms:CU,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,vertexShader:VS(1),
 fragmentShader:VITRE+'void main(){float v=vitre(vF.xy,clamp(.05+vH*.022,.05,.3));gl_FragColor=vec4(sc*v*vI*mix(3.2,.9,smoothstep(.5,1.1,n)),1.);}'});
const mRai=new T.ShaderMaterial({uniforms:{...CU,tN:BRU},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,vertexShader:VS(0),
 fragmentShader:VITRE+'void main(){float v=vitre(vec2(vF.x,vF.y),.16),p=texture2D(tN,vW.xz*.23+vec2(vW.y*.31-t*.012,t*.017)).r,g=smoothstep(.965,.995,texture2D(tN,vW.xy*1.7+vec2(t*.01,-t*.013)).g*.6+texture2D(tN,vW.zy*1.3-t*.009).g*.6)*2.;gl_FragColor=vec4(sc*v*vI*(.05+.09*p+g*.2)*(1.-vF.z*.75)*smoothstep(.4,1.6,distance(vW,cameraPosition))*mix(1.,.3,smoothstep(.5,1.1,n)),1.);}'});
// Un pan de mur donne deux genres d'objets : la tache et le rai
export function vues(FL,scene,win,b,cap,ecrit,touch){const L=forme(win,b);if(!L)return null;return [geo(L,1),...(touch?[]:[geo(L,0)])].map((g,i)=>{const v=new FL.Vue(scene,{g,m:i?mRai:mSol,cap,d:60,ombre:false,ecrit});v.p.renderOrder=v.l.renderOrder=i?3:.2;v.p.receiveShadow=v.l.receiveShadow=false;return v})}
