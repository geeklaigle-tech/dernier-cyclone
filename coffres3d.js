// La salle des coffres du Comptoir, en 3D : un mur d'acier, jusqu'à trois portes blindées, et la caméra qui s'en approche puis les traverse.
// Unité : le rayon d'une porte. Le mur est en z = 0, la caméra regarde vers -z. L'image sort avec sa transparence :
// le trou d'une porte ouverte reste vide, l'aperçu de l'article, dessiné juste avant, s'y voit donc en vrai.
import * as T from './three.module.min.js';
const PI=Math.PI,TAN=Math.tan(15*PI/180),FOND=.72,TROU=.92,BORD=.394;// BORD : rayon de la porte, en part de la largeur de sa case
const V=(x,y,z)=>new T.Vector3(x,y,z),lisse=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x)),part=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
let ren,tel,sc,cam,cible,quad,psc,qsc,qcam,halo=0,cle,mur,poussiere,rais,vapeur,mats,G,portes=[],plan='',t=0,flash=0,W=0,H=0;

// ---------- Formes ----------
// Pièce tournée : profil [rayon, z] suivi du centre vers l'extérieur ; chaque arête est adoucie pour accrocher la lumière
function tour(P,n=72,b=.012){const D=2;if(n>8)n=Math.max(8,Math.round(n*(tel?n>60?.7:.6:.8)));const Q=[],N=P.length,dir=(a,c)=>{const x=c[0]-a[0],y=c[1]-a[1],l=Math.hypot(x,y)||1;return[x/l,y/l,l]};
  for(let i=0;i<N;i++){const p=P[i],a=P[i-1],c=P[i+1];if(!a||!c){const d=a?dir(a,p):dir(p,c);Q.push([p[0],p[1],-d[1],d[0]]);continue}const u=dir(a,p),v=dir(p,c),r=Math.min(b,u[2]*.45,v[2]*.45);
    for(let k=0;k<=D;k++){const q=k/D,x0=p[0]-u[0]*r,y0=p[1]-u[1]*r,x1=p[0]+v[0]*r,y1=p[1]+v[1]*r,m=1-q;let nx=-u[1]*m-v[1]*q,ny=u[0]*m+v[0]*q;const l=Math.hypot(nx,ny)||1;Q.push([x0*m*m+2*p[0]*m*q+x1*q*q,y0*m*m+2*p[1]*m*q+y1*q*q,nx/l,ny/l])}}
  const pos=[],nor=[],uv=[],ix=[];let L=0;Q.forEach((q,i)=>{if(i)L+=Math.hypot(q[0]-Q[i-1][0],q[1]-Q[i-1][1]);for(let j=0;j<=n;j++){const a=j/n*2*PI,c=Math.cos(a),s=Math.sin(a);pos.push(q[0]*c,q[0]*s,q[1]);nor.push(q[2]*c,q[2]*s,q[3]);uv.push(j/n*2,L*1.7)}});
  for(let i=0;i<Q.length-1;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,c=a+n+1;ix.push(a,c,c+1,a,c+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);return g}
const tige=(r,l,n=18,b=.012)=>tour([[0,l/2],[r,l/2],[r,-l/2],[0,-l/2]],n,b);
function bloc(w,h,d,b=.018,r=.03){const s=new T.Shape(),x=w/2-b,y=h/2-b;r=Math.min(r,x*.9,y*.9);s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelThickness:b,bevelSize:b,bevelSegments:tel?1:2,curveSegments:tel?3:5});g.translate(0,0,-d/2+b);return g}
const M=(x=0,y=0,z=0,a=0,b=0,c=0)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(a,b,c,'ZYX')),V(1,1,1));
// Chaque forme n'est dépliée qu'une fois, même posée cent fois : le mur se monte en quelques millisecondes
const plats=new WeakMap(),aplat=g=>{let q=plats.get(g);if(!q){const h=g.index?g.toNonIndexed():g;q=['position','normal','uv'].map(k=>h.attributes[k].array);plats.set(g,q)}return q};
function souder(L){const Q=L.map(([g,m])=>[aplat(g),m]),n=Q.reduce((s,[q])=>s+q[0].length/3,0),P=new Float32Array(n*3),N=new Float32Array(n*3),U_=new Float32Array(n*2),R=new T.Matrix3();let i=0;
  for(const [[p,q,u],m] of Q){U_.set(u,i*2);if(!m){P.set(p,i*3);N.set(q,i*3);i+=p.length/3;continue}const e=m.elements,r=R.getNormalMatrix(m).elements;
   for(let j=0,k=i*3;j<p.length;j+=3,k+=3){const x=p[j],y=p[j+1],z=p[j+2],a=q[j],b=q[j+1],c=q[j+2],nx=r[0]*a+r[3]*b+r[6]*c,ny=r[1]*a+r[4]*b+r[7]*c,nz=r[2]*a+r[5]*b+r[8]*c,l=1/(Math.hypot(nx,ny,nz)||1);P[k]=e[0]*x+e[4]*y+e[8]*z+e[12];P[k+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[k+2]=e[2]*x+e[6]*y+e[10]*z+e[14];N[k]=nx*l;N[k+1]=ny*l;N[k+2]=nz*l}i+=p.length/3}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U_,2));return g}
const rond=(n,f,d=0)=>[...Array(n)].map((_,i)=>f((i+d)/n*2*PI,i));

// ---------- Matières ----------
function toile(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const x=new T.CanvasTexture(c);x.wrapS=x.wrapT=T.RepeatWrapping;x.anisotropy=4;return x}
// Métal brossé : des rayures fines dans le sens du tournage
const brosse=()=>{let s=7;const R=()=>(s=s*16807%2147483647)/2147483647;return toile(512,512,(x,w,h)=>{x.fillStyle='#999';x.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const v=R()*255|0;x.fillStyle=`rgba(${v},${v},${v},${.03+R()*.09})`;const l=60+R()*420,a=R()*w,y=R()*h|0;x.fillRect(a,y,l,1);x.fillRect(a-w,y,l,1)}})};
// Un métal de studio écrit pour cette salle : le décor reflété (un dégradé et cinq panneaux lumineux) est calculé par formule,
// sans texture d'environnement, avec une ombre portée à quatre points. Bien plus léger que la matière standard, pour le même éclat
const LIBRE=new T.DataTexture(new Uint8Array(16).fill(255),2,2);LIBRE.needsUpdate=true;
const U={om:{value:LIBRE},omM:{value:new T.Matrix4()},pP:{value:new T.Vector3()},pC:{value:new T.Color(0)}};
const dirs=[[-3,9,6],[-12,1,5],[12,0,6],[0,3.5,13],[0,-10,6],[-3.4,6.5,8]].map(d=>{const v=V(...d).normalize();return`vec3(${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)})`});
const VM='varying vec3 vN,vW;varying vec2 q;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;q=uv;gl_Position=projectionMatrix*viewMatrix*w;}';
const FM=`#include <packing>
varying vec3 vN,vW;varying vec2 q;uniform vec3 c,pP,pC;uniform float ru,me;uniform vec2 kr;uniform sampler2D br,om;uniform mat4 omM;
vec3 lobe(vec3 R,vec3 d,vec3 l,float w,float a){float s=w*w+a;return l*(w*w/s)*exp((dot(R,d)-1.)*1.6/s);}
float ombre(vec3 w){vec4 s=omM*vec4(w,1.);if(s.x<=0.||s.x>=1.||s.y<=0.||s.y>=1.)return 1.;vec2 z=vec2(textureSize(om,0)),t=s.xy*z-.5,f=fract(t);ivec2 i=ivec2(floor(t));float d=s.z-.0009;
 #define P(x,y) step(d,unpackRGBAToDepth(texelFetch(om,i+ivec2(x,y),0)))
 return mix(mix(P(0,0),P(1,0),f.x),mix(P(0,1),P(1,1),f.x),f.y);}
void main(){vec3 N=normalize(vN),W=normalize(cameraPosition-vW),R=reflect(-W,N);float r=clamp(ru*(.2+texture2D(br,q*kr).g*1.35),.08,1.),a=r*r,b=a*.62,nl=dot(N,${dirs[5]}),o=nl>0.?ombre(vW+N*.012):0.;
 vec3 e=mix(vec3(.02,.035,.045),vec3(.17,.26,.31),smoothstep(-.7-a,.9+a,R.y));
 e+=lobe(R,${dirs[0]},vec3(8.,6.3,4.4),.34,b)*(.35+.65*o)+lobe(R,${dirs[1]},vec3(1.35,3.1,4.4),.3,b)+lobe(R,${dirs[2]},vec3(3.5,2.,.9),.27,b)+lobe(R,${dirs[3]},vec3(2.2),.24,b)+lobe(R,${dirs[4]},vec3(.18,.52,.62),.5,b);
 e+=vec3(2.6,1.95,1.25)*o*min(.08/(a*a+.012),7.)*exp((dot(R,${dirs[5]})-1.)*.5/(a*a+.004));
 vec3 L=pP-vW;float d2=dot(L,L);L/=sqrt(d2);vec3 pt=pC*max(dot(N,L)+.15,0.)/(d2+.35);e+=pt*(.25+1.2*exp((dot(R,L)-1.)*2./(b+.12)));
 e*=.78;float F=pow(max(0.,1.-max(dot(N,W),0.)),5.);vec3 di=c*(mix(vec3(.05,.07,.08),vec3(.2,.27,.3),N.y*.5+.5)+vec3(1.25,1.05,.8)*max(nl,0.)*o+pt*.4);
 gl_FragColor=vec4(mix(di+e*(.045+F*.4),c*e+(1.-c)*e*F*.5,me),1.);}`;
function matieres(){const br=brosse(),m=(c,ru,k=[1,1],me=1)=>new T.ShaderMaterial({uniforms:{...U,c:{value:new T.Color(c)},ru:{value:ru},me:{value:me},kr:{value:new T.Vector2(...k)},br:{value:br}},vertexShader:VM,fragmentShader:FM});
  return{acier:m(0x86a5b0,.6),sombre:m(0x2c444e,.66),laiton:m(0xe89c30,.42),chrome:m(0xe4eef2,.26),rouge:m(0xe8371c,.3,[1,1],0),plaque:m(0x47717f,.72,[.22,.62]),creux:m(0x16262d,.9)}}

// ---------- La porte ----------
const VERROUS=[30,90,150,210,270,330].map(a=>a*PI/180),CH=-1.21,CZ=.3;
function geometries(){const f=(a,r,z,x=0)=>M(Math.cos(a)*r,Math.sin(a)*r,z,0,0,a+x),g={},ecrou=souder([[tour([[0,.035],[.03,.033],[.045,.02],[.05,-.01]],6,.004)]]);
  // Bâti : couloir à gradins, collerette, anneau de laiton boulonné, gâches et charnière
  g.bAcier=souder([[tour([[TROU,-.32],[.97,-.32],[.97,-.14],[1.02,-.14],[1.02,.075],[1.085,.075],[1.085,-.05]],96)],...[-.3,.3].map(y=>[bloc(.2,.2,.3,.02),M(CH,y,.16)])]);
  g.bLaiton=souder([[tour([[1.075,.02],[1.075,.1],[1.1,.13],[1.215,.13],[1.25,.095],[1.25,-.05]],96,.014)]]);
  g.bSombre=souder([...VERROUS.map(a=>[bloc(.17,.2,.16,.018),f(a,1.165,.15)]),[tour([[1.24,.04],[1.31,.04],[1.335,-.02]],96)]]);
  g.bChrome=souder([...rond(18,a=>a,.5).filter(a=>!VERROUS.some(v=>Math.abs(Math.atan2(Math.sin(a-v),Math.cos(a-v)))<.12)&&Math.abs(a-PI)>.4).map(a=>[ecrou,f(a,1.16,.128)])]);
  g.couloir=tour([[TROU,-FOND],[TROU,-.31]],72,0);
  // Battant, dessiné autour du centre de la porte
  g.pAcier=souder([[tour([[.55,.03],[.58,.05],[.64,.115],[.93,.115],[1,.06],[1,-.1],[.95,-.1],[.95,-.22],[.9,-.22],[.9,-.33],[.74,-.33],[.7,-.37],[.3,-.37]],96)],...[-.3,.3].map(y=>[bloc(.62,.15,.12,.02),M(CH+.29,y,.205)])]);
  g.pSombre=souder([[tour([[0,.04],[.57,.04]],72)],[tour([[.3,-.36],[.28,-.41],[0,-.41]],48)],...VERROUS.map(a=>[bloc(.15,.2,.13,.02),f(a,.79,.15)]),...rond(4,a=>[bloc(.5,.07,.05,.012),f(a,.48,-.39)],.5)]);
  g.pLaiton=souder([[new T.TorusGeometry(.585,.024,10,96),M(0,0,.066)],[tour([[.955,.09],[.965,.1],[.985,.083]],96,.004)],[tour([[0,.2],[.1,.2],[.13,.17],[.17,.09],[.24,.075],[.25,.03]],48,.012)],[new T.TorusGeometry(.6,.03,8,72),M(0,0,-.375)],...[-.3,.3].map(y=>[tige(.082,.23,24),M(CH,y,CZ,PI/2)])]);
  g.pChrome=souder([...rond(24,a=>[ecrou,f(a,.885,.112).scale(V(.62,.62,.8))]),...rond(10,a=>[tige(.055,.2,20,.018),new T.Matrix4().multiplyMatrices(f(a,.97,-.275),M(0,0,0,0,PI/2))],.5),[tige(.05,.95,20),M(CH,0,CZ,PI/2)],...rond(36,(a,i)=>[bloc(i%3?.035:.07,.012,.012,.003),f(a,.5-(i%3?.0:.017),.045)])]);
  g.verrou=souder([[tige(.05,.52,22,.02),M(0,0,0,0,PI/2)]]);
  // Volant : moyeu, couronne, quatre bras et leurs poignées
  g.vLaiton=souder([[tour([[0,.44],[.07,.43],[.11,.39],[.12,.32],[.075,.28],[.07,.12]],40,.014)],[new T.TorusGeometry(.33,.036,16,72),M(0,0,.35)],...rond(4,a=>[tige(.03,.42,16),new T.Matrix4().multiplyMatrices(f(a,.28,.35),M(0,0,0,0,PI/2))],.5)]);
  g.vRouge=souder(rond(4,a=>[tour([[0,.2],[.045,.195],[.07,.16],[.062,.09],[.042,.02],[.05,0],[.05,-.02]],24,.02),new T.Matrix4().multiplyMatrices(f(a,.47,.35),M(0,0,0,0,PI/2))],.5));
  g.disque=new T.CircleGeometry(TROU+.02,64);g.voyant=tour([[0,.03],[.02,.028],[.032,.012],[.034,0]],18,.006);g.anneau=new T.RingGeometry(1.25,1.95,72,1);return g}
const COUL=[0xb9c8cf,0xffa565,0x6ff0dd,0xffcf5a].map(c=>new T.Color(c));
// Du plus proche au plus lointain, pour ne pas calculer ce qui sera caché : volant, battant, bâti, puis le mur
function porte(){const g=new T.Group(),b=new T.Group(),v=new T.Group(),m=(geo,mat,o=g)=>{const x=new T.Mesh(geo,mat);x.castShadow=true;x.renderOrder=o==v?-3:o==g?-1:-2;o.add(x);return x};
  m(G.bAcier,mats.acier);m(G.bLaiton,mats.laiton);m(G.bSombre,mats.sombre);m(G.bChrome,mats.chrome).castShadow=false;
  const co=m(G.couloir,new T.ShaderMaterial({uniforms:{c:{value:new T.Color()},k:{value:0}},vertexShader:'varying float z;varying vec2 q;void main(){z=position.z;q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float z;varying vec2 q;uniform vec3 c;uniform float k;void main(){float f=smoothstep(-.31,-.72,z),l=smoothstep(.05,.0,abs(z+.52));gl_FragColor=vec4(vec3(.012,.02,.025)+c*k*(.06+f*.3+l*.9),1.);}'}));co.castShadow=false;
  const di=new T.Mesh(G.disque,new T.ShaderMaterial({transparent:true,uniforms:{i:{value:null},o:{value:0}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    // L'image est déjà développée : on inverse la courbe de film appliquée à la fin
    fragmentShader:'varying vec2 q;uniform sampler2D i;uniform float o;void main(){vec3 y=pow(texture2D(i,q).rgb,vec3(2.2))*.985;y*=mix(.5,1.,smoothstep(.5,.4,length(q-.5)));vec3 a=2.51-2.43*y,b=.03-.59*y;gl_FragColor=vec4((-b+sqrt(b*b+.56*a*y))/(2.*a),o);}'}));di.position.z=-.42;di.visible=false;g.add(di);
  b.position.set(CH,0,CZ);const c=new T.Group();c.position.set(-CH,0,-CZ);b.add(c);g.add(b);m(G.pAcier,mats.acier,c);m(G.pSombre,mats.sombre,c);m(G.pLaiton,mats.laiton,c);m(G.pChrome,mats.chrome,c).castShadow=false;
  const ve=VERROUS.map(a=>{const x=m(G.verrou,mats.chrome,c);x.position.z=.15;x.rotation.z=a;return x});c.add(v);m(G.vLaiton,mats.laiton,v);m(G.vRouge,mats.rouge,v);
  const vo=[-1,0,1].map(i=>{const x=m(G.voyant,new T.MeshBasicMaterial({color:0xff2a10}),c),a=PI/2+i*.3;x.position.set(Math.cos(a)*.42,Math.sin(a)*.42,.04);x.castShadow=false;return x.material});
  // Ombre de contact du bâti sur le mur
  const om=new T.Mesh(G.anneau,new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 p;void main(){float r=length(p-vec2(.03,-.07));gl_FragColor=vec4(0.,.01,.015,.72*pow(smoothstep(1.72,1.22,r),1.6));}'}));om.position.z=.012;om.material.polygonOffset=true;om.material.polygonOffsetFactor=om.material.polygonOffsetUnits=-2;g.add(om);
  sc.add(g);return{g,b,v,ve,vo,di,co,om,ang:0,dev:0,tr:0,surv:0,vise:0,r:0,img:null}}
// Pose d'une porte. ang : ouverture en radians, dev : verrous retirés 0-1, tr : tours de volant
function poser(p){p.b.rotation.y=-p.ang;p.v.rotation.z=-(p.tr*2*PI+p.surv*.3);p.ve.forEach((x,i)=>{const r=.86-.2*p.dev,a=VERROUS[i];x.position.x=Math.cos(a)*r;x.position.y=Math.sin(a)*r});
  p.vo.forEach((m,i)=>{const on=p.dev>=1||p.tr>(i+1)*.42;m.color.set(on?0x37ff7a:0xff2a10).multiplyScalar(on?2.2:1.3+p.surv*1.5)});const u=p.co.material.uniforms;u.c.value.copy(COUL[p.r]);u.k.value=Math.min(1,p.ang*3);p.co.visible=p.ang>.001;p.di.visible=!!p.img&&p.ang>.001&&p.di.material.uniforms.o.value>.002;p.di.renderOrder=2}

// ---------- Le mur ----------
function murer(L,u){if(mur){sc.remove(mur);mur.traverse(o=>o.geometry?.dispose())}mur=new T.Group();const lx=W*u/2+4,ly=H*u/2+1.5,xs=L.map(p=>p.x),dx=L.length>1?Math.abs(L[1].x-L[0].x):3.4,y0=L[0]?.y??0,plaques=[],rivets=[],riv=tour([[0,.028],[.03,.022],[.045,0]],12,0),tubes=[];
  // Une grande plaque par coffre, bordée de plaques étroites jusqu'aux bords de l'écran
  const formes={},pl=(x,w,y,h,trou)=>{const cl=[w.toFixed(4),h,!!trou].join();const s=new T.Shape(),a=w/2-.05,b=h/2-.05,r=.16;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,-PI/2,0);s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,PI/2);s.lineTo(-a+r,b);s.absarc(-a+r,b-r,r,PI/2,PI);s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,PI,PI*1.5);if(trou){const c=new T.Path();c.absarc(0,y0-y,1.2,0,2*PI,true);s.holes.push(c)}const g=formes[cl]??=new T.ExtrudeGeometry(s,{depth:.06,bevelThickness:.03,bevelSize:.03,bevelSegments:tel?1:3,curveSegments:trou?tel?24:40:tel?5:8});plaques.push([g,M(x,y,-.09)]);
    const nx=Math.max(1,Math.round((w-.4)/1.05)),ny=Math.max(1,Math.round((h-.4)/1.05));for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++)if(!i||!j||i==nx||j==ny)rivets.push([riv,M(x+(i/nx-.5)*(w-.36),y+(j/ny-.5)*(h-.36),0)])};
  const ph=3.5,cy=y0-.24,rang=(x,w,t)=>{pl(x,w,cy,ph,t);for(let y=cy+ph/2,k=0;y<ly&&k<6;y+=1.5,k++)pl(x,w,y+.75,1.5);for(let y=cy-ph/2,k=0;y>-ly&&k<6;y-=1.5,k++)pl(x,w,y-.75,1.5)};
  const col=xs.length?xs:[0],lw=dx-.34;col.forEach(x=>rang(x,lw,!!xs.length));const g0=Math.min(...col)-dx/2,d0=Math.max(...col)+dx/2;for(let x=g0,k=0;x>-lx&&k<8;x-=1.9,k++)rang(x-1.12,1.86);for(let x=d0,k=0;x<lx&&k<8;x+=1.9,k++)rang(x+1.12,1.86);
  // Entre les plaques, un montant de laiton
  for(const x of [g0,...col.map(x=>x+dx/2)])tubes.push([tige(.075,ly*2+1,24),M(x,0,.0,PI/2)],...[-1,1].flatMap(s=>[-.02,.02].map(()=>[tour([[.075,.06],[.11,.05],[.12,.03],[.12,-.03],[.11,-.05],[.075,-.06]],28,.008),M(x,cy+s*1.32,0,PI/2)])));
  const m=(L,mat,o)=>{if(!L.length)return;const x=new T.Mesh(souder(L),mat);x.castShadow=!!o;x.renderOrder=1;mur.add(x)};m(plaques,mats.plaque);m(rivets,mats.acier);m(tubes,mats.laiton,1);
  const f=new T.Mesh(new T.PlaneGeometry(lx*3,ly*3),mats.creux);f.position.z=-.075;f.renderOrder=2;if(!xs.length)mur.add(f);else{const s=new T.Shape();s.moveTo(-lx*1.5,-ly*1.5);s.lineTo(lx*1.5,-ly*1.5);s.lineTo(lx*1.5,ly*1.5);s.lineTo(-lx*1.5,ly*1.5);xs.forEach(x=>{const c=new T.Path();c.absarc(x,y0,1.2,0,2*PI,true);s.holes.push(c)});f.geometry=new T.ShapeGeometry(s,32);mur.add(f)}
  sc.add(mur)}

// ---------- Effets : poussière, rayons, vapeur ----------
const PLUS={transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor};
function effets(){const n=tel?70:130,a=new Float32Array(n*3),e=new Float32Array(n);for(let i=0;i<n;i++){a[i*3]=(Math.random()-.5)*11;a[i*3+1]=(Math.random()-.5)*7;a[i*3+2]=.4+Math.random()*4;e[i]=Math.random()}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));g.setAttribute('e',new T.BufferAttribute(e,1));
  poussiere=new T.Points(g,new T.ShaderMaterial({...PLUS,depthTest:false,uniforms:{t:{value:0},h:{value:1},x:{value:0}},vertexShader:'attribute float e;uniform float t,h,x;varying float k;void main(){vec3 p=position;p.x+=x+sin(t*.13+e*40.)*.5;p.y+=mod(e*7.+t*.05*(.4+e),7.)-3.5-position.y*.2;p.z+=sin(t*.1+e*70.)*.4;vec4 q=modelViewMatrix*vec4(p,1.);k=(.35+.65*sin(t*(.5+e)+e*90.))*smoothstep(.8,2.5,-q.z);gl_PointSize=h*(.012+e*.02)/-q.z;gl_Position=projectionMatrix*q;}',fragmentShader:'varying float k;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.86,.62)*max(k,0.)*.75*smoothstep(.5,0.,d),0.);}'}));poussiere.frustumCulled=false;psc.add(poussiere);
  // Rayons qui sortent du trou quand la porte s'écarte
  rais=new T.Mesh(new T.PlaneGeometry(9,9),new T.ShaderMaterial({...PLUS,depthTest:true,uniforms:{t:{value:0},k:{value:0},f:{value:0},c:{value:new T.Color()}},vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 p;uniform float t,k,f;uniform vec3 c;void main(){float r=length(p),a=atan(p.y,p.x);float s=.5+.5*sin(a*7.+t*.35),q=.5+.5*sin(a*13.-t*.5+1.),w=.5+.5*sin(a*23.+t*.22);float l=(s*q*.8+w*.25)*smoothstep(4.3,.8,r)*smoothstep(.55,1.,r);float h=exp(-max(r-.95,0.)*2.6)*.3*smoothstep(.86,1.02,r);gl_FragColor=vec4(c*(k*(l*.34+h)+f*(1.3*smoothstep(1.05,.2,r)+.9*exp(-max(r-.9,0.)*1.5))),0.);}'}));rais.position.z=.02;rais.renderOrder=5;rais.visible=false;sc.add(rais);
  // Bouffée d'air sous pression au moment où les verrous lâchent
  const m=26,b=new Float32Array(m*3),c=new Float32Array(m);for(let i=0;i<m;i++){const q=(i+Math.random()*.6)/m*2*PI;b.set([Math.cos(q),Math.sin(q),.1],i*3);c[i]=Math.random()}const y=new T.BufferGeometry();y.setAttribute('position',new T.BufferAttribute(b,3));y.setAttribute('e',new T.BufferAttribute(c,1));
  vapeur=new T.Points(y,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{q:{value:1},h:{value:1}},vertexShader:'attribute float e;uniform float q,h;varying float k;void main(){float a=1.-pow(1.-q,2.6);vec3 p=position*vec3(1.02+a*(.35+e*.5),1.02+a*(.35+e*.5),1.)+vec3(0.,a*.12,a*(.3+e*.5));vec4 m=modelViewMatrix*vec4(p,1.);k=(1.-q)*smoothstep(0.,.08,q)*(.5+e*.5);gl_PointSize=h*(.16+a*(.5+e*.4))/-m.z;gl_Position=projectionMatrix*m;}',fragmentShader:'varying float k;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.62,.74,.78),k*.34*pow(smoothstep(.5,0.,d),1.4));}'}));vapeur.frustumCulled=false;vapeur.visible=false;vapeur.renderOrder=6;sc.add(vapeur)}

// ---------- Mise en place ----------
export function init(r,tactile){ren=r;tel=tactile}
function batir(){if(sc)return;psc=new T.Scene();sc=new T.Scene();cam=new T.PerspectiveCamera(30,1,.2,50);mats=matieres();G=geometries();
  cle=new T.DirectionalLight(0xffe3bd,2.6);cle.castShadow=true;cle.shadow.mapSize.setScalar(tel?768:1280);cle.shadow.autoUpdate=false;sc.add(cle,cle.target);U.omM.value=cle.shadow.matrix;effets();
  quad=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)),new T.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{i:{value:null},v:{value:1}},vertexShader:'varying vec2 q;void main(){q=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'varying vec2 q;uniform sampler2D i;uniform float v;void main(){vec4 c=texture2D(i,q);vec3 x=max(c.rgb,0.);float r=length((q-.5)*vec2(1.15,1.));x*=mix(1.,1.-.62*smoothstep(.28,.82,r),v*c.a);x*=mix(1.,1.-.4*smoothstep(.72,1.,q.y),v*c.a);x=clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);x=pow(x,vec3(1./2.2));x+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor=vec4(x,c.a);}'}));quad.frustumCulled=false;qsc=new T.Scene();qsc.add(quad);qcam=new T.Camera()}
// Construit la salle un peu d'avance, pendant qu'on regarde un autre rayon : l'arrivée sur l'onglet ne coûte plus rien
let prete=false;
export const calme=()=>calmes;
export function preparer(d=350){if(prete)return;prete=true;setTimeout(()=>{batir();while(portes.length<3)portes.push(porte());const c=ren.getRenderTarget(),s=ren.shadowMap.type;viser();ren.shadowMap.type=T.PCFShadowMap;ren.setRenderTarget(cible);ren.compileAsync(sc,cam).catch(()=>{});ren.setRenderTarget(c);ren.shadowMap.type=s;for(const x of [qsc,psc])ren.compileAsync(x,cam).catch(()=>{})},d)}
// Aligne les portes sur leurs cases à l'écran. L : [{x,y,s}] en pixels, E : [{ouvert,r,img}]
export function placer(L,E){prete=true;batir();W=innerWidth;H=innerHeight;const s=L[0]?.s||Math.min(W*.24,H*.5),u=1/(s*BORD),P=L.map(c=>({x:(c.x-W/2)*u,y:-(c.y-H/2)*u})),k=[W,H,...L.flatMap(c=>[c.x,c.y,c.s])].map(v=>Math.round(v)).join();
  salle.d=H*u/2/TAN;while(portes.length<L.length)portes.push(porte());portes.forEach((p,i)=>{p.g.visible=i<L.length;if(P[i])p.g.position.set(P[i].x,P[i].y,0);const e=E[i];if(!e)return;p.r=e.r;if(e.img&&p.img!=e.img){p.img=e.img;p.no=++numero;const x=new T.CanvasTexture(e.img);x.generateMipmaps=true;x.minFilter=T.LinearMipmapLinearFilter;p.di.material.uniforms.i.value?.dispose();p.di.material.uniforms.i.value=x}if(!e.img)p.img=null;if(!p.libre){p.ang=e.ouvert?large(p):0;p.dev=e.ouvert?1:0;p.tr=e.ouvert?1.5:0;p.di.material.uniforms.o.value=1}});
  if(k!=plan){plan=k;murer(P,u);const xs=P.map(p=>p.x),c=xs.length?(Math.min(...xs)+Math.max(...xs))/2:0,y=P[0]?.y||0,l=xs.length?(Math.max(...xs)-Math.min(...xs))/2+2.4:4;cle.position.set(c-3.4,y+6.5,8);cle.target.position.set(c,y,0);Object.assign(cle.shadow.camera,{left:-l,right:l,top:3.4,bottom:-3.4,near:1,far:18});cle.shadow.camera.updateProjectionMatrix();poussiere.material.uniforms.x.value=c}}
let numero=0;
// Dans la salle, chaque battant s'ouvre assez pour montrer son trou sans couvrir le coffre voisin
const GRAND=2.02,large=p=>{const x=p.g.position.x;return x>.5?2.2:x<-.5?1.62:1.8};
// ---------- Caméra ----------
// Une vue se dit par rapport à une porte : où son fond tombe à l'écran, à quelle distance, et sous quel angle
const salle={d:10};
const vue=(n,X,Y,d)=>{const e=d+FOND,k=d/e;return{x:W/2+(X-W/2)*k,y:H/2+(Y-H/2)*k,e,a:0,b:0}};
export const vueSalle=n=>{const p=portes[n].g.position,f=H/2/TAN/salle.d;return vue(n,W/2+p.x*f,H/2-p.y*f,salle.d)};
export const vueGrand=(n,X,Y,S,a=0,b=0)=>({...vue(n,X,Y,H/2/TAN/(S*BORD)),a,b});
export const vueDedans=()=>({x:W/2,y:H/2,e:Math.min(1.5,TROU*H/2/TAN/(Math.hypot(W,H)/2)*.8),a:0,b:0});
export const melange=(A,B,q)=>({x:A.x+(B.x-A.x)*q,y:A.y+(B.y-A.y)*q,e:Math.exp(Math.log(A.e)*(1-q)+Math.log(B.e)*q),a:A.a+(B.a-A.a)*q,b:A.b+(B.b-A.b)*q});
export function cadrer(n,v,tx=0,ty=0){const p=portes[n]?.g.position,u=2*v.e*TAN/H;cam.aspect=W/H;cam.updateProjectionMatrix();cam.rotation.set(-v.b,v.a,0,'YXZ');cam.position.set(-(v.x-W/2)*u+tx,(v.y-H/2)*u+ty,v.e).applyEuler(cam.rotation);if(p)cam.position.add(V(p.x,p.y,-FOND));cam.updateMatrixWorld()}
export function cadrerSalle(){if(portes.length&&portes[0].g.visible)return cadrer(0,vueSalle(0));cam.aspect=W/H;cam.updateProjectionMatrix();cam.rotation.set(0,0,0);cam.position.set(0,0,salle.d);cam.updateMatrixWorld()}
// Le trou d'une porte à l'écran, pour y centrer l'aperçu de l'article
export function trou(n){const p=portes[n].g.position,a=V(p.x,p.y,-.4).project(cam),b=V(p.x,p.y+TROU,-.4).project(cam);return{x:(a.x+1)/2*W,y:(1-a.y)/2*H,r:Math.hypot((b.x-a.x)*W,(b.y-a.y)*H)/2}}
// ---------- Ouverture ----------
export const DUREE=3.05;
export function ouvrir(n,s){const p=portes[n],w=part(s,.5,1.72);p.libre=true;p.surv=0;p.tr=1.5*(w<.5?4*w*w*w:1-Math.pow(-2*w+2,3)/2);p.dev=lisse(part(s,1.38,1.7));const o=part(s,1.82,3.05);p.ang=GRAND*(o<.35?o*o*2.1:1-Math.pow(1-o,2.6)*(1-.35*.35*2.1)/Math.pow(.65,2.6));p.di.material.uniforms.o.value=0;
  lueur(n,p.ang/GRAND);flash=part(s,1.82,2.02)*Math.pow(1-part(s,2.02,2.75),2);vapeur.material.uniforms.q.value=part(s,1.7,2.7);vapeur.visible=s>1.7&&s<2.7;vapeur.position.copy(p.g.position)}
export function lueur(n,k){const p=portes[n];halo=k;U.pP.value.copy(p.g.position).setZ(-.15);U.pC.value.copy(COUL[p.r]).multiplyScalar(k*1.6);rais.position.set(p.g.position.x,p.g.position.y,.02);rais.material.uniforms.c.value.copy(COUL[p.r]);rais.material.uniforms.k.value=k;rais.visible=k>.001}
// Une porte ouverte se range de sa grande ouverture à celle de la salle ; l'image fixe remplace peu à peu l'aperçu vivant
export function ranger(n,q,o){const p=portes[n];p.libre=true;p.dev=1;p.tr=1.5;p.ang=GRAND+(large(p)-GRAND)*q;p.di.material.uniforms.o.value=o}
export function relacher(){for(const p of portes)p.libre=false;if(!sc)return;flash=halo=0;U.pC.value.set(0);rais.visible=vapeur.visible=false}
export const survol=(n,v)=>{const p=portes[n];if(p)p.vise=v};
// ---------- Dessin ----------
// Le mur n'est redessiné que si quelque chose a bougé ; sinon on repose l'image gardée, et seule la poussière flotte par-dessus.
// Porte ouverte et caméra posée : les rayons tournent si lentement qu'une image sur quatre suffit
let bouge='',avant='',passe=0,ombre=0,fin=1,hier=0,lent=0,vues=0,sale=true,calmes=0;const PV=new T.Matrix4();
function viser(){W=innerWidth;H=innerHeight;const pr=Math.min(ren.getPixelRatio(),Math.sqrt((tel?.8e6:1.7e6)/(W*H)))*(calmes>9&&!rais.visible?1:fin),w=Math.round(W*pr),h=Math.round(H*pr);if(cible&&cible.width==w&&cible.height==h)return;cible?.dispose();cible=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:4});sale=true}
// Appareil à la peine pendant un mouvement : on allège l'image du mur par petits crans. Une fois la caméra posée, l'image nette revient
function mesurer(){const n=performance.now(),d=n-hier;hier=n;if(d>200)return;lent+=d;if(++vues<14)return;if(lent/vues>23&&fin>.6)fin=Math.max(.6,fin*.84);lent=vues=0}
export function dessiner(dt,sur){t+=dt;const cl=cible;viser();const h=cible.height;for(const p of portes)if(p.g.visible){const v=p.libre?0:p.vise;p.surv+=(v-p.surv)*Math.min(1,dt*9);if(Math.abs(v-p.surv)<.004)p.surv=v}
  const b=plan+portes.map(p=>p.g.visible?[p.ang.toFixed(3),p.dev.toFixed(2),p.tr.toFixed(3),p.surv.toFixed(2)]:0).join(),e=b+PV.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements.map(v=>v.toFixed(4)).join()+portes.map(p=>p.g.visible&&p.img?p.no+'/'+p.di.material.uniforms.o.value.toFixed(3):'').join()+[flash,halo,vapeur.visible&&vapeur.material.uniforms.q.value].map(v=>(+v).toFixed(3)).join(),neuf=e!=avant;calmes=neuf?0:calmes+1;
  // Au repos, seule la poussière bouge : une image sur deux suffit, l'écran garde la précédente
  if(!sur&&!sale&&cl==cible&&calmes>12&&calmes%2)return;
  const c0=ren.getClearColor(new T.Color()),a0=ren.getClearAlpha(),ac=ren.autoClear;
  if(neuf||sale||rais.visible&&++passe%4==0){if(neuf)mesurer();avant=e;sale=false;portes.forEach(p=>p.g.visible&&poser(p));if(b!=bouge&&(++ombre%2||!portes.some(p=>p.libre))){bouge=b;cle.shadow.needsUpdate=true}rais.material.uniforms.t.value=t;vapeur.material.uniforms.h.value=h/(2*TAN);rais.material.uniforms.f.value=flash;if(flash>0)rais.visible=true;
    const sm=ren.shadowMap,se=sm.enabled,sn=sm.autoUpdate,st=sm.type;sm.enabled=sm.autoUpdate=true;sm.type=T.PCFShadowMap;ren.setClearColor(0,0);ren.autoClear=true;ren.setRenderTarget(cible);ren.render(sc,cam);const om=cle.shadow.map?.texture;if(om&&U.om.value!=om){U.om.value=om;sale=true}ren.setRenderTarget(null);ren.setClearColor(c0,a0);sm.enabled=se;sm.autoUpdate=sn;sm.type=st}
  ren.setViewport(0,0,W,H);ren.autoClear=!sur;quad.material.uniforms.i.value=cible.texture;ren.render(qsc,qcam);ren.autoClear=false;poussiere.material.uniforms.t.value=t;poussiere.material.uniforms.h.value=ren.domElement.height/(2*TAN);ren.render(psc,cam);ren.autoClear=ac}
export function liberer(){cible?.dispose();cible=null}
