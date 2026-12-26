// Moteur de chorégraphie : poses clés, appuis, sauts et ressorts, calculés une fois par danse dans une table lue ensuite à chaque image.
// Repères : +x = droite du personnage, -z = devant. Les temps sont en battements de la musique.
import * as T from './three.module.min.js';
const S=Math.sin,C=Math.cos,PI=Math.PI,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=u=>{u=cl(u);return u*u*u*(u*(6*u-15)+10)},HIP=.82;
const CV=['x','z','h','yaw','lean','tilt','twist','tour','flip','roll','hx','hy','hz','Rx','Ry','Rz','Rw','Rt','Re','Lx','Ly','Lz','Lw','Lt','Le','RX','RY','RZ','LX','LY','LZ'],NC=CV.length,IX=Object.fromEntries(CV.map((k,i)=>[k,i])),PC=NC,TOT=NC+9,RES=24;
// Places usuelles de la main droite (repère du buste) : x, y, z, coude écarté 0 à 1
const M={bas:[.47,.79,-.06,.35],hanche:[.34,.9,-.1,1],poitrine:[.2,1.16,-.42,.45],devant:[.24,1.24,-.6,.2],cote:[.88,1.3,-.08,.4],haut:[.46,1.86,-.08,.75],front:[.27,1.6,-.42,1],clap:[.055,1.16,-.5,.7],claphaut:[.07,1.78,-.4,.9],ventre:[.17,.98,-.42,.9],epaule:[.36,1.42,-.34,1],pince:[.68,1.62,-.2,1],arriere:[.5,.95,.32,.2],diag:[.72,1.72,-.2,.5],plonge:[.4,.72,-.42,.2],croise:[-.12,1.12,-.44,.8]};
export const place=k=>M[k];
const cote=(q,v)=>{const a=typeof v=='string'?M[v]:v;return[a[0]*q,a[1],a[2],a[3]??.5,a[4]]};
// Une clé : [temps, {x,z,h,yaw,…, R, L (repère du buste), Rm, Lm (repère du sol)}, durée du trajet] ; mains données vers l'extérieur du corps, donc symétriques
const NEG=new Set(['x','yaw','tilt','twist','tour','roll','hy','hz']);
const mirK=([t,p,w])=>{const o={};for(const k in p){if(k[0]=='R'||k[0]=='L'){const n=(k[0]=='R'?'L':'R')+k.slice(1);o[n]=p[k]}else o[k]=NEG.has(k)?-p[k]:p[k]}return[t,o,w]};
export const decale=(K,d)=>K.map(([t,...r])=>[t+d,...r]);
export const miroir=(K,d=0)=>K.map(mirK).map(([t,...r])=>[t+d,...r]);
const mirP=(F,d=0)=>F.map(([t,x,...r])=>[t+d,-x,...r]);
const qa=new T.Quaternion(),qb=new T.Quaternion(),eu=new T.Euler(),va=new T.Vector3(),vb=new T.Vector3(),UP=new T.Vector3(0,1,0);
function cuire(d){let {n=32,cles:K,R:FR,L:FL,sauts:J=[],plus}=d;if(d.miroir!==0){const fin={};for(const [t,p] of [...K].sort((a,b)=>a[0]-b[0]))for(const k of ['tour','flip','roll'])if(k in p)fin[k]=p[k];K=[...K,...miroir(K,n).map(([t,p,w])=>{const q={...p};for(const k in fin)if(k in q)q[k]+=fin[k];return[t,q,w]})];J=[...J,...J.map(([t,...r])=>[t+n,...r])];const a=[...FR,...mirP(FL,n)],b=[...FL,...mirP(FR,n)];FR=a;FL=b;const p0=plus,N=n;if(p0)plus=b=>{if(b<N)return p0(b,0);const o=p0(b-N,1);for(const k in o)if(NEG.has(k))o[k]=-o[k];const q={};for(const k in o)q[k[0]=='R'?'L'+k.slice(1):k[0]=='L'?'R'+k.slice(1):k]=/^[RL]F?x/i.test(k)?-o[k]:o[k];return q};n*=2}
  const nb=n*RES,B=new Float32Array((nb+1)*TOT),ch=Array.from({length:NC},()=>[]);
  for(const [t,p,w] of K)for(const k in p){const v=p[k];if(k=='R'||k=='L'||k=='Rm'||k=='Lm'){const q=k[0]=='R'?1:-1,a=cote(q,v),m=k[1]=='m',c=k[0];if(m){['X','Y','Z'].forEach((s,i)=>ch[IX[c+s]].push([t,a[i],w]));ch[IX[c+'t']].push([t,1,w])}else{['x','y','z'].forEach((s,i)=>ch[IX[c+s]].push([t,a[i],w]));ch[IX[c+'t']].push([t,0,w])}ch[IX[c+'e']].push([t,a[3],w])}else ch[IX[k]].push([t,v,w])}
  const DEF={h:.755,Rx:.47,Ry:.79,Rz:-.06,Re:.35,Lx:-.47,Ly:.79,Lz:-.06,Le:.35};const drift=new Float32Array(NC);
  ch.forEach((L,c)=>{const nom=CV[c],o=c;L.sort((a,b)=>a[0]-b[0]);if(!L.length){for(let i=0;i<=nb;i++)B[i*TOT+o]=DEF[nom]??0;return}
    const cyc=nom=='tour'||nom=='flip'||nom=='roll',D=cyc?Math.round((L.at(-1)[1]-L[0][1])/(2*PI))*2*PI:0;drift[c]=D;const g=k=>{const q=Math.floor(k/L.length),e=L[k-q*L.length];return[e[0]+q*n,e[1]+q*D,e[2]]};
    const raw=b=>{let k=L.length-1;while(k>=0&&L[k][0]>b)k--;const A=g(k),N=g(k+1),gap=N[0]-A[0];if(d.coule&&N[2]==null){const Z=g(k-1),Y=g(k+2),u=(b-A[0])/gap,m0=(N[1]-Z[1])/(N[0]-Z[0])*gap,m1=(Y[1]-A[1])/(Y[0]-A[0])*gap,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*A[1]+(u3-2*u2+u)*m0*.8+(-2*u3+3*u2)*N[1]+(u3-u2)*m1*.8}const w=Math.min(gap,N[2]??d.vite??1);return A[1]+(N[1]-A[1])*sm((b-N[0]+w)/w)};
    // Ressort : dépasse un peu la pose puis s'y installe ; lu en avance pour tomber sur le temps
    const mou={h:0,x:0,z:0,tour:0,flip:0,roll:0,yaw:.35}[nom]??(nom[0]=='h'?.8:/^[RL][xyzXYZ]/.test(nom)?1:/^[RL]/.test(nom)?0:.6),f=(d.nerf??1)*(mou?2.1/mou:0),z=d.amorti??.62;
    if(!mou){for(let i=0;i<=nb;i++)B[i*TOT+o]=raw(i/RES);return}
    const om=2*PI*f,av=Math.round(2*z/om*RES*.95);let x=raw(0),v=0;const dt=1/RES/4;for(let i=-nb>>1;i<=nb+av;i++){const b=((i/RES)%n+n)%n,cible=raw(b)+Math.floor(i/RES/n)*D;for(let s=0;s<4;s++){v+=((cible-x)*om*om-2*z*om*v)*dt;x+=v*dt}const j=i-av;if(j>=0&&j<=nb)B[j*TOT+o]=x}});
  // Pieds : [temps d'appui, x, z, {y tenue en l'air, p pointe, h levée, w durée}]
  [FR,FL].forEach((F,side)=>{F=[...F].sort((a,b)=>a[0]-b[0]);const g=k=>{const q=Math.floor(k/F.length),e=F[k-q*F.length];return[e[0]+q*n,e[1],e[2]||0,e[3]||{}]};for(let i=0;i<=nb;i++){const b=i/RES;let k=F.length-1;while(k>=0&&F[k][0]>b)k--;const A=g(k),N=g(k+1),gap=N[0]-A[0],w=Math.min(gap,N[3].w??d.pas??.42),u=cl((b-N[0]+w)/w),e=sm(u),y0=A[3].y||0,y1=N[3].y||0,p0=A[3].p||0,p1=N[3].p||0,dist=Math.hypot(N[1]-A[1],N[2]-A[2]),lv=N[3].h??(dist>.02?Math.min(.13,.05+dist*.2):0),o=i*TOT+PC+side*4;
      B[o]=A[1]+(N[1]-A[1])*e;B[o+1]=A[2]+(N[2]-A[2])*e;B[o+2]=y0+(y1-y0)*e+S(u*PI)*lv;B[o+3]=p0+(p1-p0)*e-S(u*PI)*lv*2.4}});
  // Sauts : [décollage, durée, hauteur, jambes repliées]
  const sq=new Float32Array(nb+1).fill(1);for(const [t,l,H,tuck=0] of J)for(let i=0;i<=nb;i++)for(const r of [0,n,-n]){const b=i/RES+r-t,u=b/l,o=i*TOT;if(u>0&&u<1){const y=4*H*u*(1-u),a=S(u*PI);B[o+2]+=y;for(const q of [2,6]){B[o+PC+q]+=y+tuck*a*.34;B[o+PC+q+1]-=.55*Math.min(1,a*2)}sq[i]*=1+.07*Math.max(0,1-u*3)+.03*Math.max(0,u*3-2)}if(b>-.6&&b<=0)B[o+2]-=.13*S((b+.6)/.6*PI)**2+(b>-.2?0:0);if(b>=l&&b<l+.8){const k=(b-l)/.8;B[o+2]-=.15*S(Math.sqrt(k)*PI)*(1-k*.4);sq[i]*=1-.07*S(cl(k*2)*PI)}}
  // Bassin : jamais plus haut que ne le permettent les jambes en appui, puis courbe adoucie
  const lim=new Float32Array(nb+1);for(let i=0;i<=nb;i++){const o=i*TOT,b=(i/RES)%n;if(plus){const a=plus(b);for(const k in a){if(k=='sq')sq[i]*=1+a.sq;else if(k[1]=='F')B[o+PC+(k[0]=='R'?0:4)+'xzyp'.indexOf(k[2])]+=a[k];else B[o+IX[k]]+=a[k]}}
    let m=9;for(const s of [0,1]){const f=o+PC+s*4,q=s?-1:1,c=C(B[o+3]),n_=S(B[o+3]);const dx=B[f]-B[o]-q*.125*c,dz=B[f+1]-B[o+1]+q*.125*n_,y=B[f+2];const D=Math.hypot(dx,dz);if(y<.03||true)m=Math.min(m,y+.18+.1*Math.max(0,-B[f+3])+Math.sqrt(Math.max(.01,.366-D*D))+(y>.03?.12:0))}lim[i]=Math.min(B[o+2],m)}
  const lis=6;for(let i=0;i<=nb;i++){let s=0,p=0;for(let k=-lis;k<=lis;k++){const w=lis+1-Math.abs(k);s+=lim[((i+k)%nb+nb)%nb]*w;p+=w}B[i*TOT+2]=Math.min(lim[i]+.012,s/p)}
  // Mains fixées à un point du sol ou d'un objet : ramenées dans le repère du buste
  for(let i=0;i<=nb;i++){const o=i*TOT,c=k=>B[o+IX[k]];B[o+PC+8]=sq[i];for(const s of 'RL'){const w=c(s+'t');if(w<.001)continue;qa.setFromAxisAngle(UP,c('yaw')).multiply(qb.setFromEuler(eu.set(-c('lean'),c('twist'),c('tilt'),'XYZ')));vb.set(0,-HIP,0).applyQuaternion(qa);vb.x+=c('x');vb.y+=c('h')+.03;vb.z+=c('z');va.set(c(s+'X'),c(s+'Y'),c(s+'Z')).sub(vb).applyQuaternion(qa.invert());['x','y','z'].forEach((k,j)=>{const q=o+IX[s+k];B[q]+=(va.getComponent(j)-B[q])*w})}
    // Bras : jamais étirés, le coude s'ouvre en douceur jusqu'à la portée ; ni la main dans le casque, ni dans le buste
    for(const [s,q] of [['R',1],['L',-1]]){const a=o+IX[s+'x'],e=o+IX[s+'y'],r=o+IX[s+'z'];let x=B[a],y=B[e],z=B[r];const ht=Math.hypot(x,y-1.76,z)||.01;if(ht<.4){const k=.4/ht;x*=k;y=1.76+(y-1.76)*k;z*=k}if(y>.66&&y<1.4){const u=Math.hypot(x/.27,z/.27)||.01;if(u<1){x/=u;z/=u}}x-=q*.35;y-=1.3;const D=Math.hypot(x,y,z)||.01,k=D>.5?(.5+.068*Math.tanh((D-.5)/.09))/D:D<.22?.22/D:1;B[a]=x*k+q*.35;B[e]=y*k+1.3;B[r]=z*k}}
  return{B,n,nb}}
const out=new Float32Array(TOT);
const coude=(q,e,y)=>[q*(.55+.9*e),-1+1.05*e,.45];
// Pose complète au battement b
export function lire(d,b){const t=d.cuit??=cuire(d),u=((b%t.n)+t.n)%t.n*RES,i=u|0,f=u-i,B=t.B,o=i*TOT;for(let k=0;k<TOT;k++)out[k]=B[o+k]+(B[o+TOT+k]-B[o+k])*f;const c=k=>out[IX[k]],a=c('tour'),ca=C(a),sa=S(a),rx=(x,z)=>x*ca+z*sa,rz=(x,z)=>z*ca-x*sa,p=j=>[rx(out[PC+j],out[PC+j+1]),rz(out[PC+j],out[PC+j+1]),out[PC+j+2],out[PC+j+3]],x=c('x'),z=c('z');
  return{h:c('h'),x:rx(x,z),z:rz(x,z),yaw:c('yaw')+a,lean:c('lean'),tilt:c('tilt'),twist:c('twist'),flip:c('flip'),roll:c('roll'),head:[c('hx')-c('lean')*.35,c('hy'),c('hz')-c('tilt')*.45],R:{to:[c('Rx'),c('Ry'),c('Rz')],b:1,h:'p',pole:coude(1,c('Re'))},L:{to:[c('Lx'),c('Ly'),c('Lz')],b:1,h:'p',pole:coude(-1,c('Le'))},F:[p(0),p(4)],sq:out[PC+8]}}
