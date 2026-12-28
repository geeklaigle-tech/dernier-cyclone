// Animation des personnages : squelette articulé, cycles par étapes clés, mains posées sur l'arme ou le volant, fondus entre les gestes.
import * as T from './three.module.min.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,S=Math.sin,C=Math.cos,PI=Math.PI,R=Math.random,ab=Math.abs,ez=t=>{t=cl(t,0,1);return t*t*(3-2*t)},ex=(k,dt)=>1-Math.exp(-k*dt),wrap=a=>Math.atan2(S(a),C(a));
export const HIP=.82,NECK=1.47;const L1=.27,L2=.305,ARM0=[0,.12,0,.2],LEG0=[0,.06,0];
const qT=new T.Quaternion(),qA=new T.Quaternion(),qI=new T.Quaternion(),eA=new T.Euler(),vA=V(),vB=V(),vC=V(),bx=V(),by=V(),bz=V(),mA=new T.Matrix4(),YU=V(0,1,0),SH=[V(.35,1.3,0),V(-.35,1.3,0)];
// Courbe périodique lisse passant par des étapes [instant, valeurs...]
const cyc=(K,n=64)=>{const m=K[0].length-1,out=[];for(let i=0;i<n;i++){const u=i/n;let a=K.length-1;for(let j=0;j<K.length;j++)if(K[j][0]<=u)a=j;const g=k=>{const q=((k%K.length)+K.length)%K.length;return[K[q][0]+Math.floor(k/K.length),K[q]]},p=[a-1,a,a+1,a+2].map(g),t0=p[1][0]>u?p[1][0]-1:p[1][0],w=(u-t0)/(p[2][0]-p[1][0]);out.push([...Array(m)].map((_,c)=>{const [A,B,D,E]=p.map(x=>x[1][c+1]);return .5*(2*B+(D-A)*w+(2*A-5*B+4*D-E)*w*w+(3*B-A-3*D+E)*w*w*w)}))}return u=>{u=(u-Math.floor(u))*n;const i=u|0,f=u-i,a=out[i%n],b=out[(i+1)%n];return a.map((v,c)=>v+(b[c]-v)*f)}};
// [cuisse, genou, pied] : appui, milieu, poussée, talon aux fesses, genou devant, allongement
const WALK=cyc([[0,.46,-.08,.2],[.2,.12,-.2,.06],[.48,-.4,-.22,-.34],[.62,-.2,-.95,-.35],[.78,.42,-.95,.12],[.92,.56,-.3,.24]]),RUN=cyc([[0,.62,-.36,.06],[.12,.28,-.66,.36],[.21,-.12,-.64,.3],[.32,-.6,-.4,-.15],[.5,-.5,-1.5,-.6],[.68,.6,-1.95,-.1],[.86,1.12,-.95,.25]]);
const flat=(A)=>A[3]??cl(-(A[0]+A[1]||0)-(A[2]||0)+(A[1]||0),-.7,.7);

// Hauteur du bassin quand ce pied touche le sol
const rc=(A,f)=>(.36*C(A[0])+.43*C(A[0]+A[2]))*C(A[1])+.2*Math.max(0,S(-(A[0]+A[2]+f)))-.045*Math.max(0,S(A[0]+A[2]+f));
// Bassin fixé à la hauteur h : la jambe d'appui plie le genou au lieu de soulever le corps
const plie=(A,h)=>{if(rc(A,flat(A))<=h)return A;let a=0,b=1.3;const g=e=>[A[0]+e,A[1],A[2]-2*e,A[3]];for(let i=0;i<9;i++){const e=(a+b)/2;if(rc(g(e),flat(g(e)))>h)a=e;else b=e}return g(b)};

// Jambe qui atteint un point du sol : semelle en [x, z], levée de y, pointe basculée de p (repère du personnage)
export function jambe(side,hx,hy,hz,yaw,[x,z,y=0,p=0]){const c=C(yaw),s=S(yaw),X=hx+side*.125*c,Z=hz-side*.125*s,dx=x-X,dz=z-Z,tx=dx*c-dz*s,tz=dx*s+dz*c,up=y+.18+.1*Math.max(0,-p),ty=hy-up,l1=.36,l2=.25,D=Math.hypot(tx,ty),L=cl(Math.hypot(D,tz),.16,l1+l2-.002),f=Math.atan2(-tz,D),a=Math.acos(cl((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1)),k=Math.acos(cl((l1*l1+l2*l2-L*L)/(2*l1*l2),-1,1))-PI;return[f+a,side*Math.atan2(tx,Math.max(ty,.05)),k,-(f+a+k)+p]}

export function rig(E,look,tool,gl,low){const g=new T.Group(),root=new T.Group(),vide_=new T.BufferGeometry(),mk=()=>{const m=new T.Mesh(vide_,E.mat);m.castShadow=true;return m},o={g,root,low:!!low,body:mk(),head:mk(),l:mk(),r:mk(),arm:new T.Group(),hand:mk(),kite:mk()};
  for(const [k,x] of [['l',-.125],['r',.125]]){o[k].position.set(x,.79,0);const q=mk(),f=mk();q.position.y=-.36;f.position.y=-.25;q.add(f);o[k].add(q)}
  o.dA=SH.map(p=>{const u=mk(),f=mk();u.position.copy(p);f.position.y=-L1;u.add(f);o.body.add(u);return u});o.head.position.y=NECK;o.head.scale.setScalar(1.17);o.body.add(o.head);o.hand.scale.setScalar(1.1);o.arm.add(o.hand);o.kite.visible=false;root.add(o.body,o.l,o.r,o.arm,o.kite);g.add(root);o.J=null;o.Q=[0,1,2,3].map(()=>new T.Quaternion());o.Fq=o.Q.map(q=>q.clone());wear(E,o,look,tool,gl);apply(o,{},'repos');return o}
export function wear(E,o,look,tool,gl){const s=E.suitG(look,o.low);o.look=look;o.tool=tool;o.gl=gl;o.body.geometry=s.body;o.head.geometry=s.head;for(const k of ['l','r']){o[k].geometry=s.thigh;o[k].children[0].geometry=s.shin;o[k].children[0].children[0].geometry=s.foot}o.dA.forEach((u,i)=>{u.geometry=s.uA;u.children[0].geometry=i&&s.fL||s.fA});o.hand.geometry=E.toolG(tool,o.low);o.kite.geometry=E.kiteG(gl,o.low);if(E.matK)o.kite.material=E.matK(o.kite.geometry)}

// Bras vers un point (repère du buste) : épaule, coude, main
function basis(q,y,h){by.copy(y).normalize();bz.copy(h).addScaledVector(by,-h.dot(by));if(bz.lengthSq()<1e-4)bz.set(0,0,1).addScaledVector(by,-by.z);bz.normalize();bx.crossVectors(by,bz);return q.setFromRotationMatrix(mA.makeBasis(bx,by,bz))}
const DOWN=V(0,-1,0),SIDE=V(1,0,0),TMP=new T.Quaternion();
function reach(o,i,t,hint,pole){const s=SH[i],q=i?-1:1;vA.copy(t).sub(s);let d=vA.length();const mx=L1+L2-.012,k=cl(d/mx,1,1.16);d=cl(d/k,.12,mx);vA.normalize();const a=(L1*L1-L2*L2+d*d)/(2*d),h=Math.sqrt(Math.max(0,L1*L1-a*a));vB.set(...(pole||[q*.75,-1,.25]));vB.addScaledVector(vA,-vB.dot(vA)).normalize();vC.copy(vA).multiplyScalar(a).addScaledVector(vB,h);const hv=hint=='p'?vB.clone():hint=='x'?SIDE:DOWN;
  basis(o.Q[i*2],bx.copy(vC).negate().clone(),hv);const f=vA.clone().multiplyScalar(d).sub(vC).negate();basis(o.Q[i*2+1],f,hv);o.Q[i*2+1].premultiply(TMP.copy(o.Q[i*2]).invert());o.dA[i].scale.y=k}

// Applique une pose. key : nom du geste ; un changement de nom déclenche un fondu
export function apply(o,P,key,dt=0,fade=.17){const r=P.r||LEG0,l=P.l||LEG0,fr=flat(r),fk=flat(l),h=P.head||[0,0,0],hip=P.hip??(Math.max(rc(r,fr),rc(l,fk))+(P.y||0));
  let J=[P.x||0,hip,P.z||0,P.yaw||0,P.lean||0,P.twist||0,P.tilt||0,h[0],h[1],h[2],r[0],r[1],r[2],fr,l[0],l[1],l[2],fk,P.flip||0,P.roll||0];
  if(key!==o.key){if(o.J&&dt){o.F=o.J.slice();o.F[3]=J[3]+wrap(o.F[3]-J[3]);o.F[18]=J[18]+wrap(o.F[18]-J[18]);o.Q.forEach((q,i)=>o.Fq[i].copy(q));(o.Fp??=V()).copy(o.arm.position);(o.Fa??=new T.Quaternion()).copy(o.arm.quaternion);o.fondu=0;o.fonduD=fade}else o.fondu=9;o.key=key}
  o.fondu=(o.fondu??9)+dt;const w=o.F&&o.fondu<o.fonduD?ez(o.fondu/o.fonduD):1;if(w<1)J=J.map((v,i)=>lerp(o.F[i],v,w));o.J=J;const [x,y,z,yaw,lean,twist,tilt]=J,b=o.body;
  qI.setFromAxisAngle(YU,yaw);qT.copy(qI).multiply(qA.setFromEuler(eA.set(-lean,twist,tilt,'XYZ')));b.quaternion.copy(qT);b.position.set(0,-HIP,0).applyQuaternion(qT);b.position.x+=x;b.position.y+=y+.03;b.position.z+=z;o.head.rotation.set(J[7],J[8],J[9],'YXZ');
  for(const [k,q,n] of [['r',1,10],['l',-1,14]]){const m=o[k];m.position.set(q*.125,0,0).applyQuaternion(qI);m.position.x+=x;m.position.y+=y;m.position.z+=z;m.quaternion.copy(qI).multiply(qA.setFromEuler(eA.set(J[n],0,q*J[n+1],'ZXY')));m.children[0].rotation.x=J[n+2];m.children[0].children[0].rotation.x=J[n+3]}
  // Rotation d'ensemble autour du bassin : roulades, saltos, balancier
  o.root.rotation.set(J[18],0,J[19]);o.root.position.set(0,y,0).applyQuaternion(qA.copy(o.root.quaternion)).negate();o.root.position.y+=y;
  const G=P.gun;if(G){if(G.d){by.set(...G.d).normalize();bz.set(...G.f).negate();bz.addScaledVector(by,-bz.dot(by)).normalize();bx.crossVectors(by,bz);o.arm.quaternion.setFromRotationMatrix(mA.makeBasis(bx,by,bz)).premultiply(qT);o.arm.position.set(...G.p).applyQuaternion(qT).add(b.position)}else if(G.e){vA.copy(SH[0]).applyQuaternion(qT).add(b.position);o.arm.position.set(Math.max(vA.x+G.e[0],G.m??.5),vA.y+G.e[1],vA.z+G.e[2])}else o.arm.position.set(...G.p);if(!G.d)o.arm.rotation.set(G.r[0],G.r[1],G.r[2],'YXZ');if(w<1&&o.Fp){o.arm.position.lerpVectors(o.Fp,o.arm.position,w);qA.copy(o.arm.quaternion);o.arm.quaternion.slerpQuaternions(o.Fa,qA,w)}}
  o.hand.position.y=G?.e||G?.d?lerp(o.hand.position.y,G.s||0,dt?ex(16,dt):1):0;
  qI.copy(qT).invert();[P.R||ARM0,P.L||ARM0].forEach((A,i)=>{const q=i?-1:1,u=o.dA[i];if(A.to){vC.set(...A.to);if(A.gun)vC.applyQuaternion(o.arm.quaternion).add(o.arm.position);if(!A.b)vC.sub(b.position).applyQuaternion(qI);reach(o,i,vC.clone(),A.h,A.pole)}else{u.scale.y=1;o.Q[i*2].setFromEuler(eA.set(A[0],-q*A[2],q*A[1],'ZXY'));o.Q[i*2+1].setFromEuler(eA.set(A[3],0,0,'XYZ'))}
    if(w<1&&(i||!A.gun)){o.Q[i*2].slerpQuaternions(o.Fq[i*2],o.Q[i*2],w);o.Q[i*2+1].slerpQuaternions(o.Fq[i*2+1],o.Q[i*2+1],w)}u.quaternion.copy(o.Q[i*2]);u.children[0].quaternion.copy(o.Q[i*2+1])});
  // Objet tenu d'une main : suit le poignet droit
  if(!G){const u=o.dA[0];vA.set(0,-L2,-.02).applyQuaternion(o.Q[1]);vA.y-=L1;vA.applyQuaternion(o.Q[0]);vA.multiply(u.scale).add(SH[0]).applyQuaternion(qT).add(b.position);o.arm.position.copy(vA);o.arm.quaternion.copy(qT).multiply(o.Q[0]).multiply(o.Q[1]).multiply(qA.setFromEuler(eA.set(-1.4+(P.wrist||0),0,0,'XYZ')))}}
const NOD=(P,b)=>{if(!P.head)P.head=[S(b*PI)*.09-(P.lean||0)*.35,S(b*PI/2)*.12,S(b*PI)*.05-(P.tilt||0)*.5];return P};
// t : secondes depuis le début ; une danse a son propre tempo (bpm)
export function danse(o,d,t,dt){const b=d.bpm?t*d.bpm/60:t,P={...d.f(b)},q=P.sq||1;o.root.scale.set(1/Math.sqrt(q),q,1/Math.sqrt(q));if(P.F){P.hip=P.h??.76;const y=P.yaw||0;P.r=jambe(1,P.x||0,P.hip,P.z||0,y,P.F[0]);P.l=jambe(-1,P.x||0,P.hip,P.z||0,y,P.F[1])}apply(o,NOD(P,b),'d'+(d.n||''),dt,.22);o.hand.visible=false}
export const undanse=o=>{o.hand.visible=true;o.root.scale.setScalar(1)};

// ---------- Prises : position de l'arme, mains droite et gauche, coude gauche, abaissement au repos ----------
const PRISE={x:{p:[.17,1.3,-.36],R:[0,-.05,.04],L:[-.09,-.09,-.24],b:.5},pistol:{p:[.07,1.36,-.5],R:[.02,-.08,.02],L:[-.055,-.12,.0],c:[-1,-.55,.1],b:.75},smg:{p:[.15,1.29,-.4],R:[0,-.06,.03],L:[-.06,-.12,-.2],b:.55},bomb:{p:[.36,1.44,-.17],R:[0,-.12,-.08],L:[-.08,-.1,-.36],c:[-1,-.9,-.1],b:.12},harpoon:{p:[.17,1.31,-.32],R:[0,-.05,.04],L:[-.08,-.07,-.36],b:.42},shotgun:{p:[.17,1.29,-.34],R:[0,-.05,.04],L:[-.08,-.08,-.32],b:.5},brasero:{p:[.2,1.2,-.34],R:[0,-.05,.04],L:[-.09,-.06,-.3],b:.35}};
// ---------- Outil à deux mains : [main droite, sens du manche, côté qui frappe, [glissement, écart des mains]] ----------
const PORTE=[[.1,1.2,-.53],[.4,.88,-.3],[-.3,0,-.95],[.04,.24]],MUR=[[.1,1.2,-.5],[.55,.8,-.2],[-.3,0,-.95],[.04,.24]],
  COUP=[[[[.2,1.42,-.42],[.62,.74,.25],[-.2,.3,-.93],[.08,.22]],[[.08,1.2,-.57],[-.06,-.06,-1],[0,-1,0],[.18,.13]],[[.02,1.06,-.52],[-.3,-.42,-.84],[.1,-.9,.3],[.16,.14]]],
    [[[.24,1.27,-.45],[.88,.42,.2],[-.3,-.2,-.93],[.08,.22]],[[.08,1.2,-.57],[-.04,0,-1],[-.75,-.65,0],[.18,.13]],[[.0,1.14,-.53],[-.6,-.1,-.8],[-.7,-.6,.3],[.16,.14]]]];
// ---------- Gestes de repos ----------
const REST=[t=>{const k=ez(t*1.6)*(1-ez((t-1.6)*2));return{head:[.05,S(t*2.6)*.85*k,0],twist:S(t*2.6)*.25*k}},t=>{const k=ez(t*2)*(1-ez((t-1.7)*2.4));return{L:[lerp(.05,2.35,k),lerp(.16,.45,k),0,lerp(.35,1.75+S(t*16)*.13,k)],head:[-.12*k,.1*k,-.2*k],tilt:.06*k}},t=>{const k=ez(t*1.3)*(1-ez((t-1.7)*2));return{lean:-.22*k,L:[.1+2.6*k,.2+.35*k,0,.35-.2*k],y:.0,head:[.3*k,0,0],tilt:S(t*3)*.05*k}},t=>{const k=ez(t*2)*(1-ez((t-1.9)*2.4)),q=ab(S(t*7))*k;return{l:[.12*k,.12,-.12*k,.35*q],head:[-.1*k,-.3*k,0],L:[-.35*k+.05,.16+.55*k,0,.35+1.25*k]}}];
const add=(a,b,k=1)=>a+(b||0)*k;
// Pose complète d'un personnage en jeu. x : { drop, kite, seat, crab, gun, t }
export function play(E,a,dt,x){const t=x.t,ph=a.ph??=R()*9,sy=S(a.yaw),cy=C(a.yaw),vf=-(a.vel.x*sy+a.vel.z*cy),vr=a.vel.x*cy-a.vel.z*sy,v=Math.hypot(vf,vr);
  // Dynamique lissée : accélération, vitesse de rotation, chocs
  const af=cl((vf-(a.vf0??vf))/Math.max(dt,.004),-40,40),ar=cl((vr-(a.vr0??vr))/Math.max(dt,.004),-40,40),yr=cl(wrap(a.yaw-(a.yw0??a.yaw))/Math.max(dt,.004),-9,9);a.vf0=vf;a.vr0=vr;a.yw0=a.yaw;a.af=lerp(a.af||0,af,ex(7,dt));a.ar=lerp(a.ar||0,ar,ex(7,dt));a.yr=lerp(a.yr||0,yr,ex(10,dt));
  const sp=(n,tg,k,c)=>{const q=a[n]??=[0,0];q[1]+=((tg-q[0])*k-q[1]*c)*Math.min(dt,.033);q[0]+=q[1]*Math.min(dt,.033);return q[0]};
  const w=x.gun,air=!a.onG&&!x.seat&&!a.crab&&!x.drop,go=!air&&!x.seat&&!a.crab&&!x.drop,hx=sp('sHx',cl(-a.af*.012,-.3,.3),130,15),hz=sp('sHz',cl(a.yr*.05+vr*.012,-.3,.3),120,13);
  a.kick=(a.kick||0)*Math.exp(-13*dt);a.dip=(a.dip||0)*Math.exp(-7*dt);a.flT=Math.max(0,(a.flT||0)-dt);a.bT=Math.max(0,(a.bT||0)-dt);a.iT=Math.max(0,(a.iT||0)-dt);a.eqT=Math.max(0,(a.eqT||0)-dt);a.gRo=sp('sRo',0,210,16);
  const P={head:[0,0,0]},H=P.head;let key='sol',fade=.17,pitch=cl(a.pitch||0,-1.1,1.1);
  if(x.drop){P.hip=.9;const f=n=>S(t*n+ph)*.08;
    if(x.kite){key='voile';fade=.35;const s1=sp('sKx',cl(-a.af*.03+vf*.012,-.5,.5),26,3.2),s2=sp('sKz',cl(-a.yr*.12-vr*.04,-.6,.6),24,3),k=S(t*2.1+ph);P.flip=s1*.5;P.roll=s2*.45;P.R={to:[.31,1.99,-.1],h:'x',pole:[1,-.3,.4],b:1};P.L={to:[-.31,1.99,-.1],h:'x',pole:[-1,-.3,.4],b:1};P.r=[.2+k*.14+s1*.5,.05,-.45-k*.15];P.l=[.02-k*.14+s1*.5,.05,-.3+k*.15];H[0]=-.1+pitch*.4;H[1]=-s2*.5}
    else{key='chute';fade=.3;const dv=cl(vf/22,0,1);P.flip=-1.25-dv*.3+f(2.3);P.roll=cl(-vr*.04-a.yr*.12,-.7,.7);P.R=[lerp(1.1,-.35,dv)+f(23),lerp(1.35,.35,dv),-.4,.6+f(17)];P.L=[lerp(1.1,-.35,dv)+f(21),lerp(1.35,.35,dv),-.4,.6+f(19)];P.r=[-.15+f(18)*2,.3-.2*dv,-.75+.5*dv+f(13)*2];P.l=[-.15+f(16)*2,.3-.2*dv,-.75+.5*dv+f(15)*2];H[0]=.75;H[2]=f(3)}}
  else if(x.seat||a.crab){const s=x.seat,j=0;key=s?'siege':'crabe';fade=.3;P.hip=(s?s.hip:.66)+j;P.r=[1.32,.24,-1.12,.1];P.l=[1.32,.24,-1.12,.1];P.lean=.05+cl(-(s?s.acc:0)*.012,-.18,.2)+(a.crab?S(a.walk*1.3)*.05*Math.min(v/6,1):0);const st=s?s.steer:cl(-a.yr*.2,-.6,.6);P.tilt=-st*.16;H[1]=-st*.5;H[2]=st*.12;H[0]=pitch*.3;
    if(s){const q=-st*1.1,c=s.wheel,rr=s.k=='gyro'?.24:.2;const pt=(side,e)=>({to:[c[0]+side*C(q*side+.25)*rr+e,c[1]+S(q+side*.0)*side*rr*.7+.06,c[2]],pole:[side,-.7,.2]});P.R=pt(1,0);P.L=pt(-1,0)}else{const k=S(a.walk*2)*.04;P.R={to:[.16,1.0+k,-.46]};P.L={to:[-.16,1.0-k,-.46]}}
    P.lean+=.04}
  else if(air){const up=a.vel.y>0,fl=cl((a.airT-.55)*1.5,0,1),n=t*15+ph;key=up?'saut':fl>.5?'panique':'retombe';fade=up?.08:.2;const k=cl(-a.vel.y/12,0,1);
    P.r=up?[1.25,.05,-1.55,-.35]:[lerp(.55,.75+S(n)*.6,fl),.12,lerp(-.75,-.9+S(n+1)*.5,fl)];P.l=up?[-.45,.05,-.75,-.6]:[lerp(-.1,.3-S(n)*.6,fl),.12,lerp(-.4,-.7-S(n+1)*.5,fl)];P.hip=.84;P.lean=up?.08:.16*k;P.R=up?[.5,.55,.2,1.25]:[lerp(.7,1.5+S(n*1.1)*.9,fl),lerp(.95,1.5+C(n*1.1)*.4,fl),.2,.5];P.L=up?[-.55,.6,.2,1.1]:[lerp(.4,1.5+S(n*1.1+2.2)*.9,fl),lerp(1.05,1.5+C(n*1.1+2.2)*.4,fl),.2,.5];H[0]=up?.18:-.22*k;
    if(a.salto>0){a.salto=Math.max(0,a.salto-dt/.75);const q=1-a.salto,tk=S(q*PI);P.flip=-ez(q)*6.2832;P.r=P.l=[lerp(.3,1.7,tk),.08,lerp(-.4,-1.9,tk)];P.R=P.L=[lerp(1.6,.9,tk),.25,0,lerp(.2,1.5,tk)];if(!a.salto)P.flip=0}}
  else{ // ---- au sol : repos, marche, course et sprint dans un même cycle continu
    const mv=cl(v/5.2,0,1),run=ez((v-3)/3.2),spr=ez((v-6.6)/1.6),bk=vf<-.35*v-.05?-1:1,turn=cl(ab(a.yr)*.28-.25,0,1)*(1-mv),dir=v>.4?cl(Math.atan2(vr*bk,Math.max(ab(vf),.001)),-1.15,1.15):0;a.dir=lerp(a.dir||0,dir,ex(11,dt));
    if(turn>.05)a.walk+=ab(a.yr)*dt*1.4*(1-mv);const u=a.walk/(2*PI),leg=o=>{const A=WALK(u+o),B=RUN(u+o),k=1+spr*.16;return A.map((q,i)=>lerp(q,B[i]*(i<2?k:1),run)*(i==0&&bk<0?.8:1))},r=leg(0),l=leg(.5),id=1-mv,m1=S(t*.9+ph),dp=Math.acos(1-cl(a.dip,0,.5)/.79),lift=q=>Math.max(0,S(a.walk+q))*turn;
    const mk=(A,q)=>[A[0]*mv*(1)+dp+lift(q)*.5+id*(w?q?.24:-.22:.03),.055+id*.07+run*0,A[1]*mv-2*dp-lift(q)*.9-id*.05,mv>.5?A[2]*mv:undefined];P.r=mk(r,0);P.l=mk(l,PI);if(mv<=.5){P.r[3]=P.l[3]=undefined}P.y=run*(.055+.03*spr)*ab(S(a.walk+.55))-.0*id;
    if(run>0){const h=lerp(Math.max(rc(P.r,flat(P.r)),rc(P.l,flat(P.l)))+P.y,.795+.03*C(4*PI*(u-.36))-(a.dip||0)*.7,run);P.hip=h;P.r=plie(P.r,h);P.l=plie(P.l,h)}
    P.yaw=-a.dir;P.x=id*m1*.02;const s1=S(a.walk+.4);P.lean=mv*(.05+.13*run+.13*spr)*bk+cl(a.af*.011,-.24,.3)+a.dip*1.1;P.tilt=cl(-a.yr*.035*mv-a.ar*.004,-.25,.25)+C(a.walk)*.035*mv+id*m1*.02;P.twist=a.dir*.92-s1*(.13+.17*run)*mv;const br=S(t*2.1+ph);P.lean+=br*.012*id;
    if(x.sol){const c=C(a.yaw),n=S(a.yaw),q=(X,Z)=>cl(x.sol(a.pos.x+X*c+Z*n,a.pos.z-X*n+Z*c)-a.pos.y,-.34,.34),k=ex(14,dt),st=id*(1-turn),fr=.2*st,lf=-.2*st;a.sR=lerp(a.sR||0,q(.15,fr),k);a.sL=lerp(a.sL||0,q(-.15,lf),k);const pe=a.sP=lerp(a.sP||0,cl((q(0,-.3)-q(0,.3))/.6,-.8,.8),ex(8,dt));
      const g=1-run*.85,r0=a.sR*g,l0=a.sL*g,mn=Math.min(r0,l0,0),h=P.hip??(Math.max(rc(P.r,flat(P.r)),rc(P.l,flat(P.l)))+(P.y||0));if(ab(r0)+ab(l0)>.012){const H1=h+mn+Math.max(0,Math.min(r0,l0))*.0;P.hip=H1;const fa=Math.atan(pe)*.8*g,F=(A,d)=>{const B=plie(A,Math.min(h,H1-d));B[3]=(B[3]??flat(B))+fa;return B};P.r=F(P.r,r0);P.l=F(P.l,l0)}P.lean+=pe*.22*bk*mv}
    // bras libres : balancier, coude fermé à la course
    const s2=S(a.walk+.4),bend=lerp(.35,1.55,run);P.R=[-s2*(.42+.55*run)*mv+.06*br*id+.12*run,.15+.06*mv,-.12*run,bend+s2*-.25*run+(w?0:.35*id)];P.L=[s2*(.42+.55*run)*mv-.05*br*id+.12*run,.15+.06*mv,-.12*run,bend+s2*.25*run];
    H[0]=P.lean*.6+pitch*.55+br*.02;H[1]=s1*(.1+.12*run)*mv*.8;H[2]=-P.tilt*.7;
    if(v<.15&&!a.kick&&a.swing<=0&&!turn&&a.dip<.02){a.idT=(a.idT||0)+dt;if(a.idT>(a.idN??=3+R()*5)){a.idK=(R()*REST.length)|0;a.idP=0;a.idN=5+R()*7;a.idT=0}}else{a.idT=0;a.idP=9}
    if((a.idP??9)<2.4){a.idP+=dt;const q=REST[a.idK](a.idP);if(q.head)q.head.forEach((h,i)=>H[i]+=h);P.twist+=q.twist||0;P.lean+=q.lean||0;P.tilt+=q.tilt||0;if(!w){if(q.L)P.L=q.L;if(q.l)P.l=q.l}}
    if(a.rouT>0){a.rouT=Math.max(0,a.rouT-dt/.52);const q=1-a.rouT,k=S(cl(q*1.05,0,1)*PI);key='roulade';fade=.07;P.flip=-ez(q)*6.2832;P.r=[lerp(.5,2.0,k),.1,lerp(-.7,-2.2,k)];P.l=[lerp(.2,1.8,k),.1,lerp(-.5,-2.1,k)];P.hip=lerp(.74,.44,k);P.lean=.2+.75*k;P.R=P.L=[1.1,.25,0,1.3];H[0]=-.5*k;if(!a.rouT){a.rouT=0;P.flip=0}}
    else if(a.glT>0){const k=Math.min(1,a.glT/.2);key='glisse';fade=.12;P.hip=.43;P.y=0;P.lean=-.62*k;P.r=[1.42,.1,-.12,.1];P.l=[1.35,.2,-2.15,.5];P.yaw=a.dir*-1+.0;P.twist=.1;P.R=[-.55,.55,0,.35];P.L=[-.75,.7,0,.3];P.tilt=0;H[0]=.45*k;H[1]=0}
    else if(a.dip>.05)fade=.09}
  // ---- haut du corps
  // Roulade ou salto interrompu (saut, chute, eau, monture) : le tour se termine vite au lieu de rester en suspens
  if(a.rouT>0&&a.rouT===a.rouV){a.rouT=Math.max(0,a.rouT-dt/.3);P.flip=a.rouT?-ez(1-a.rouT)*6.2832:0}a.rouV=a.rouT;
  if(a.salto>0&&a.salto===a.salV){a.salto=a.rouT>0?0:Math.max(0,a.salto-dt/.3);if(!(a.rouT>0))P.flip=a.salto?-ez(1-a.salto)*6.2832:0}a.salV=a.salto;
  const free=!x.drop&&!(a.rouT>0)&&!(a.salto>0),thr=a.swing>0;
  if(w&&free){key+='A';const id=go?1-cl(v/5,0,1):.4,s=a.walk+.4,m=go?cl(v/6,0,1):0,q=a.spr=lerp(a.spr||0,go&&v>7.3&&!a.ads&&a.cd<=0&&a.rl<=0&&a.kick<.05?w.id=='bomb'?.15:1:0,ex(9,dt)),ad=a.adz=lerp(a.adz||0,a.ads||x.fire?1:0,ex(12,dt)),k=a.kick,eq=ez(a.eqT/.3),br=S(t*1.7+ph),seat=x.seat||a.crab,big=w.id=='shotgun'||w.id=='bomb'||w.id=='harpoon'?1.6:1;
    a.calme=ad>.1||k>.05||a.cd>0?0:Math.min(9,(a.calme||0)+dt);const ba=a.baisse=lerp(a.baisse||0,(a.calme>2.2&&a.rl<=0&&!x.seat?1:0),ex(5,dt)),mu=a.murA=lerp(a.murA||0,x.mur?1:0,ex(12,dt)),T_=PRISE[w.id]||PRISE.x,yb=x.seat?P.hip-HIP:o_hip(a)-HIP,p0=[T_.p[0]-.05*ad,T_.p[1]+yb+.05*ad,T_.p[2]+.1*mu],pt=pitch*(1-q)+k*.17*big+a.gRo+br*.012*id-eq*1.3+S(s*2)*.018*m,py=q*.95+S(s)*.035*m+hz*.25;
    // la crosse tourne autour des épaules quand on vise haut ou bas
    const cp=C(pt),spt=S(pt),dz=p0[2]+k*.1*big,g=[p0[0]-.03*q+S(s)*.018*m,p0[1]-spt*dz*1.0-.17*q-ab(S(s))*.02*m-.12*eq-.1*ba*(1-q)*(1-mu),dz*cp+.03*q];const RO=[pt-.5*q-T_.b*ba*(1-q)*(1-mu)+1.05*mu,py+.22*ba*(1-q)*(1-mu),.12*q+k*.05*(a.kS||1)];
    P.twist=add(P.twist,-(.5-.2*ad)*(1-q*.6));P.lean=add(P.lean,-pitch*.22-k*.07*big);H[1]+=(.5-.2*ad)*(1-q*.6);H[0]+=pitch*.12;H[2]-=.1*ad;let L={to:T_.L,gun:1,pole:T_.c};
    // Rechargement : chaque arme a son geste (gestes.js), donné dans le repère de l'arme
    const ge=a.rl>0&&x.rl&&!x.seat&&E.GES?E.GES.geste(a,w.id,cl(1-a.rl/x.rl,0,1),t):null;if(ge){const e=ge.e,q=ge.r,m=ge.g;RO[0]=RO[0]*(1-.75*e)+q[0];RO[1]=RO[1]*(1-.6*e)+q[1]+ge.o[4]*e;RO[2]=RO[2]*(1-.5*e)+q[2];g[0]+=m[0]+ge.o[0]*e;g[1]+=m[1]+ge.o[1]*e;g[2]+=m[2]+ge.o[2]*e;P.twist-=ge.t+ge.o[3]*e;H[1]+=ge.t*.55+ge.o[3]*.5*e;H[0]-=.26*e;H[2]-=.08*e;L={to:E.GES.main(ge,g,RO,T_.L,P.twist,yb),gun:1,pole:[-1,-.7,.1]}}
    P.gun={p:g,r:RO};P.R={to:T_.R,gun:1,pole:[1,-.75,.35]};if(!x.seat&&!thr&&!(a.bT>0)&&!(a.iT>0))P.L=x.seat?P.L:L;if(go&&v>.3)P.R.pole=[1,-.6-.2*S(s),.4]}
  if(w&&!x.drop&&!x.seat&&!a.crab&&(a.rouT>0||a.salto>0)){P.gun={e:[.2,-.22,-.26],r:[.15,-.05,0],m:.56};P.R={to:[0,-.05,.04],gun:1,pole:[1,-.6,.6]}}
  // Outil tenu à deux mains, main gauche en bas du manche, main droite au-dessus. Tout est donné dans le repère du buste (p main droite, d sens du manche, f côté qui frappe, s glissement, g écart des mains) : l'outil suit le buste et reste devant lui
  const outil=!w&&!x.drop&&!x.seat&&!a.crab&&!(a.use>0);
  if(outil){const s=a.walk+.4,m=go?cl(v/6,0,1):0,br=S(t*1.7+ph),sw=S(s),q=a.oQ=lerp(a.oQ||0,cl((v-4.6)/2,0,1),ex(8,dt)),mu=a.murO=lerp(a.murO||0,x.mur&&!thr?1:0,ex(9,dt)),vol=air?cl(ab(a.vel.y)/9,0,1):0;
    if(a.rouT>0||a.salto>0){P.gun={e:[.18,-.2,-.3],r:[-1.25,.05,0],s:.2,m:.56};P.R={to:[0,0,0],gun:1,pole:[1,-.6,.6]}}
    else{const mx=(A,B,k)=>A.map((c,i)=>Array.isArray(c)?mx(c,B[i],k):lerp(c,B[i],k));let K0=mx(PORTE,MUR,mu);
      K0[0][1]+=br*.006+ab(sw)*.018*m-.03*q+.05*vol;K0[1][1]+=br*.012+sw*.05*m+.12*vol-.06*q;K0[1][2]-=.12*q;let G=K0;
      if(thr&&a.mode=='play'){const p=1-a.swing/.4;if(!a.sOn){a.sOn=true;a.sD=-(a.sD||-1)}const up=ez(p/.34),dn=ez((p-.34)/.2),bk=1-ez((p-.68)/.32),F=a.sD>0?COUP[0]:COUP[1],K=[[0,K0],[.34,F[0]],[.52,F[1]],[.68,F[2]],[1,K0]];key+='F'+a.sD;fade=.06;
        let n=0;while(n<3&&p>K[n+1][0])n++;const u=(p-K[n][0])/(K[n+1][0]-K[n][0]),pt=pitch*dn*bk;G=mx(K[n][1],K[n+1][1],n==1?u*u:ez(u));G[0][1]+=pt*.12;G[1][1]+=pt*.8;
        P.twist+=(-.5*up+1.0*dn)*bk;const h=up*(1-dn);if(go){P.lean+=(-.18*up+.52*dn)*bk;H[0]+=(.16*h-.12*dn)*bk;if(v<2){P.r=[-.34*bk-.08,.12,-.3*bk-.1];P.l=[.5*dn*bk+.14,.12,-.55*dn*bk-.15]}}}else a.sOn=false;
      P.gun={p:G[0],d:G[1],f:G[2],s:G[3][0]};P.R={to:[0,0,0],gun:1,pole:[1,-.8,.2]};P.L={to:[0,-G[3][1],0],gun:1,pole:[-1,-.8,.2]};if(go)key+='o'}}
  if(thr&&free&&w&&a.mode=='play'){const p=1-a.swing/.4,up=ez(p/.34),dn=ez((p-.34)/.2),bk=1-ez((p-.68)/.32);
    P.L=[lerp(.3,2.7,up)*(1-dn)+dn*lerp(1.9,.4,ez((p-.5)*2)),.3+.25*up*(1-dn),0,lerp(.4,1.7,up)*(1-dn)+.15];P.twist+=(.55*up-1.0*dn)*bk;P.lean+=(-.18*up+.42*dn)*bk}
  if(a.bT>0&&free){const k=S(cl(a.bT/.3,0,1)*PI);key+='B';fade=.05;P.L=[1.45*k+.2,.12,0,.9-.75*k];P.lean+=.14*k;P.twist-=.25*k}
  if(a.iT>0&&free&&go){const k=S(cl(a.iT/.5,0,1)*PI);key+='I';P.L=[1.1*k+.1,.15,0,.55];P.lean+=.55*k;P.hip=undefined;P.r=[.75*k,.08,-1.0*k];P.l=[.35*k,.08,-.9*k];H[0]-=.25*k}
  if(a.use>0&&E.GES){key='boire'+a.useK;fade=.14;E.GES.soigne(a,P,H,cl(1-a.use/(a.useK=='heal'?2.5:2),0,1),t)}
  if(a.flT>0){const k=a.flT/.24,d=a.hitA??0;P.lean=add(P.lean,-C(d)*.34*k);P.tilt=add(P.tilt,S(d)*.3*k);H[0]+=C(d)*.3*k;H[2]+=S(a.flT*50)*.08}
  H[0]=cl(H[0]+hx,-.8,.95);H[2]=cl(H[2]+hz*.5,-.5,.5);H[1]=cl(H[1],-1.2,1.2);
  // Écrasement et étirement
  const sq=1+sp('sSq',air?cl(ab(a.vel.y)*.007,0,.1):-a.dip*.45,420,17);a.g.scale.set(x.base/Math.sqrt(sq),x.base*sq,x.base/Math.sqrt(sq));a.hand.visible=!(x.drop||a.use>0||x.seat&&!w||a.crab&&!w);apply(a,P,key,dt,fade)}
const o_hip=a=>a.J?a.J[1]:.79;
// Pose d'exposition pour la boutique, le vestiaire et le Carnet
export function vitrine(o,v,t){const b=S(t*2),k=S(t*1.4);if(v.kite)apply(o,{hip:.9,flip:.12+k*.05,roll:S(t*.9)*.06,R:{to:[.31,1.99,-.1],h:'x',pole:[1,-.3,.4],b:1},L:{to:[-.31,1.99,-.1],h:'x',pole:[-1,-.3,.4],b:1},r:[.32+k*.1,.05,-.6],l:[.1-k*.1,.05,-.4],head:[-.1,S(t*.7)*.3,0]},'v1');
  else if(v.only)apply(o,{R:[1.15,.1,0,.5]},'v2');else{const q=(t%9)-5,w=ez(q*2)*(1-ez((q-2.6)*2));apply(o,{x:S(t*.8)*.02,lean:b*.012-.03,twist:S(t*.6)*.08,tilt:S(t*.8)*.025,R:v.look?[lerp(-.1,2.5,w),lerp(.42,.5,w),0,lerp(1.35,.7+S(t*9)*.35,w)]:{to:[0,0,0],gun:1,pole:[1,-.7,.3]},gun:v.look?null:{p:[MUR[0][0],MUR[0][1]+b*.006,MUR[0][2]],d:MUR[1],f:MUR[2],s:MUR[3][0]},L:v.look?[-.18,.5,0,1.5]:{to:[0,-MUR[3][1],0],gun:1,pole:[-1,-.7,.3]},r:[.1,.11,-.12],l:[-.12,.13,-.04],head:[b*.025,S(t*.6)*.25,S(t*.8)*.05+w*.12]},'v3')}
  o.hand.visible=!v.kite&&!v.look;o.arm.visible=true}
