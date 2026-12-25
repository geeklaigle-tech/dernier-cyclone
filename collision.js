// Collisions : formes au sol des décors, des coquillages et des véhicules (cercles ou rectangles orientés), communes aux personnages, aux véhicules, aux tirs et à la caméra.
const cl=(v,a,b)=>v<a?a:v>b?b:v;
// Demi-tailles [x, z] des objets non ronds, relevées sur les modèles
export const BOX={3:[.52,.52],6:[1.22,2.36],7:[1.16,1.22],8:[.58,.58],9:[1.24,.13],10:[.66,.74],11:[.76,1.82],12:[1.22,.88],13:[.64,.4],15:[1.04,.2],16:[.86,.44]};
export const BOXK=K=>{for(const k in K)if(K[k].bx)BOX[k]=K[k].bx};
export const VBOX={buggy:[1.12,1.75],boat:[.95,2.1],gyro:[.8,1.9]};
const o_={x:0,z:0,d:0};
// Écart signé entre un point et la forme (négatif dedans) et direction de sortie
export function ecart(o,x,z){const b=o.bx,dx=x-o.x,dz=z-o.z;if(!b){const d=Math.hypot(dx,dz)||1e-4;o_.x=dx/d;o_.z=dz/d;o_.d=d-o.r;return o_}
  const a=o.yaw??o.rot??0,c=Math.cos(a),s=Math.sin(a),k=o.s||1,hx=b[0]*k,hz=b[1]*k,u=dx*c-dz*s,w=dx*s+dz*c,qx=cl(u,-hx,hx),qz=cl(w,-hz,hz);let nx=u-qx,nz=w-qz,d=Math.hypot(nx,nz);
  if(d>1e-4){nx/=d;nz/=d}else{const ex=hx-Math.abs(u),ez=hz-Math.abs(w);if(ex<ez){nx=u<0?-1:1;nz=0;d=-ex}else{nx=0;nz=w<0?-1:1;d=-ez}}
  o_.x=nx*c+nz*s;o_.z=-nx*s+nz*c;o_.d=d;return o_}
// Hauteur sur laquelle on peut se tenir : dessus plat, ou bombé pour les rochers. -1e9 si l'on n'est pas au-dessus
export const portant=o=>o.k!==0&&o.k!==1&&o.k!=5&&o.k!=9&&o.k!=15&&o.k!=37&&o.k!=36&&o.h<3.2&&!(o.solid&&o.r<.5);
export function dessus(o,x,z){const e=ecart(o,x,z).d;if(e>.12)return-1e9;if(o.k===2){const q=cl(1+e/o.r,0,1);return o.y+o.h*(.55+.42*Math.sqrt(1-q*q))}return o.y+o.h}
// Rayon contre un rectangle orienté
export function rayon(o,p,d,y0,y1){const a=o.yaw??o.rot??0,c=Math.cos(a),s=Math.sin(a),k=o.s||1,dx=p.x-o.x,dz=p.z-o.z,O=[dx*c-dz*s,p.y,dx*s+dz*c],D=[d.x*c-d.z*s,d.y,d.x*s+d.z*c],L=[-o.bx[0]*k,y0,-o.bx[1]*k],M=[o.bx[0]*k,y1,o.bx[1]*k];let a0=-1e9,b0=1e9;for(let i=0;i<3;i++){if(Math.abs(D[i])<1e-8){if(O[i]<L[i]||O[i]>M[i])return-1;continue}const m=(L[i]-O[i])/D[i],n=(M[i]-O[i])/D[i];a0=Math.max(a0,Math.min(m,n));b0=Math.min(b0,Math.max(m,n))}return a0<=b0&&b0>0?a0:-1}
