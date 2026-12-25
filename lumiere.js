// Lumière : image calculée en haute dynamique, occlusion dans les recoins, rayons de soleil volumétriques, ombres de nuages,
// halo des sources vives, brume éclairée, courbe de film et étalonnage selon l'heure.
import * as T from './three.module.min.js';
const HF=T.HalfFloatType,VS='varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',tri=new T.BufferGeometry();tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(tri);quad.frustumCulled=false;const sc=new T.Scene();sc.add(quad);
const pass=(f,un)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:un,depthTest:false,depthWrite:false,toneMapped:false});
const BRUIT='float hh(vec2 p){return fract(sin(dot(mod(p,289.),vec2(127.1,311.7)))*43758.5);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}\n';
const PROF='uniform sampler2D tD;uniform vec4 pj;float zv(vec2 q){float d=texture2D(tD,q).x;return pj.z*pj.w/((pj.w-pj.z)*d-pj.w);}vec3 vp(vec2 q){float z=zv(q);return vec3((q*2.-1.)*-z/pj.xy,z);}\n';
let ren,ok=false,A,D1,D2,B=[],W=0,H_=0,niv=-1,info={};
const pj={value:new T.Vector4()},tD={value:null},cw={value:new T.Matrix4()},sd={value:new T.Vector3(0,1,0)},t={value:0};
const mAO=pass(`varying vec2 u;${PROF}${BRUIT}uniform mat4 cw,sm;uniform sampler2D tS;uniform vec3 sd;uniform vec2 px;uniform float t,om,ks;
 #include <packing>
 float nuage(vec3 w){vec2 q=(w.xz-sd.xz/max(sd.y,.2)*w.y)*.021+vec2(t*.021,t*.013);return smoothstep(.5,.72,nn(q)*.68+nn(q*2.7)*.32);}
 float jour(vec3 w){vec4 s=sm*vec4(w,1.);if(om<.5||s.x<.01||s.x>.99||s.y<.01||s.y>.99||s.z>1.)return 1.;return step(s.z-.0022,unpackRGBAToDepth(texture2D(tS,s.xy)));}
 void main(){vec3 P=vp(u);float L=-P.z;float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float ao=1.;vec3 O=cw[3].xyz,wp=(cw*vec4(P,1.)).xyz,rd=normalize(wp-O);
  if(L<75.){vec3 a=vp(u+vec2(px.x,0.))-P,b=P-vp(u-vec2(px.x,0.)),c=vp(u+vec2(0.,px.y))-P,d=P-vp(u-vec2(0.,px.y));vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
   float R=.62+L*.012,rp=min(R*pj.y*.5/L,.16),s=0.;for(int i=0;i<11;i++){float k=(float(i)+ig)/11.,an=ig*6.283+float(i)*2.4;vec2 o=vec2(cos(an),sin(an))*rp*(k*.92+.03);o.x*=px.x/px.y;vec3 v=vp(u+o)-P;float vv=dot(v,v),vn=dot(v,N)-.012-L*.0012,f=max(R*R-vv,0.);s+=f*f*f*max(vn/(.012+vv),0.);}
   ao=clamp(1.-s*3.1/(pow(R,6.)*11.)*R,0.,1.);ao=mix(ao,1.,smoothstep(40.,75.,L));}
  float D=min(length(P),46.),v=0.;if(ks>0.){for(int i=0;i<12;i++){float k=(float(i)+ig)/12.;vec3 w=O+rd*D*k*k;v+=jour(w)*(1.-.75*nuage(w))*2.*k;}v=v/12.*(1.-exp(-D*.035));}
  float cl=1.;if(L<700.){float e=jour(wp);cl=1.-nuage(wp)*e;}
  gl_FragColor=vec4(ao,v,cl,1.);}`,{tD,pj,cw,sd,t,sm:{value:new T.Matrix4()},tS:{value:null},px:{value:new T.Vector2()},om:{value:0},ks:{value:1}});
const mFl=pass(`varying vec2 u;${PROF}uniform sampler2D tA;uniform vec2 d;void main(){float z=zv(u),w=.2;vec3 c=texture2D(tA,u).rgb*w;for(int i=-3;i<=3;i++){if(i==0)continue;vec2 q=u+d*float(i);float k=exp(-float(i*i)*.12)*.2*max(0.,1.-abs(zv(q)-z)/(.09+abs(z)*.035));c+=texture2D(tA,q).rgb*k;w+=k;}gl_FragColor=vec4(c/w,1.);}`,{tD,pj,tA:{value:null},d:{value:new T.Vector2()}});
const mBa=pass('varying vec2 u;uniform sampler2D tA;uniform vec2 px;uniform float s;void main(){vec3 c=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.)*px;vec3 a=min(texture2D(tA,u+o).rgb,vec3(24.));float k=1.;if(s>0.){float m=max(a.r,max(a.g,a.b)),q=clamp(m-s+.3,0.,.6);a*=max(q*q/1.2,m-s)/max(m,.001);k=1./(1.+m*.6);}c+=a*k;w+=k;}gl_FragColor=vec4(max(c/w,0.),1.);}',{tA:{value:null},px:{value:new T.Vector2()},s:{value:0}});
const mMo=pass('varying vec2 u;uniform sampler2D tA,tB;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=texture2D(tA,u+vec2(i,j)*px).rgb*(i==0?2.:1.)*(j==0?2.:1.)/16.;gl_FragColor=vec4(texture2D(tB,u).rgb+c*k,1.);}',{tA:{value:null},tB:{value:null},px:{value:new T.Vector2()},k:{value:1}});
const G={sc:{value:new T.Color()},ex:{value:1},vo:{value:.3},br:{value:.2},ha:{value:.5},om:{value:new T.Vector3(1,1,1)},hl:{value:new T.Vector3(1,1,1)},sa:{value:1.06},vi:{value:.26},ni:{value:0},cx:{value:0}};
const mFi=pass(`varying vec2 u;${PROF}uniform sampler2D tA,tH,tB;uniform mat4 cw;uniform vec3 sc,sd,om,hl;uniform float ex,vo,br,ha,sa,vi,t,av,ni,cx;uniform vec2 rs;
 vec3 film(vec3 c){float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o*.75;float p=max(c.r,max(c.g,c.b));if(p<.74)return c;vec3 e=mix(c,.62+.38*(1.-exp(-(c-.62)/.38)),step(.62,c));float d=1.-.74,n=1.-d*d/(p+d-.74);c*=n/p;return mix(mix(c,vec3(n),1.-1./(.1*(p-n)+1.)),e,.68);}
 void main(){vec3 c=texture2D(tA,u).rgb;float z=zv(u);vec3 P=vec3((u*2.-1.)*-z/pj.xy,z),rd=normalize(mat3(cw)*P);float L=length(P),so=max(dot(rd,sd),0.),ciel=step(700.,-z);
  if(av>.5){vec3 h=texture2D(tH,u).rgb;float m=max(c.r,max(c.g,c.b)),a=mix(h.r,1.,max(smoothstep(.85,1.7,m),smoothstep(35.,120.,L)*.8)*(1.-ciel)+ciel);c*=a+(1.-a)*vec3(.17,.13,.2);c*=mix(1.,.7+.3*h.b,(1.-ciel)*exp(-L*.004));c+=sc*h.g*vo*(.12+.88*pow(so,5.))*(1.-.5*ciel);}
  c+=sc*(1.-exp(-L*.0045))*mix(1.,smoothstep(.32,-.02,rd.y),ciel)*br*(pow(so,7.)+.12*pow(so,2.));
  c+=texture2D(tB,u).rgb*ha;c=film(max(c*ex,0.));
  float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sa);c*=mix(om,hl,smoothstep(.04,.72,l));c=mix(c,c*c*(3.-2.*c),.2);
  vec2 q=(u-.5)*vec2(1.,.92);c*=1.-vi*smoothstep(.16,.62,dot(q,q)*1.7);
  c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c+(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.,1.);}`,{tD,pj,cw,sd,t,tA:{value:null},tH:{value:null},tB:{value:null},av:{value:0},rs:{value:new T.Vector2()},...G});
const jette=()=>{for(const r of [A,D1,D2,...B])if(r){r.depthTexture?.dispose();r.dispose()}A=D1=D2=null;B=[]};
export function init(r){ren=r;const g=r.getContext();ok=!!(g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float'));return ok}
// n : 0 rendu direct, 1 halo et étalonnage, 2 tout
export function niveau(n){n=ok?n:0;if(n==niv)return;niv=n;W=0;if(!n)jette()}
export const actuel=()=>niv;
function taille(){const v=ren.getDrawingBufferSize(new T.Vector2());if(v.x==W&&v.y==H_&&A)return;jette();W=v.x;H_=v.y;const o={type:HF,depthBuffer:false,generateMipmaps:false};A=new T.WebGLRenderTarget(W,H_,{type:HF,samples:W*H_>5e6?2:4,depthTexture:new T.DepthTexture(W,H_,T.UnsignedIntType)});tD.value=A.depthTexture;let w=W>>1,h=H_>>1;if(niv>1){D1=new T.WebGLRenderTarget(w,h,o);D2=new T.WebGLRenderTarget(w,h,o)}for(let i=0;i<(niv>1?6:5)&&Math.min(w,h)>7;i++){B.push(new T.WebGLRenderTarget(w,h,o),new T.WebGLRenderTarget(w,h,o));w>>=1;h>>=1}}
const joue=(m,c)=>{quad.material=m;ren.setRenderTarget(c);ren.render(sc,cam)};
export function rendre(scene,c,sun,tps){if(!niv){ren.render(scene,c);return}const ai=ren.info.autoReset;ren.info.autoReset=false;ren.info.reset();taille();const ac=ren.autoClear;ren.setRenderTarget(A);ren.clear();ren.render(scene,c);info={calls:ren.info.render.calls,triangles:ren.info.render.triangles};const sa=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;ren.autoClear=false;
  const e=c.projectionMatrix.elements;pj.value.set(e[0],e[5],c.near,c.far);cw.value.copy(c.matrixWorld);t.value=tps;sd.value.copy(sun.position).sub(sun.target.position).normalize();G.sc.value.copy(sun.color);
  if(niv>1){const s=sun.shadow,q=mAO.uniforms;q.om.value=sun.castShadow&&s.map?1:0;q.tS.value=s.map?s.map.texture:null;q.sm.value.copy(s.matrix);q.px.value.set(2/W,2/H_);q.ks.value=G.vo.value>.01?1:0;joue(mAO,D1);mFl.uniforms.tA.value=D1.texture;mFl.uniforms.d.value.set(2/W,0);joue(mFl,D2);mFl.uniforms.tA.value=D2.texture;mFl.uniforms.d.value.set(0,2/H_);joue(mFl,D1)}
  let src=A;const n=B.length/2;for(let i=0;i<n;i++){const q=mBa.uniforms;q.tA.value=src.texture;q.px.value.set(.5/src.width,.5/src.height).multiplyScalar(i?1:1);q.s.value=i?0:1.12;joue(mBa,B[i*2]);src=B[i*2]}
  for(let i=n-2;i>=0;i--){const q=mMo.uniforms,p=i==n-2?B[(n-1)*2]:B[(i+1)*2+1];q.tA.value=p.texture;q.tB.value=B[i*2].texture;q.px.value.set(1/p.width,1/p.height);q.k.value=.82;joue(mMo,B[i*2+1])}
  const q=mFi.uniforms;q.tA.value=A.texture;q.tH.value=D1?D1.texture:null;q.tB.value=B[1].texture;q.av.value=D1?1:0;q.rs.value.set(W,H_);joue(mFi,null);ren.autoClear=ac;ren.shadowMap.autoUpdate=sa;ren.info.autoReset=ai}
export const stats=()=>info;
// ---------- Étalonnage : fin d'après-midi, plein jour, couchant, nuit, aube ----------
const L=(a,b,k)=>a+(b-a)*k,V3=(a,b,c)=>new T.Vector3(a,b,c);
const ETA=[{ex:1.03,vo:.5,br:.42,om:V3(.93,.97,1.1),hl:V3(1.04,1.0,.94),sa:1.08},{ex:1.02,vo:.3,br:.22,om:V3(.94,1,1.09),hl:V3(1.02,1.0,.97),sa:1.08},{ex:1.02,vo:.75,br:.62,om:V3(.94,.92,1.14),hl:V3(1.07,.98,.92),sa:1.1},{ex:1.06,vo:.34,br:.2,om:V3(.82,.95,1.2),hl:V3(.99,1.0,1.04),sa:1.02},{ex:1.03,vo:.62,br:.5,om:V3(.96,.95,1.1),hl:V3(1.05,.99,.95),sa:1.05}];
let ca=0;
export function heure(a,b,k,abri,cendre,dt){const p=ETA[a],q=ETA[b];ca+=(abri-ca)*Math.min(1,dt*1.6);G.ex.value=L(p.ex,q.ex,k)*(1+.22*ca);G.vo.value=L(p.vo,q.vo,k)*(1+1.3*ca)*(1-.6*cendre);G.br.value=L(p.br,q.br,k)*(1-cendre*.5);G.om.value.lerpVectors(p.om,q.om,k);G.hl.value.lerpVectors(p.hl,q.hl,k);G.sa.value=L(p.sa,q.sa,k)*(1-.12*cendre);G.ha.value=.5+.25*ca;G.vi.value=.24+.1*ca+.1*cendre}
export const debug={G,ETA};
