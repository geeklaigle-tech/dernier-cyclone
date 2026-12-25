// La baleine-navette : corps galbé d'une seule peau, gorge striée, vraies nageoires, harnais de cuir et nacelle en bois.
const cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const Z=[-11,-10.7,-10,-8.7,-6.5,-3,1,5,9,12.5,15.4],W=[0,1.05,1.9,2.75,3.45,3.85,3.6,2.75,1.65,.8,.42],H=[-.5,.35,.95,1.65,2.4,2.9,2.8,2.3,1.6,1.05,.85],L=[-.5,-1.35,-2,-2.85,-3.65,-4.05,-3.5,-2.3,-1,-.1,.2];
function pl(A,z){let i=0;while(i<Z.length-2&&z>Z[i+1])i++;const h=Z[i+1]-Z[i],t=cl((z-Z[i])/h,0,1),m=j=>j<=0?(A[1]-A[0])/(Z[1]-Z[0]):j>=Z.length-1?(A[j]-A[j-1])/(Z[j]-Z[j-1]):(A[j+1]-A[j-1])/(Z[j+1]-Z[j-1]),t2=t*t,t3=t2*t;return A[i]*(2*t3-3*t2+1)+A[i+1]*(3*t2-2*t3)+m(i)*h*(t3-2*t2+t)+m(i+1)*h*(t3-t2)}
// Point de la peau : a = angle (0 dessus, π dessous), k = décalage vers l'extérieur
export function peau(a,z,k=0){const w=pl(W,z),h=pl(H,z),l=pl(L,z),m=(h+l)/2+.25*(h-l)*.2,s=Math.sin(a),c=Math.cos(a),e=.92,X=Math.sign(s)*Math.abs(s)**e*(w+k),Y=c>0?c*(h-m+k):c*(m-l+k);return[X,m+Y,z]}
const bruit=(x,y)=>{const q=Math.sin(x*12.9898+y*78.233)*43758.5453;return q-Math.floor(q)};
const fond=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return(bruit(i,j)*(1-a)+bruit(i+1,j)*a)*(1-b)+(bruit(i,j+1)*(1-a)+bruit(i+1,j+1)*a)*b};
export function creer(T,{fuse,B,CY,SP,LAMP,GLASS,low}){
  const C=h=>new T.Color(h),mel=(a,b,t)=>a.clone().lerp(b,cl(t,0,1));
  const DOS=C(0x1f5f8c),FL=C(0x3f9cc0),CLAIR=C(0x9fdce4),VE=C(0xf8ecd4),SI=C(0xc79f8e),NOIR=C(0x16323f);
  const geo=(P,K,I)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();return g};
  // Lèvre : ligne du sourire, de la pointe du museau jusque sous l'œil
  const levre=z=>-.95-.95*ss(-10.8,-7.4,z)+.75*ss(-6.9,-5.1,z);
  const nu=low?84:156,nz=low?52:96,P=[],K=[],I=[];
  for(let j=0;j<=nz;j++){const q=j/nz,z=-11+26.4*(q<.16?q*q/.32+.0:(q-.08)/.92*1);for(let i=0;i<nu;i++){const f=i/nu,b=f<.2?f/.2*.55:f>.8?1-(1-f)/.2*.55+0:0;
    // Plus de points sous la gorge, là où courent les stries
    const a=f<.22?f/.22*1.75:f>.78?2*Math.PI-(1-f)/.22*1.75:1.75+(f-.22)/.56*(2*Math.PI-3.5);
    const u=Math.abs(a-Math.PI),p=peau(a,z);let k=0;const st=ss(1.12,.98,u)*ss(-10.4,-9.4,z)*ss(3.6,1.4,z),g=Math.abs(Math.sin(u*15));k-=st*.13*(1-g)**1.6;
    const cote=Math.abs(p[0]),dl=z<-4.9&&z>-10.9?(p[1]-levre(z)):9;k+=.11*Math.exp(-(((dl+.24)/.2)**2))*ss(-4.9,-5.6,z)-.1*Math.exp(-((dl/.075)**2))*ss(-4.9,-5.4,z);
    k+=.16*Math.exp(-(((z+5.6)/.75)**2+((p[1]-.02)/.6)**2))*(cote>1?1:0);
    k+=.05*(fond(a*4+9,z*.6)-.5);const r=peau(a,z,k);P.push(...r);
    const n=fond(a*3+3,z*.55),haut=u-1.18-.34*(n-.5)-.12*Math.sin(z*.8)+.25*ss(4,13,z);let c=mel(FL,DOS,(u-1.7)/1.1+.5*(fond(a*5,z*.9)-.5));
    const t=ss(.70,.76,fond(a*5.2+40,z*1.15+7))*ss(1.6,2,u);c=mel(c,CLAIR,t*.62);const t2=ss(.80,.84,fond(a*11+4,z*2.6+70))*ss(1.4,1.7,u);c=mel(c,CLAIR,t2*.5);
    c=mel(VE,c,ss(-.05,.06,haut));c=mel(c,CLAIR,.55*Math.exp(-(((haut-.1)/.06)**2)));c=mel(c,SI,st*(1-g)**1.4*.95);c=mel(c,NOIR,.85*Math.exp(-((dl/.06)**2))*ss(-4.9,-5.3,z));K.push(c.r,c.g,c.b)}}
  for(let j=0;j<nz;j++)for(let i=0;i<nu;i++){const a=j*nu+i,b=j*nu+(i+1)%nu,c=a+nu,d=b+nu;I.push(a,d,b,a,c,d)}
  const corps=geo(P,K,I);
  // Aileron : profil d'aile le long d'une courbe ; ch(s) = [bord d'attaque, bord de fuite] en z
  const aile=(O,ch,ep,col,ns=low?14:28,na=low?10:18,dr=0)=>{const P=[],K=[],I=[];for(let j=0;j<=ns;j++){const s=j/ns,o=O(s),[f,b]=ch(s);for(let i=0;i<na;i++){const a=i/na*2*Math.PI,x=(1-Math.cos(a))/2,h=ep(s)*Math.sin(a)*Math.sqrt(Math.max(0,1-x*.75));P.push(o[0]+h*(o[3]||0),o[1]+h*(o[4]??1),o[2]+f+(b-f)*x);const c=col(s,x,a<Math.PI);K.push(c.r,c.g,c.b)}}
    for(let j=0;j<ns;j++)for(let i=0;i<na;i++){const a=j*na+i,b=j*na+(i+1)%na;dr?I.push(a,a+na,b+na,a,b+na,b):I.push(a,b+na,a+na,a,b,b+na)}return geo(P,K,I)};
  const mir=g=>{const q=g.clone(),p=q.attributes.position.array;for(let i=0;i<p.length;i+=3)p[i]*=-1;const d=q.index.array;for(let i=0;i<d.length;i+=3){const t=d[i+1];d[i+1]=d[i+2];d[i+2]=t}q.computeVertexNormals();return q};
  const bout=s=>Math.sqrt(Math.max(0,1-s**5)),cn=(s,x,h)=>mel(h?mel(DOS,FL,.35+.5*fond(s*7,x*3)):VE,CLAIR,h?.7*ss(.86,1,s)+.55*ss(.74,.78,fond(s*13+5,x*6+3)):0);
  const pec=aile(s=>[2.9+6.1*s,-1.7-1.15*Math.sin(s*2.2),-4.1+3.3*s**1.5,-.12],s=>[-1.05*(1-.45*s)*bout(s)-.13*Math.abs(Math.sin(s*15))*bout(s),1.15*(1-.35*s)*bout(s)],s=>.34*(1-.72*s)*bout(s)+.01,cn);
  const cau=aile(s=>[4.9*s,.52+.38*s*s,15.2+2.1*s**1.7],s=>[-.75*bout(s)*(1-.2*s),(.55+1.05*Math.sin(Math.min(1,s*1.25)*Math.PI)**.8*.85)*bout(s)],s=>.3*(1-.7*s)*bout(s)+.01,cn);
  const dor=aile(s=>[0,2.02+1.35*s,5.9+1.15*s**1.4,1,0],s=>[-.95*(1-.55*s)*bout(s),.95*(1-.75*s)*bout(s)],s=>.2*(1-.6*s)*bout(s)+.01,(s,x)=>mel(DOS,FL,s*.6),undefined,undefined,1);
  const Q=[[corps,0xffffff],[pec,0xffffff],[mir(pec),0xffffff],[cau,0xffffff],[mir(cau),0xffffff],[dor,0xffffff]],CUIR=0x9c4526,LAI=0xe0a83e,BO=0xb9783f,BF=0x7c4a28,CRE=0xfff3dc,RO=0xe8452e,CO=0xd9c08c;
  // Sangle : bande de cuir plaquée sur la peau, avec bourrelets
  const sangle=(z,l,col,k=.09,a0=0,a1=2*Math.PI)=>{const n=low?40:72,P=[],K=[],I=[],c=C(col),bo=C(LAI);const S=[[-l,0,0],[-l,k,1],[-l*.72,k*1.35,1],[-l*.7,k,0],[l*.7,k,0],[l*.72,k*1.35,1],[l,k,1],[l,0,0]];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;for(const [d,h,o] of S){P.push(...peau(a,z+d,h));const q=o?bo:c;K.push(q.r,q.g,q.b)}}const m=S.length;for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=i*m+j;I.push(a,a+1,a+m,a+1,a+m+1,a+m)}const g=geo(P,K,I);return g};
  for(const z of[-2.7,.2,3])Q.push([sangle(z,.27,CUIR),0xffffff]);
  const V=(x,y,z)=>new T.Vector3(x,y,z),tige=(a,b,r,c,n=6)=>{const p=V(...a),q=V(...b),l=p.distanceTo(q),g=CY(r,r,l,n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),q.clone().sub(p).normalize()));const m=p.add(q).multiplyScalar(.5);Q.push([g,c,m.x,m.y,m.z])};
  // Tapis de selle sur le dos, avec franges et fanion
  for(let i=0;i<9;i++){const z=-2.2+i*.26+.0,g=sangle(z,.14,i%2?RO:CRE,.05,-.72,.72);Q.push([g,0xffffff])}
  for(const s of[-1,1])for(let i=0;i<9;i++){const p=peau(s*.76,-2.2+i*.26,.07);Q.push([SP(.09,8,6),LAI,...p])}
  {const p=peau(0,-1.2,0);tige([0,p[1],-1.2],[0,p[1]+2.6,-1.2],.05,BF);Q.push([SP(.13,10,8),LAI,0,p[1]+2.65,-1.2]);for(let i=0;i<5;i++)Q.push([B(.04,.62-.09*i,.36),i%2?CRE:RO,0,p[1]+2.2+Math.sin(i*1.1)*.04,-.98+i*.35])}
  // Yeux, paupières, évent, bernacles
  for(const s of[-1,1]){let a=1.4;for(let i=0;i<20;i++){const p=peau(a,-5.6);a+=(p[1]-.0)*.12}const p=peau(s*a,-5.6,.1);Q.push([SP(.44,18,14),0x2a6a8c,p[0]-s*.17,p[1],p[2]],[SP(.36,18,14),0xfffaf0,p[0]-s*.03,p[1]-.01,p[2]-.03],[SP(.24,16,12),0x14242c,p[0]+s*.12,p[1],p[2]-.07],[SP(.07,8,6),0xffffff,p[0]+s*.33,p[1]+.1,p[2]-.15]);Q.push([new T.SphereGeometry(.42,18,8,0,6.29,0,1.15),0x1f5f8c,p[0]-s*.03,p[1]+.03,p[2]-.02,0,0,-s*.28])}
  {const p=peau(0,-6.6,.02);for(const s of[-1,1])Q.push([SP(.2,10,8),0x174a6c,s*.17,p[1],p[2],-.25,s*.4,0,.55,.45,1.5])}
  for(let i=0;i<(low?14:30);i++){const s=i%2?1:-1,g=bruit(i,3),h=bruit(i,9),a=i<18?s*(1.62+.35*g):s*(.25+.4*g),z=i<18?-9.9+1.7*h:-8.6+1.4*h,p=peau(a,z,.0),r=.09+.09*bruit(i,5),n=peau(a,z,1),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),V(n[0]-p[0],n[1]-p[1],.0).normalize()),c=CY(r*.5,r,r*1.1,7),t=CY(r*.36,r*.36,r*1.14,6);c.applyQuaternion(q);t.applyQuaternion(q);Q.push([c,0xe9e0cc,...p],[t,0x6a5a58,...p])}
  // Nacelle : coque bordée, plancher, bastingage, vélum rayé, lanternes et hublots
  const nz2=16,fl=t=>Math.sqrt(Math.max(0,1-Math.abs(t)**3.2)),Y=-7.9;
  for(let r=0;r<5;r++){const P=[],K=[],I=[],c=C(r==4?RO:r%2?0xb9783f:0xa8683a),y0=Y+r*.36,y1=y0+.35;for(const s of[-1,1]){const b=P.length/3;for(let i=0;i<=nz2;i++){const t=i/nz2*2-1,w0=(1.2+.95*Math.sin((r+.2)/5*1.5))*fl(t),w1=(1.2+.95*Math.sin((r+1)/5*1.5))*fl(t),e=.18*t*t*r;for(const [w,y] of[[w0+.05,y0],[w1+.05,y1],[w1-.05,y1],[w0-.05,y0]]){P.push(s*Math.max(0,w),y+e,t*3.35);K.push(c.r,c.g,c.b)}}for(let i=0;i<nz2;i++)for(let j=0;j<4;j++){const a=b+i*4+j,d=b+i*4+(j+1)%4;s>0?I.push(a,d,a+4,d,d+4,a+4):I.push(a,a+4,d,d,a+4,d+4)}}Q.push([geo(P,K,I),0xffffff])}
  Q.push([B(2.3,.12,5.2),BF,0,Y+.04,0],[B(1.5,.1,6),BF,0,Y-.04,0],[B(.24,.3,6.2),BF,0,Y-.16,0],[CY(.13,.2,.5,8),LAI,0,Y+1.6,-3.5,1.2,0,0],[SP(.2,10,8),LAI,0,Y+1.7,-3.78]);
  for(const s of[-1,1]){for(let i=0;i<6;i++){const z=-2.6+i*1.04,w=2.1*fl(z/3.35);tige([s*w,Y+1.75,z],[s*w,Y+2.3,z],.045,CRE)}for(let i=0;i<5;i++){const z=-2.6+i*1.04,w=2.1*fl(z/3.35),w2=2.1*fl((z+1.04)/3.35);tige([s*w,Y+2.3,z],[s*w2,Y+2.3,z+1.04],.06,BF)}
    for(const z of[-1.5,0,1.5])Q.push([new T.TorusGeometry(.2,.05,7,16),LAI,s*2.02,Y+1.0,z,0,1.571,0],[CY(.18,.18,.08,14),GLASS,s*2.0,Y+1.0,z,0,0,1.571]);
    // Suspentes, des sangles à la coque
    for(const z of[-2.7,.2,3]){let a=2;const p=peau(s*a,z,.12),zb=z*.85,w=2.1*fl(zb/3.35);tige(p,[s*w,Y+1.8,zb],.045,CO,5);Q.push([SP(.13,8,6),LAI,...p],[SP(.11,8,6),LAI,s*w,Y+1.85,zb])}
    tige([s*1.75,Y+1.9,-2.1],[s*1.6,Y+3.1,-2.1],.05,BF);tige([s*1.75,Y+1.9,2.1],[s*1.6,Y+3.1,2.1],.05,BF);for(const z of[-2.1,2.1])Q.push([CY(.13,.16,.28,8),LAMP,s*1.95,Y+2.72,z],[CY(.02,.19,.14,8),LAI,s*1.95,Y+2.93,z],[CY(.17,.17,.05,8),LAI,s*1.95,Y+2.56,z])
    for(const [x,y,z,c] of[[2.2,.55,-1,CO],[2.18,.5,.8,CO]])Q.push([SP(.3,10,8),c,s*x,Y+y,z,0,0,0,.6,1.15,.9])}
  for(let i=0;i<9;i++){const z=-2.2+i*.55;for(let k=0;k<4;k++){const a=-1.2+k*.8,x=Math.sin(a*.75)*1.9,y=Y+3.05+Math.cos(a*.75)*.55;Q.push([B(1.13,.05,.55),i%2?CRE:RO,x,y,z,0,0,-a*.62])}}
  Q.push([B(.8,.6,.8),BO,.5,Y+.42,-1.4,0,.2,0],[CY(.3,.3,.75,10),BF,-.6,Y+.48,-1.2],[B(1.5,.12,.4),BO,0,Y+.6,1.6]);
  return Q}
