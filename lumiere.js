// Lumière : image calculée en haute dynamique, occlusion dans les recoins, rayons de soleil volumétriques, ombres de nuages,
// halo des sources vives, brume éclairée, courbe de film et étalonnage selon l'heure.
import * as T from './three.module.min.js';import {REFLET,U as CU} from './ciel.js';import {BRUITS,GN2} from './fluide.js';import {PO} from './matieres.js';
const HF=T.HalfFloatType,VS='varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',tri=new T.BufferGeometry();tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(tri);quad.frustumCulled=false;const sc=new T.Scene();sc.add(quad);
const pass=(f,un)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:un,depthTest:false,depthWrite:false,toneMapped:false});
const BRUIT=GN2+'float nn(vec2 p){return b2v(p);}\n';
const PROF='uniform sampler2D tD;uniform vec4 pj;float zv(vec2 q){float d=texture2D(tD,q).x;return pj.z*pj.w/((pj.w-pj.z)*d-pj.w);}vec3 vp(vec2 q){float z=zv(q);return vec3((q*2.-1.)*-z/pj.xy,z);}\n';
// Ombres en deux étages : une carte fine autour du joueur, une carte large jusqu'au loin (deuxième soleil, sans lumière propre)
{const C=T.ShaderChunk,a='directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;';let k='lights_fragment_begin',q=C[k];const i=q.indexOf('DirectionalLight directionalLight;');let h=q.slice(0,i),f=q.slice(i);
 f=f.replace(a,`#if NUM_DIR_LIGHT_SHADOWS > 1
 #if UNROLLED_LOOP_INDEX == 0
 if(directLight.visible&&receiveShadow){vec2 oq=abs(vDirectionalShadowCoord[0].xy-.5);float ob=smoothstep(.41,.49,max(oq.x,oq.y)),os=1.;if(ob<1.)os=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,1.,directionalLightShadows[0].shadowBias,1.,vDirectionalShadowCoord[0]);if(ob>0.)os=mix(os,getShadow(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,1.,directionalLightShadows[1].shadowBias,1.,vDirectionalShadowCoord[1]),ob);directLight.color*=os;}
 #endif
 #else
 ${a}
 #endif`).replace(/RE_Direct\( directLight[^;]*;/,x=>`#if !defined( USE_SHADOWMAP ) || NUM_DIR_LIGHT_SHADOWS < 2 || UNROLLED_LOOP_INDEX != 1\n${x}\n#endif`);C[k]=h+f}
// Reflets : les matières lisses montrent le décor de l'image précédente, et le ciel ailleurs
export const RF={rT:{value:null},rV:{value:new T.Matrix4()},rO:{value:new T.Vector4()}};
export function refleter(s){Object.assign(s.uniforms,RF);const C=T.ShaderChunk.envmap_physical_pars_fragment.replace('return envMapColor.rgb * envMapIntensity;','if(roughness<.56&&rO.x>.5){vec3 wp=cameraPosition+inverseTransformDirection(-vViewPosition,viewMatrix);vec4 q=reflet(wp+inverseTransformDirection(normal,viewMatrix)*.04,reflectVec,.09+length(vViewPosition)*.004,roughness);return mix(envMapColor.rgb*envMapIntensity,q.rgb,q.a*smoothstep(.56,.3,roughness));}\n return envMapColor.rgb * envMapIntensity;');s.fragmentShader=s.fragmentShader.replace('#include <envmap_physical_pars_fragment>',REFLET+C)}
const mCo=pass(`varying vec2 u;${'PROF_'}uniform sampler2D tA;uniform vec2 px;void main(){float z=max(-zv(u),0.);vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture2D(tA,u+vec2(i<2?-.5:.5,i==0||i==2?-.5:.5)*px).rgb,vec3(8.));gl_FragColor=vec4(c*.25,z);}`.replace('PROF_',PROF),{tD:{value:null},pj:{value:new T.Vector4()},tA:{value:null},px:{value:new T.Vector2()}});
let ren,ok=false,A,D1,D2,Rf,Rp,E1,E2,E3,E4,img=0,B=[],W=0,H_=0,niv=-1,info={};
const pj={value:new T.Vector4()},tD={value:null},cw={value:new T.Matrix4()},sd={value:new T.Vector3(0,1,0)},t={value:0};
const mAO=pass(`varying vec2 u;${PROF}${BRUIT}uniform mat4 cw,sm;uniform sampler2D tS;uniform vec3 sd;uniform vec2 px;uniform float t,om,ks,nb,gi;
 #include <packing>
 float nuage(vec3 w){vec2 q=(w.xz-sd.xz/max(sd.y,.2)*w.y)*.021+vec2(t*.021,t*.013);return smoothstep(.5,.72,nn(q)*.68+nn(q*2.7)*.32);}
 float jour(vec3 w){vec4 s=sm*vec4(w,1.);if(om<.5||s.x<.01||s.x>.99||s.y<.01||s.y>.99||s.z>1.)return 1.;return step(s.z-.0022,unpackRGBAToDepth(texture2D(tS,s.xy)));}
 void main(){vec3 P=vp(u);float L=-P.z;float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float ao=1.,co=1.;vec3 O=cw[3].xyz,wp=(cw*vec4(P,1.)).xyz,rd=normalize(wp-O);
  vec3 N=vec3(0.,0.,1.);if(L<75.){vec3 a=vp(u+vec2(px.x,0.))-P,b=P-vp(u-vec2(px.x,0.)),c=vp(u+vec2(0.,px.y))-P,d=P-vp(u-vec2(0.,px.y));N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
   if(gi<.5){float R=.62+L*.012,rp=min(R*pj.y*.5/L,.16),s=0.;for(int i=0;i<11;i++){float k=(float(i)+ig)/11.,an=ig*6.283+float(i)*2.4;vec2 o=vec2(cos(an),sin(an))*rp*(k*.92+.03);o.x*=px.x/px.y;vec3 v=vp(u+o)-P;float vv=dot(v,v),vn=dot(v,N)-.012-L*.0012,f=max(R*R-vv,0.);s+=f*f*f*max(vn/(.012+vv),0.);}
   ao=clamp(1.-s*3.1/(pow(R,6.)*11.)*R,0.,1.);ao=mix(ao,1.,smoothstep(40.,75.,L));}}
  float D=min(length(P),46.),v=0.;if(ks>0.){for(int i=0;i<12;i++){float k=(float(i)+ig)/12.;vec3 w=O+rd*D*k*k;v+=jour(w)*(1.-.75*nuage(w))*2.*k;}v=v/12.*(1.-exp(-D*.035));}
  float cl=1.;if(L<700.&&nb>.5){float e=jour(wp);cl=1.-nuage(wp)*e;}
  // Ombre de contact : un court rayon vers le soleil, pour ce qui est trop fin pour la carte d'ombres
  if(gi>.5&&L<60.&&om>.5){vec3 s=normalize((vec4(sd,0.)*cw).xyz);float nl=dot(N,s);if(nl>.03){float lg=.32+L*.022,o=0.;vec3 Q=P+N*(.012+L*.0016);for(int i=0;i<14;i++){float k=(float(i)+ig)/14.;vec3 q=Q+s*lg*k*k;vec2 v2=q.xy*pj.xy/-q.z*.5+.5;if(v2.x<0.||v2.x>1.||v2.y<0.||v2.y>1.)break;float d=zv(v2)-q.z;if(d>.006+L*.0012&&d<.16+L*.02){o=1.-k*k*.6;break;}}if(o>0.)co=1.-o*jour(wp)*smoothstep(.03,.2,nl)*smoothstep(60.,40.,L);}}
  gl_FragColor=vec4(ao,v,cl,co);}`,{tD,pj,cw,sd,t,sm:{value:new T.Matrix4()},tS:{value:null},px:{value:new T.Vector2()},om:{value:0},ks:{value:1},nb:{value:1},gi:{value:0},b2_x:BRUITS.b2_x});
const mFl=pass(`varying vec2 u;${PROF}uniform sampler2D tA;uniform vec2 d;void main(){float z=zv(u),w=.2;vec4 c=texture2D(tA,u)*w;for(int i=-3;i<=3;i++){if(i==0)continue;vec2 q=u+d*float(i);float k=exp(-float(i*i)*.12)*.2*max(0.,1.-abs(zv(q)-z)/(.09+abs(z)*.035));c+=texture2D(tA,q)*k;w+=k;}gl_FragColor=c/w;}`,{tD,pj,tA:{value:null},d:{value:new T.Vector2()}});
// Lumière qui rebondit : autour de chaque point, on parcourt l'image dans quelques directions ; ce qui bouche le ciel prête sa couleur.
// 32 secteurs par tranche : un objet fin ne bouche que les siens (rgb lumière reçue, a ciel visible)
const mGI=pass(`varying vec2 u;uniform sampler2D tC;uniform vec4 pj;uniform vec2 px;uniform float im;
 vec3 pos(vec2 q,float z){return vec3((q*2.-1.)*z/pj.xy,-z);}vec3 pt(vec2 q){return pos(q,texture2D(tC,q).a);}
 uint bi(uint x){x=x-((x>>1u)&0x55555555u);x=(x&0x33333333u)+((x>>2u)&0x33333333u);return(((x+(x>>4u))&0x0F0F0F0Fu)*0x01010101u)>>24u;}
 float ac(float x){float y=abs(x);float r=(-.156583*y+1.5707963)*sqrt(1.-y);return x>=0.?r:3.1415927-r;}
 void main(){float z=texture2D(tC,u).a;if(z>90.||z<.05){gl_FragColor=vec4(0.,0.,0.,1.);return;}
  vec3 P=pos(u,z),a=pt(u+vec2(px.x,0.))-P,b=P-pt(u-vec2(px.x,0.)),c=pt(u+vec2(0.,px.y))-P,d=P-pt(u-vec2(0.,px.y)),N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d)),V=normalize(-P);P+=N*(.006+z*.0012);
  float n1=fract(52.9829189*fract(dot(gl_FragCoord.xy+5.588238*im,vec2(.06711056,.00583715)))),n2=fract(n1*7.13+im*.61803+gl_FragCoord.y*.7549),R=2.6+z*.09,ru=min(R*pj.y*.5/z,.42),ep=.35+z*.03;vec3 li=vec3(0.);float vi=0.;
  for(int s=0;s<2;s++){float ph=(float(s)+n1)*1.5707963;vec2 di=vec2(cos(ph),sin(ph)),du=di*ru*vec2(px.x/px.y,1.);vec3 D=vec3(di,0.),or=D-dot(D,V)*V,ax=normalize(cross(D,V)),pn=N-ax*dot(N,ax);float pl=length(pn),ng=sign(dot(or,pn))*ac(clamp(dot(pn,V)/max(pl,1e-4),0.,1.));uint oc=0u;
   for(int k=0;k<2;k++){float sg=k==0?1.:-1.;for(int j=0;j<7;j++){float e=(float(j)+n2)/7.;vec2 q=u+du*sg*(e*e*.97+.012);if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)break;vec4 t=texture2D(tC,q);if(t.a>400.)continue;vec3 w=pos(q,t.a)-P;float l=length(w);vec3 wn=w/l,wb=normalize(w-V*ep);
     vec2 h=vec2(ac(clamp(dot(wn,V),-1.,1.)),ac(clamp(dot(wb,V),-1.,1.)));h=clamp((sg*h-ng+1.5707963)/3.1415927,0.,1.);if(h.x>h.y)h=h.yx;uint i0=uint(h.x*32.),nb=uint(ceil((h.y-h.x)*32.)),m=nb>=32u?0xFFFFFFFFu:((1u<<nb)-1u);m=i0>31u?0u:m<<i0;uint nv=m&~oc;oc|=m;
     if(nv!=0u){float f=1.-smoothstep(R*.8,R*1.9,l);li+=min(t.rgb,vec3(3.5))*float(bi(nv))/32.*max(dot(N,wn),0.)*f;if(f<1.)oc&=~(l>R*1.6?nv:0u);}}}
   vi+=1.-float(bi(oc))/32.;}
  gl_FragColor=vec4(li*.5*1.5708,vi*.5);}`,{tC:{value:null},pj,px:{value:new T.Vector2()},im:{value:0}});
// Accumulation d'une image à l'autre : le grain disparaît, ce qui vient d'apparaître repart de zéro
const mTe=pass(`varying vec2 u;uniform sampler2D tN,tH,tC,tP;uniform vec4 pj;uniform mat4 cw,av;uniform vec2 px;uniform float dep;void main(){vec4 c=texture2D(tN,u);float z=texture2D(tC,u).a;if(z>90.){gl_FragColor=c;return;}vec4 w=cw*vec4((u*2.-1.)*z/pj.xy,-z,1.),q=av*w;vec2 v=q.xy/q.w*.5+.5;float k=dep;
  if(v.x<0.||v.x>1.||v.y<0.||v.y>1.||q.w<.05)k=0.;else{float d=texture2D(tP,v).a;k*=1.-smoothstep(.03,.09,abs(d-q.w)/q.w);}
  vec4 mi=c,ma=c;for(int i=0;i<4;i++){vec4 e=texture2D(tN,u+vec2(i<2?float(i*2-1):0.,i>1?float(i*2-5):0.)*px*1.5);mi=min(mi,e);ma=max(ma,e);}vec4 g=(ma-mi)*.75+.03;gl_FragColor=mix(c,clamp(texture2D(tH,v),mi-g,ma+g),k);}`,{tN:{value:null},tH:{value:null},tC:{value:null},tP:{value:null},pj,cw,av:{value:new T.Matrix4()},px:{value:new T.Vector2()},dep:{value:0}});
const mBa=pass('varying vec2 u;uniform sampler2D tA;uniform vec2 px;uniform float s;void main(){vec3 c=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.)*px;vec3 a=min(texture2D(tA,u+o).rgb,vec3(24.));float k=1.;if(s>0.){float m=max(a.r,max(a.g,a.b)),q=clamp(m-s+.3,0.,.6);a*=max(q*q/1.2,m-s)/max(m,.001);k=1./(1.+m*.6);}c+=a*k;w+=k;}gl_FragColor=vec4(max(c/w,0.),1.);}',{tA:{value:null},px:{value:new T.Vector2()},s:{value:0}});
const mMo=pass('varying vec2 u;uniform sampler2D tA,tB;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=texture2D(tA,u+vec2(i,j)*px).rgb*(i==0?2.:1.)*(j==0?2.:1.)/16.;gl_FragColor=vec4(texture2D(tB,u).rgb+c*k,1.);}',{tA:{value:null},tB:{value:null},px:{value:new T.Vector2()},k:{value:1}});
const G={sc:{value:new T.Color()},ex:{value:1},vo:{value:.3},br:{value:.2},ha:{value:.5},om:{value:new T.Vector3(1,1,1)},hl:{value:new T.Vector3(1,1,1)},sa:{value:1.06},vi:{value:.26},ni:{value:0},cx:{value:0}};
const mFi=pass(`varying vec2 u;${PROF}uniform sampler2D tA,tH,tB,tG;uniform mat4 cw;uniform vec3 hz;uniform float gi,bh;uniform vec3 sc,sd,om,hl;uniform float ex,vo,br,ha,sa,vi,t,av,ni,cx;uniform vec2 rs;uniform vec4 sp;
 vec3 film(vec3 c){float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o*.75;float p=max(c.r,max(c.g,c.b));if(p<.74)return c;vec3 e=mix(c,.62+.38*(1.-exp(-(c-.62)/.38)),step(.62,c));float d=1.-.74,n=1.-d*d/(p+d-.74);c*=n/p;return mix(mix(c,vec3(n),1.-1./(.1*(p-n)+1.)),e,.68);}
 vec3 tm(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}
 void main(){vec3 c=texture2D(tA,u).rgb;{vec2 e=1./rs;vec3 a=tm(texture2D(tA,u+vec2(e.x,0.)).rgb),b=tm(texture2D(tA,u-vec2(e.x,0.)).rgb),g=tm(texture2D(tA,u+vec2(0.,e.y)).rgb),h=tm(texture2D(tA,u-vec2(0.,e.y)).rgb),k=tm(c),mi=min(k,min(min(a,b),min(g,h))),ma=max(k,max(max(a,b),max(g,h)));k=clamp(k+(k*4.-a-b-g-h)*.16,mi,ma);c=k/max(1.-max(k.r,max(k.g,k.b)),.004);}float z=zv(u);vec3 P=vec3((u*2.-1.)*-z/pj.xy,z),rd=normalize(mat3(cw)*P);float L=length(P),so=max(dot(rd,sd),0.),ciel=step(700.,-z);
  if(av>.5){vec3 h=texture2D(tH,u).rgb;vec4 g=gi>.5?texture2D(tG,u):vec4(0.,0.,0.,h.r);float m=max(c.r,max(c.g,c.b)),a=mix(gi>.5?smoothstep(-.05,.86,g.a):g.a,1.,max(smoothstep(.85,1.7,m),smoothstep(35.,120.,L)*.8)*(1.-ciel)+ciel);if(gi>.5){c*=mix(1.,texture2D(tH,u).a,.62*(1.-ciel));vec3 al=min(c*1.5,c/max(m,.02)*.85);c*=a+(1.-a)*vec3(.15,.12,.17);c+=al*g.rgb*gi*(1.-ciel);}else c*=a+(1.-a)*vec3(.17,.13,.2);c*=mix(1.,.7+.3*h.b,(1.-ciel)*exp(-L*.004));c+=sc*h.g*vo*(.12+.88*pow(so,5.))*(1.-.5*ciel);}
  c+=sc*(1.-exp(-L*.0045))*mix(1.,smoothstep(.32,-.02,rd.y),ciel)*br*(pow(so,7.)+.12*pow(so,2.));
  // Brume de hauteur : posée dans les creux, dorée face au soleil
  if(bh>0.&&ciel<.5){float oy=cw[3].y,k=.16,q=rd.y*k,e=exp(-max(oy-1.5,-6.)*k)*(abs(q)>1e-4?(1.-exp(-q*L))/q:L);float f=(1.-exp(-max(e,0.)*bh))*smoothstep(6.,60.,L);c=mix(c,hz*.92+sc*(.05+.3*pow(so,6.)),min(f,.62));}
  c+=texture2D(tB,u).rgb*ha;
  if(sp.z>0.){float o=0.;for(int i=0;i<8;i++){float an=float(i)*.785;o+=step(700.,-zv(clamp(sp.xy+vec2(cos(an)/rs.x*rs.y,sin(an))*.013,0.,1.)));}o=o/8.*sp.z;if(o>0.){vec2 as=vec2(rs.x/rs.y,1.),d=(u-sp.xy)*as,cc=(vec2(.5)-sp.xy);float l=length(d),an=atan(d.y,d.x);
   vec3 f=sc*(.05/(1.+l*l*42.)+.028*pow(max(0.,1.-l*1.25),3.)*(.7+.3*sin(an*12.+t*.15)*sin(an*7.-1.)));for(int i=0;i<5;i++){float k=float(i),w=k*.37+.55;vec2 g=(u-(sp.xy+cc*w*(1.+k*.18)))*as;float R=.022+.028*fract(k*.618+.2),q=length(g)/R;f+=sc*vec3(1.,.72+.1*k,.35+.2*k)*.014*smoothstep(1.,.82,q)*(.35+.65*smoothstep(.55,1.,q));}c+=f*o;}}c=film(max(c*ex,0.));
  float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sa);c*=mix(om,hl,smoothstep(.04,.72,l));c=mix(c,c*c*(3.-2.*c),.2);
  vec2 q=(u-.5)*vec2(1.,.92);c*=1.-vi*smoothstep(.16,.62,dot(q,q)*1.7);
  c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c+(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.,1.);}`,{tD,pj,cw,sd,t,tA:{value:null},tH:{value:null},tB:{value:null},tG:{value:null},gi:{value:0},bh:{value:.0045},hz:CU.h,av:{value:0},rs:{value:new T.Vector2()},sp:{value:new T.Vector4()},...G});
const jette=()=>{RF.rO.value.x=0;for(const r of [A,D1,D2,Rf,Rp,E1,E2,E3,E4,...B])if(r){r.depthTexture?.dispose();r.dispose()}A=D1=D2=Rf=Rp=E1=E2=E3=E4=null;B=[]};
export function init(r){ren=r;const g=r.getContext();ok=!!(g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float'));return ok}
// n : 0 rendu direct, 1 halo et étalonnage, 2 occlusion et reflets, 3 lumière qui rebondit et ombres de contact
export function niveau(n){n=ok?n:0;if(n==niv)return;niv=n;PO.value=n>2?1:0;W=0;if(!n)jette()}
export const actuel=()=>niv;
// Adoucissement des bords : 4 points, ou 2 sur un appareil modeste
let ech=4;export function bords(n){if(n==ech)return;ech=n;W=0}
// Prépare les matières pour la même cible que le rendu réel
export function preparer(scene,c){const r=ren.getRenderTarget();if(niv){taille();ren.setRenderTarget(A)}const p=ren.compileAsync(scene,c);ren.setRenderTarget(r);return p}
function taille(){const v=ren.getDrawingBufferSize(new T.Vector2());if(v.x==W&&v.y==H_&&A)return;jette();W=v.x;H_=v.y;const o={type:HF,depthBuffer:false,generateMipmaps:false};A=new T.WebGLRenderTarget(W,H_,{type:HF,samples:Math.min(ech,W*H_>5e6?2:4),depthTexture:new T.DepthTexture(W,H_,T.UnsignedIntType)});tD.value=A.depthTexture;let w=W>>1,h=H_>>1;if(niv>1){Rf=new T.WebGLRenderTarget(w,h,{...o,minFilter:T.NearestFilter,magFilter:T.NearestFilter});RF.rT.value=Rf.texture;D1=new T.WebGLRenderTarget(w,h,o);D2=new T.WebGLRenderTarget(w,h,o)}if(niv>2){const n={...o,minFilter:T.NearestFilter,magFilter:T.NearestFilter};Rp=new T.WebGLRenderTarget(w,h,n);E1=new T.WebGLRenderTarget(w,h,o);E2=new T.WebGLRenderTarget(w,h,o);E3=new T.WebGLRenderTarget(w,h,o);E4=new T.WebGLRenderTarget(w,h,o);img=0}for(let i=0;i<(niv>1?6:5)&&Math.min(w,h)>7;i++){B.push(new T.WebGLRenderTarget(w,h,o),new T.WebGLRenderTarget(w,h,o));w>>=1;h>>=1}}
const joue=(m,c)=>{quad.material=m;ren.setRenderTarget(c);ren.render(sc,cam)};
// coupe : rectangle de l'écran [x,y,l,h] de 0 à 1 à calculer, le reste étant caché (l'article vu par le trou d'un coffre)
let coupe=null;const couper=v=>{for(const q of [A,D1,D2,Rf])if(q){q.scissorTest=!!v;if(v)q.scissor.set(v[0]*q.width|0,v[1]*q.height|0,Math.ceil(v[2]*q.width)+1,Math.ceil(v[3]*q.height)+1);else q.scissor.set(0,0,q.width,q.height)}};
export function rendre(scene,c,sun,tps){if(!niv){ren.render(scene,c);return}const ai=ren.info.autoReset;ren.info.autoReset=false;ren.info.reset();taille();const ac=ren.autoClear;ren.setRenderTarget(A);ren.clear();if(coupe){couper(coupe);ren.setRenderTarget(A)}ren.render(scene,c);info={calls:ren.info.render.calls,triangles:ren.info.render.triangles};const sa=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;ren.autoClear=false;
  const e=c.projectionMatrix.elements;pj.value.set(e[0],e[5],c.near,c.far);cw.value.copy(c.matrixWorld);t.value=tps;sd.value.copy(sun.position).sub(sun.target.position).normalize();G.sc.value.copy(sun.color);
  const plein=niv>2&&!vitrine;if(niv>1){const s=sun.shadow,q=mAO.uniforms;q.om.value=sun.castShadow&&s.map?1:0;q.tS.value=s.map?s.map.texture:null;q.sm.value.copy(s.matrix);q.px.value.set(2/W,2/H_);q.ks.value=G.vo.value>.01?1:0;q.gi.value=plein?1:0;joue(mAO,D1);mFl.uniforms.tA.value=D1.texture;mFl.uniforms.d.value.set(2/W,0);joue(mFl,D2);mFl.uniforms.tA.value=D2.texture;mFl.uniforms.d.value.set(0,2/H_);joue(mFl,D1)}
  if(Rf){if(Rp){const x=Rf;Rf=Rp;Rp=x;RF.rT.value=Rf.texture}const q=mCo.uniforms;q.tD.value=tD.value;q.pj.value.copy(pj.value);q.tA.value=A.texture;q.px.value.set(1/W,1/H_);joue(mCo,Rf);const av=AV.copy(RF.rV.value);RF.rV.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);RF.rO.value.x=1;
   if(plein){const p=mGI.uniforms;p.tC.value=Rf.texture;p.px.value.set(1/Rf.width,1/Rf.height);p.im.value=img%64;joue(mGI,E1);const h=mTe.uniforms;h.tN.value=E1.texture;h.tH.value=E3.texture;h.tC.value=Rf.texture;h.tP.value=Rp.texture;h.av.value.copy(av);h.px.value.copy(p.px.value);h.dep.value=img++?.9:0;joue(mTe,E2);const x=E3;E3=E2;E2=x;mFl.uniforms.tA.value=E3.texture;mFl.uniforms.d.value.set(1.5/Rf.width,0);joue(mFl,E1);mFl.uniforms.tA.value=E1.texture;mFl.uniforms.d.value.set(0,1.5/Rf.height);joue(mFl,E4)}else img=0}
  let src=A;const n=B.length/2;for(let i=0;i<n;i++){const q=mBa.uniforms;q.tA.value=src.texture;q.px.value.set(.5/src.width,.5/src.height).multiplyScalar(i?1:1);q.s.value=i?0:1.12;joue(mBa,B[i*2]);src=B[i*2]}
  for(let i=n-2;i>=0;i--){const q=mMo.uniforms,p=i==n-2?B[(n-1)*2]:B[(i+1)*2+1];q.tA.value=p.texture;q.tB.value=B[i*2].texture;q.px.value.set(1/p.width,1/p.height);q.k.value=.82;joue(mMo,B[i*2+1])}
  const q=mFi.uniforms;q.tA.value=A.texture;q.tH.value=D1?D1.texture:null;q.tB.value=B[1].texture;q.av.value=D1?1:0;q.tG.value=plein?E4.texture:null;q.gi.value=plein?rebond:0;q.bh.value=vitrine?0:brume;q.rs.value.set(W,H_);{const s=SP.copy(sd.value).multiplyScalar(500).add(CP.setFromMatrixPosition(c.matrixWorld)).project(c),k=SP.z<1?Math.max(0,1-Math.max(Math.abs(s.x),Math.abs(s.y))):0;q.sp.value.set(s.x*.5+.5,s.y*.5+.5,sun.position.y>sun.target.position.y?Math.min(1,k*5)*eclat:0,0)}joue(mFi,null);ren.autoClear=ac;ren.shadowMap.autoUpdate=sa;ren.info.autoReset=ai}
const AV=new T.Matrix4();let vitrine=false,rebond=1.35,brume=.0045;export const regle=(r,b)=>{rebond=r;brume=b};const SP=new T.Vector3(),CP=new T.Vector3();let eclat=1;export const eclats=v=>eclat=v;
// Vitrine de la boutique : mêmes effets, réglés comme un studio photo
const GS={ex:1.0,vo:0,br:0,ha:.62,sa:1.12,vi:.3},ST=new T.Vector3(1,1,1);
export function studio(scene,c,key,zone){if(zone){const w=innerWidth,h=innerHeight;ren.setScissor(zone[0]*w,zone[1]*h,zone[2]*w,zone[3]*h);ren.setScissorTest(true);coupe=zone;try{studio(scene,c,key)}finally{ren.setScissorTest(false);coupe=null;if(niv)couper(null)}return}if(!niv){ren.render(scene,c);return}const m={},o=G.om.value,h=G.hl.value;for(const k in GS){m[k]=G[k].value;G[k].value=GS[k]}G.om.value=ST;G.hl.value=ST;const e=eclat,r=RF.rO.value.x;eclat=0;RF.rO.value.x=0;mAO.uniforms.nb.value=0;vitrine=true;rendre(scene,c,key,0);vitrine=false;RF.rO.value.x=0;img=0;mAO.uniforms.nb.value=1;eclat=e;for(const k in m)G[k].value=m[k];G.om.value=o;G.hl.value=h}
export const stats=()=>info;
// ---------- Étalonnage : fin d'après-midi, plein jour, couchant, nuit, aube ----------
const L=(a,b,k)=>a+(b-a)*k,V3=(a,b,c)=>new T.Vector3(a,b,c);
const ETA=[{ex:1.03,vo:.5,br:.42,om:V3(.93,.97,1.1),hl:V3(1.04,1.0,.94),sa:1.08},{ex:1.02,vo:.3,br:.22,om:V3(.94,1,1.09),hl:V3(1.02,1.0,.97),sa:1.08},{ex:1.02,vo:.75,br:.62,om:V3(.94,.92,1.14),hl:V3(1.07,.98,.92),sa:1.1},{ex:1.06,vo:.34,br:.2,om:V3(.82,.95,1.2),hl:V3(.99,1.0,1.04),sa:1.02},{ex:1.03,vo:.62,br:.5,om:V3(.96,.95,1.1),hl:V3(1.05,.99,.95),sa:1.05}];
let ca=0;
export function heure(a,b,k,abri,cendre,dt){const p=ETA[a],q=ETA[b];ca+=(abri-ca)*Math.min(1,dt*1.6);G.ex.value=L(p.ex,q.ex,k)*(1+.22*ca);G.vo.value=L(p.vo,q.vo,k)*(1+1.3*ca)*(1-.6*cendre);G.br.value=L(p.br,q.br,k)*(1-cendre*.5);G.om.value.lerpVectors(p.om,q.om,k);G.hl.value.lerpVectors(p.hl,q.hl,k);G.sa.value=L(p.sa,q.sa,k)*(1-.12*cendre);G.ha.value=.5+.25*ca;G.vi.value=.24+.1*ca+.1*cendre}
export const debug={G,ETA};
