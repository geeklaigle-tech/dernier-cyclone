// Gestes de rechargement (un par arme, avec ses vraies pièces qui bougent), geste du soin et geste du bouclier.
// p : avancement du geste, de 0 à 1. Tout est donné dans le repère de l'arme (canon vers -z), sauf les gestes de soin, dans celui du buste.
import * as T from './three.module.min.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(v,a,b)=>v<a?a:v>b?b:v,ez=t=>{t=cl(t,0,1);return t*t*(3-2*t)},S=Math.sin,C=Math.cos,PI=Math.PI,R=Math.random,rr=(a,b)=>a+(b-a)*R();
// Piste : [instant, valeurs...], passage adouci d'une étape à l'autre
function piste(K,p){let i=0;while(i<K.length-1&&K[i+1][0]<=p)i++;const a=K[i],b=K[Math.min(i+1,K.length-1)],u=b===a?0:ez((p-a[0])/(b[0]-a[0]));const o=[];for(let j=1;j<a.length;j++)o.push(a[j]+(b[j]-a[j])*u);return o}
const entre=(p,L)=>L.some(([a,b])=>p>=a&&p<b);

// ---------- Une fiche par arme ----------
// r : inclinaison, lacet, roulis ajoutés. g : déplacement. t : torsion du buste. L : main gauche ('A' prise habituelle, 'C' ceinture, 'D' dos)
// P : pièces de l'arme [choix parmi les morceaux du modèle ; c : pivot ; r, d : rotation, déplacement ; prise+tenu : suit la main ; cache : absente]
// O : objets apportés. ev : [instant, son] ou [instant, 'effet', genre, point]. jette : [instant, pièce ou objet, élan]
const rond=(n,a,b,c,r,m=28)=>[...Array(m+1)].map((_,i)=>{const u=i/m,w=-u*n*2*PI+c[3];return[a+(b-a)*u,c[0],c[1]+C(w)*r,c[2]+S(w)*r]});
export const FICHES={
  // Cracheur : chargeur basculé, jeté, remplacé, frappé, puis levier tiré
  ar:{t:.3,r:[[0,0,0,0],[.1,.34,.1,.62],[.4,.3,.05,.62],[.56,.3,.05,.6],[.6,.42,.05,.56],[.72,.3,.1,.4],[.8,.2,.15,.62],[.86,.27,.15,.62],[.9,.14,.1,.5],[1,0,0,0]],g:[[0,0,0,0],[.12,-.03,.03,.1],[.88,-.03,.03,.1],[1,0,0,0]],
    L:[[0,'A'],[.1,0,-.19,-.24],[.16,-.02,-.27,-.2],[.22,-.07,-.42,-.12],[.34,'C'],[.38,'C'],[.5,-.02,-.36,-.14],[.58,0,-.19,-.24],[.62,0,-.36,-.26],[.655,0,-.32,-.27],[.7,0,-.33,-.27],[.79,.075,.1,-.1],[.855,.075,.1,.03],[.9,.05,.16,.04],[1,'A']],
    P:{mag:{q:c=>c.y<-.06&&c.z<-.14&&c.b[1]<0,c:[0,-.03,-.2],prise:[0,-.19,-.24],tenu:[[.1,.22],[.38,.58]],cache:[[.22,.38]],r:[[.1,0,0,0],[.17,-.5,0,0],[.22,-.7,0,.3],[.38,-.6,0,0],[.5,-.45,0,0],[.58,0,0,0]]},levier:{q:c=>c.x>.045&&Math.abs(c.z+.1)<.03&&c.y>.03,d:[[.79,0,0,0],[.855,0,0,.11],[.885,0,0,0]]}},
    jette:[[.22,'mag',[-.6,-.4,.2]]],ev:[[.12,'m_sort'],[.55,'m_entre'],[.655,'m_tape'],[.8,'m_arme'],[.88,'m_clic']]},
  // Tromblon : canon cassé, deux douilles fumantes, deux fois deux cartouches, refermé d'un coup sec
  shotgun:{t:.35,o:[.27,-.02,.12,.68,-.55],r:[[0,0,0,0],[.09,.2,.1,.35],[.17,.52,.16,.5],[.72,.5,.16,.48],[.8,.62,.12,.3],[.86,.02,0,.06],[.93,.06,0,0],[1,0,0,0]],g:[[0,0,0,0],[.17,-.05,.04,.1],[.78,-.05,.04,.1],[.86,0,.06,.02],[1,0,0,0]],
    L:[[0,'A'],[.08,0,-.09,-.38],[.17,0,-.2,-.3],[.21,0,-.2,-.3],[.31,'C'],[.34,'C'],[.42,-.02,.13,-.26],[.47,0,.05,-.3],[.55,'C'],[.58,'C'],[.66,-.02,.13,-.26],[.71,0,.05,-.3],[.78,0,-.2,-.3],[.85,0,-.09,-.38],[1,'A']],
    P:{canon:{q:c=>c.z<-.22,c:[0,-.03,-.22],r:[[.08,0,0,0],[.17,-.82,0,0],[.79,-.82,0,0],[.85,0,0,0]]},chien:{q:c=>c.z>-.03&&c.z<.05&&c.y>.09,c:[.03,.08,-.02],r:[[.88,0,0,0],[.92,.5,0,0],[.96,0,0,0]]}},
    O:{cart:{t:[[.34,.47],[.58,.71]],o:[0,.0,-.03],r:[-.82-PI/2,0,0]}},
    jette:[[.17,'douille',[.35,1.9,1.1]],[.185,'douille',[.75,2.2,.9]]],ev:[[.09,'m_clic'],[.16,'m_ouvre'],[.17,'effet','fumee',[0,.06,-.24]],[.46,'m_entre'],[.7,'m_entre'],[.845,'m_tape'],[.9,'m_clic']]},
  // Pétard : culasse bloquée en arrière, chargeur éjecté de la poignée, nouveau chargeur claqué, culasse relâchée
  pistol:{t:.12,r:[[0,0,0,0],[.12,.5,.25,.5],[.22,.55,.25,.6],[.5,.5,.2,.5],[.56,.72,.2,.45],[.66,.3,.12,.1],[.78,.24,.1,0],[.84,-.08,0,0],[.92,.05,0,0],[1,0,0,0]],g:[[0,0,0,0],[.15,.03,.05,.1],[.8,.03,.05,.1],[1,0,0,0]],
    L:[[0,'A'],[.24,'C'],[.3,'C'],[.46,-.02,-.4,.13],[.55,0,-.29,.07],[.6,0,-.3,.07],[.7,0,.13,-.06],[.78,0,.13,.03],[.82,-.04,.18,.06],[1,'A']],
    P:{culasse:{q:c=>c.y>.04&&c.a[2]>-.33&&c.z<-.02,d:[[.06,0,0,0],[.1,0,0,.085],[.7,0,0,.085],[.78,0,0,.11],[.805,0,0,0]]},chien:{q:c=>c.z>-.02&&c.y>.05,c:[0,.07,-.02],r:[[.06,0,0,0],[.1,.6,0,0]]}},
    O:{chargeur:{t:[[.3,.56]],o:[0,.06,-.02],r:[-.24,0,0]}},jette:[[.13,'chargeur',[.05,-1.2,.25],[0,-.24,.06]]],ev:[[.07,'m_arme'],[.13,'m_sort'],[.54,'m_entre'],[.565,'m_tape'],[.8,'m_arme'],[.81,'effet','etincelle',[.03,.08,-.2]]]},
  // Harpon : un trait tiré du carquois, couché sur le rail, poussé à fond, puis treuil retendu
  harpoon:{t:.3,r:[[0,0,0,0],[.1,.22,.2,.2],[.5,.2,.2,.22],[.56,.3,.18,.2],[.62,.24,.2,-.3],[.9,.2,.16,-.3],[.94,.32,.1,-.1],[1,0,0,0]],g:[[0,0,0,0],[.12,-.02,-.05,.16],[.92,-.02,-.05,.16],[1,0,0,0]],
    L:[[0,'A'],[.17,'D'],[.23,'D'],[.36,-.16,.24,-.1],[.44,-.03,.09,-.22],[.54,-.03,.075,-.36],[.57,-.03,.075,-.36],...rond(3,.63,.88,[-.09,-.075,-.24,0],.05),[1,'A']],
    P:{trait:{q:c=>c.a[2]<-.97,prise:[0,.075,-.36],c:[0,.055,-.4],tenu:[[.23,.545]],cache:[[.04,.23]],r:[[.23,.9,-.2,.6],[.36,.25,-.12,.3],[.44,0,0,0]]},bobine:{q:c=>c.y<-.05&&Math.abs(c.z+.24)<.03,c:[0,-.075,-.24],r:[[.63,0,0,0],[.88,-6*PI,0,0]],lin:1}},
    ev:[[.24,'m_sort'],[.45,'m_clic'],[.54,'m_entre'],[.55,'effet','etincelle',[0,.06,-.4]],...[0,1,2,3,4,5,6,7,8].map(i=>[.64+i*.027,'m_cran']),[.93,'m_tape']]},
  // Crépitant : tambour dévissé, jeté, remplacé, vissé d'un quart de tour, levier claqué
  smg:{t:.25,r:[[0,0,0,0],[.12,.3,.1,.55],[.5,.28,.1,.5],[.6,.36,.1,.42],[.66,.3,.1,.42],[.76,.2,.1,.6],[.82,.28,.1,.6],[1,0,0,0]],g:[[0,0,0,0],[.12,-.02,.05,.08],[.84,-.02,.05,.08],[1,0,0,0]],
    L:[[0,'A'],[.09,-.12,-.1,-.2],[.17,-.1,-.13,-.2],[.24,-.2,-.34,-.14],[.34,'C'],[.38,'C'],[.5,-.13,-.3,-.18],[.56,-.12,-.1,-.2],[.66,-.09,-.16,-.2],[.76,.06,.1,-.17],[.81,.06,.1,-.05],[.86,.0,.18,-.04],[1,'A']],
    P:{tambour:{q:c=>c.y<.012&&c.z>-.26&&c.z<-.14,c:[0,-.095,-.2],prise:[-.12,-.1,-.2],tenu:[[.17,.24],[.38,.56]],cache:[[.24,.38]],r:[[.09,0,0,0],[.17,0,0,.9],[.24,0,0,1.2],[.38,.5,0,-1.4],[.56,0,0,-.9],[.66,0,0,0]]},levier:{q:c=>c.x>.045&&c.y>.03&&Math.abs(c.z+.17)<.02,d:[[.76,0,0,0],[.81,0,0,.1],[.835,0,0,0]]}},
    jette:[[.24,'tambour',[-1,-.2,.1]]],ev:[[.1,'m_cran'],[.16,'m_sort'],[.55,'m_entre'],[.6,'m_cran'],[.63,'m_cran'],[.655,'m_tape'],[.77,'m_arme'],[.835,'m_clic']]},
  // Bombarde : dressée comme un mortier, deux obus lâchés dans la gueule, cordon tiré
  bomb:{t:.25,o:[.2,-.06,.05,.72,-.14],ref:1,r:[[0,0,0,0],[.13,1.0,.42,.12],[.34,1.0,.42,.12],[.37,.93,.42,.12],[.42,1.0,.42,.12],[.62,1.0,.42,.12],[.65,.92,.42,.12],[.7,1.0,.42,.12],[.82,.15,.1,-.2],[.9,.24,.05,-.2],[1,0,0,0]],g:[[0,0,0,0],[.13,-.1,-.5,.08],[.34,-.1,-.5,.08],[.37,-.1,-.55,.1],[.42,-.1,-.5,.08],[.62,-.1,-.5,.08],[.65,-.1,-.55,.1],[.7,-.1,-.5,.08],[.84,-.04,-.12,.06],[1,0,0,0]],
    L:[[0,'A'],[.12,'C'],[.17,'C'],[.27,-.06,.12,-1.06],[.31,-.03,.1,-1.0],[.34,-.14,.1,-1.04],[.43,'C'],[.47,'C'],[.56,-.06,.12,-1.06],[.6,-.03,.1,-1.0],[.64,-.14,.1,-1.04],[.8,.02,.32,.06],[.84,.02,.32,.07],[.89,-.08,.4,.2],[.93,-.05,.36,.16],[1,'A']],
    P:{cordon:{q:c=>c.y>.2&&c.z>.0,c:[0,.17,.02],r:[[.84,0,0,0],[.89,.55,0,.2],[.92,-.15,0,0],[.96,0,0,0]]}},
    O:{obus:{t:[[.17,.31],[.47,.6]],o:[.06,.0,-.05]},obus2:{t:[[.31,.36],[.6,.65]],de:'obus',d:[[.31,0,.06,-1.03],[.36,0,.06,-.5],[.599,0,.06,-.5],[.6,0,.06,-1.03],[.65,0,.06,-.5]]}},
    ev:[[.31,'m_tube'],[.365,'m_tape'],[.37,'effet','fumee',[0,.06,-.9]],[.6,'m_tube'],[.655,'m_tape'],[.66,'effet','fumee',[0,.06,-.9]],[.87,'m_arme'],[.93,'m_clic']]},
  // Gymnote : bocal vide dévissé et jeté, bocal plein vissé, l'anguille se réveille
  gymnote:{t:.2,r:[[0,0,0,0],[.12,.12,.12,.3],[.6,.1,.12,.28],[.68,.16,.1,.1],[1,0,0,0]],g:[[0,0,0,0],[.12,0,-.1,.08],[.7,0,-.1,.08],[1,0,0,0]],vif:[.7,.9],
    L:[[0,'A'],[.1,-.075,.2,-.02],[.2,-.06,.2,.02],[.27,-.12,.42,.0],[.31,-.25,.3,.1],[.4,'C'],[.44,'C'],[.55,-.1,.4,.0],[.61,-.075,.2,-.04],[.7,-.05,.2,.03],[.76,-.07,.26,.0],[1,'A']],
    P:{bocal:{q:c=>c.a[1]>.1&&c.z>-.09&&c.z<.05,c:[0,.2,-.02],prise:[-.075,.2,-.02],tenu:[[.2,.31],[.44,.61]],cache:[[.31,.44]],r:[[.1,0,0,0],[.2,0,1.5,0],[.31,0,1.6,.7],[.44,.4,-1.6,.4],[.55,0,-1.5,.1],[.61,0,-1.5,0],[.7,0,0,0]]}},
    jette:[[.31,'bocal',[-1.2,.9,.5]]],ev:[[.12,'m_cran'],[.17,'m_cran'],[.22,'m_sort'],[.6,'m_entre'],[.64,'m_cran'],[.69,'m_clic'],...[.71,.76,.8,.85].flatMap((t,i)=>[[t,'effet','foudre',[(i%2?-1:1)*.03,.03,-1]],i%2?[t,'m_cran']:[t,'m_etin']])]},
  // Grappin : le crochet pend au bout du câble, la manivelle le remonte tour après tour jusqu'au claquement
  grappin:{t:.3,o:[.36,.05,.14,.6,.1],r:[[0,0,0,0],[.12,-.12,.3,.3],[.78,-.08,.3,.3],[.83,.4,.2,.15],[.9,.05,.08,0],[1,0,0,0]],g:[[0,0,0,0],[.12,-.14,.05,.08],[.8,-.14,.05,.08],[.84,-.1,.09,.16],[1,0,0,0]],
    L:[[0,'A'],[.14,.15,.14,.08],...rond(4,.17,.78,[.15,.04,.04,.45],.095,48),[.82,.1,.2,.04],[1,'A']],
    P:{crochet:{q:c=>c.b[2]<-.55,c:[0,.05,-.62],d:[[.05,0,0,0],[.12,0,-.04,-.42],[.3,0,-.03,-.32],[.5,0,-.02,-.2],[.66,0,-.01,-.1],[.77,0,0,-.03],[.8,0,0,0]],r:[[.05,0,0,0],[.13,-.5,.3,.5],[.24,-.25,-.25,-.4],[.38,-.4,.2,.3],[.52,-.2,-.15,-.2],[.66,-.15,.1,.1],[.8,0,0,0]]},manivelle:{q:c=>c.x>.09,c:[.1,.04,.04],r:[[.17,0,0,0],[.78,-8*PI,0,0]],lin:1},bobine:{q:c=>Math.abs(c.y-.04)<.11&&Math.abs(c.z-.04)<.11&&c.b[2]<.2&&c.x<.09,c:[0,.04,.04],r:[[.05,0,0,0],[.12,3*PI,0,0],[.17,3*PI,0,0],[.78,-8*PI,0,0]],lin:1}},
    O:{cable:{t:[[.05,.8]],etire:['crochet',[0,.05,-.62]]}},ev:[[.06,'m_sort'],[.1,'m_tape'],...Array.from({length:16},(_,i)=>[.18+i*.0375,'m_cran']),[.8,'m_tape'],[.805,'m_entre'],[.81,'effet','etincelle',[0,.05,-.66]]]},
  // Souffle-bulles : bouchon à charnière ouvert, savon versé, refermé, deux coups de poire
  bulle:{t:.2,o:[.27,-.03,.1,.68,-.5],r:[[0,0,0,0],[.12,.1,.1,.06],[.55,.1,.1,.0],[.62,.02,.1,.1],[.7,.14,.05,.2],[.74,.05,.05,.2],[.82,.16,.05,.2],[.87,.05,.05,.15],[1,0,0,0]],g:[[0,0,0,0],[.12,0,-.16,.08],[.6,0,-.16,.08],[.8,0,-.04,.05],[1,0,0,0]],
    L:[[0,'A'],[.09,-.03,.42,.02],[.14,.04,.47,.0],[.23,'C'],[.27,'C'],[.36,-.13,.52,.0],[.4,-.12,.53,.0],[.5,-.12,.53,.0],[.54,-.14,.44,.04],[.585,.0,.42,.0],[.66,-.07,.0,.21],[.9,-.07,.0,.21],[1,'A']],
    P:{bouchon:{q:c=>c.y>.34,c:[.055,.345,0],r:[[.09,0,0,0],[.14,0,0,-2.1],[.54,0,0,-2.1],[.58,0,0,0]]},poire:{q:c=>c.z>.18&&c.x<0,c:[-.05,0,.2],e:[[.67,1,1,1],[.72,.62,.62,1.15],[.77,1,1,1],[.79,1,1,1],[.84,.6,.6,1.15],[.89,1,1,1]]}},
    O:{savon:{t:[[.27,.53]],o:[.03,.02,0],r:[[.27,0,0,0],[.36,0,0,-.6],[.4,0,0,-2.1],[.5,0,0,-2.2],[.54,0,0,-1]]}},jette:[[.53,'savon',[-1.3,1.2,.6]]],ev:[[.1,'bouchon'],[.38,'m_verse'],[.44,'m_verse'],...[.4,.43,.46,.49].map(t=>[t,'effet','goutte',[0,.42,0]]),[.57,'m_tape'],[.7,'bulle'],[.71,'effet','bulles',[0,.05,-.8]],[.82,'bulle'],[.83,'effet','bulles',[0,.05,-.8]]]},
  // Brasero : deux poignées de braises dans la cheminée, une secousse, le foyer reprend
  brasero:{t:.2,o:[.27,.0,.1,.68,-.5],r:[[0,0,0,0],[.12,.12,.1,.12],[.56,.12,.1,.12],[.62,.3,.1,.35],[.67,.05,.1,-.2],[.72,.3,.1,.3],[.77,.05,.05,-.05],[.83,.2,0,0],[1,0,0,0]],g:[[0,0,0,0],[.12,-.03,-.12,.08],[.58,-.03,-.12,.08],[.62,-.03,-.03,.05],[.67,-.03,-.12,.05],[.72,-.03,-.03,.05],[.77,-.03,-.1,.05],[1,0,0,0]],
    L:[[0,'A'],[.12,'C'],[.16,'C'],[.27,.04,.56,-.08],[.3,.05,.53,-.08],[.36,'C'],[.4,'C'],[.5,.04,.56,-.08],[.53,.05,.53,-.08],[.6,-.09,.31,-.17],[.8,-.09,.31,-.17],[1,'A']],P:{},
    O:{braise:{t:[[.16,.3],[.4,.53]],o:[.03,-.05,-.03]},braise2:{t:[[.3,.35],[.53,.58]],de:'braise',d:[[.3,.09,.48,-.1],[.35,.075,.3,-.1],[.529,.075,.3,-.1],[.53,.09,.48,-.1],[.58,.075,.3,-.1]]}},
    ev:[[.33,'m_tape'],[.34,'effet','braises',[.1,.42,-.1]],[.56,'m_tape'],[.57,'effet','braises',[.1,.42,-.1]],[.63,'m_cran'],[.67,'m_clic'],[.72,'m_cran'],[.8,'feu'],[.81,'effet','flamme',[.1,.44,-.1]],[.86,'effet','flamme',[0,.08,-.75]]]}};

let E,SC,OB={},DEB=[],AUR=[];const vA=V(),vB=V(),vC=V(),q0=new T.Quaternion(),q1=new T.Quaternion(),e0=new T.Euler(),m4=new T.Matrix4(),q2=new T.Quaternion();
export function init(e){E=e;SC=e.scene;const B=(w,h,d)=>new T.BoxGeometry(w,h,d),CY=(a,b,h,n=12)=>new T.CylinderGeometry(a,b,h,n),SP=r=>new T.SphereGeometry(r,14,10),IC=r=>new T.IcosahedronGeometry(r,0),L=1.5708;
  const ca=x=>[[CY(.024,.024,.06),0xc43a22,x,.018,0],[CY(.0262,.0262,.026),0xe0a83c,x,-.02,0]];
  OB={cart:e.fuse([...ca(-.026),...ca(.026)]),douille:e.fuse(ca(0)),chargeur:e.fuse([[B(.036,.17,.056),0x37474f],[B(.046,.022,.068),0xe0a83c,0,-.09,0],[CY(.014,.014,.045,8),0xf0c060,0,.088,-.004,L]]),
    cable:e.fuse([[CY(.009,.009,1,6),0x3a2c26,0,0,.5,L]]),savon:e.fuse([[SP(.062),0xf28ab2],[CY(.02,.03,.06),0xf6b7cf,0,.07,0],[CY(.026,.026,.018),0xe0a83c,0,.1,0]]),
    braise:e.fuse([[IC(.05),0x2c1d18],[IC(.033),e.LAMP,.036,.02,.02],[IC(.036),0x3a241c,-.045,.01,.01],[IC(.03),e.LAMP,-.02,.04,-.025],[IC(.028),0xff7a28,.01,-.02,.045]]),bouchon:e.fuse([[CY(.03,.024,.05),0xc89a62]]),eclat:e.fuse([[IC(.045),0x8fe4ff]]),obus:e.obus.clone().scale(.46,.46,.46)};
  for(let i=0;i<(e.touch?8:14);i++){const m=new T.Mesh(OB.cart,e.MAT);m.visible=false;SC.add(m);DEB.push({m,l:0,v:V(),w:V(),s:1})}
  for(let i=0;i<(e.touch?3:6);i++)AUR.push(aura(i))}

// ---------- Pièces mobiles : le modèle d'une arme est découpé une seule fois, en partageant ses sommets ----------
const PIECES=new Map();
export function decoupe(id,g){let r=PIECES.get(g);if(r)return r;const F=FICHES[id],P=g.attributes.position,n=P.count,I0=g.index?.array,k=g.userData.n?.[0]??(I0?.length||n),I=new Uint32Array(k);for(let i=0;i<k;i++)I[i]=I0?I0[i]:i;
  const cle=new Map(),pa=[],w=new Uint32Array(n),f=i=>{while(pa[i]!==i)i=pa[i]=pa[pa[i]];return i};
  for(let i=0;i<n;i++){const c=Math.round(P.getX(i)*2500)+','+Math.round(P.getY(i)*2500)+','+Math.round(P.getZ(i)*2500);let j=cle.get(c);if(j===undefined){cle.set(c,j=pa.length);pa.push(j)}w[i]=j}
  for(let i=0;i<k;i+=3){pa[f(w[I[i]])]=f(w[I[i+1]]);pa[f(w[I[i+1]])]=f(w[I[i+2]])}
  const M=new Map();for(let i=0;i<k;i++){const c=f(w[I[i]]);let q=M.get(c);if(!q)M.set(c,q={a:[9,9,9],b:[-9,-9,-9]});const v=I[i];for(let j=0;j<3;j++){const u=P.array[v*3+j];if(u<q.a[j])q.a[j]=u;if(u>q.b[j])q.b[j]=u}}
  const T_={'':[]};for(const m in F.P)T_[m]=[];for(const q of M.values()){q.x=(q.a[0]+q.b[0])/2;q.y=(q.a[1]+q.b[1])/2;q.z=(q.a[2]+q.b[2])/2;q.n='';for(const m in F.P)if(F.P[m].q(q)){q.n=m;break}}
  for(let i=0;i<k;i+=3)T_[M.get(f(w[I[i]])).n].push(I[i],I[i+1],I[i+2]);
  r={};for(const m in T_){if(!T_[m].length&&m)continue;const o=new T.BufferGeometry();for(const a in g.attributes)o.setAttribute(a,g.attributes[a]);o.setIndex(n>65535?new T.Uint32BufferAttribute(T_[m],1):new T.Uint16BufferAttribute(T_[m],1));o.boundingSphere=g.boundingSphere;r[m]=o}
  PIECES.set(g,r);return r}

// ---------- Appelé par l'animation : ce que font l'arme, le buste et la main ----------
// Pendant le geste, le buste pivote et l'arme sort sur la droite : vue de derrière, elle n'est plus cachée par le corps [droite, haut, arrière, torsion, lacet]
const SORT=[.22,.08,.12,.68,-.55];
export function geste(a,id,p,t){const F=FICHES[id];if(!F)return null;const s=a.gst??={};s.id=id;s.p=p;s.r=piste(F.r,p);s.g=piste(F.g,p);s.e=Math.min(ez(p*8),ez((1-p)*8));s.t=F.t*s.e;s.o=F.o||SORT;s.vu=E.G.t;if(F.vif&&p>F.vif[0]&&p<F.vif[1]){const k=S((p-F.vif[0])/(F.vif[1]-F.vif[0])*PI);s.r[0]+=S(t*61)*.05*k;s.r[1]+=S(t*47)*.07*k;s.r[2]+=S(t*53)*.09*k}return s}
// Main gauche dans le repère de l'arme. g, ro : pose de l'arme ; A : prise habituelle ; tw, dy : torsion et hauteur du buste
const REP={C:[-.33,.93,-.04],D:[-.24,1.5,.16]};
export function main(s,g,ro,A,tw,dy){const L=FICHES[s.id].L,p=s.p;let i=0;while(i<L.length-1&&L[i+1][0]<=p)i++;const a=L[i],b=L[Math.min(i+1,L.length-1)],u=a===b?0:ez((p-a[0])/(b[0]-a[0]));
  const pt=(k,o)=>{if(k[1]==='A')return o.set(A[0],A[1],A[2]);if(REP[k[1]]){const c=REP[k[1]];o.set(c[0]*C(tw)+c[2]*S(tw),c[1]+dy,c[2]*C(tw)-c[0]*S(tw));o.x-=g[0];o.y-=g[1];o.z-=g[2];return o.applyQuaternion(q0.setFromEuler(e0.set(ro[0],ro[1],ro[2],'YXZ')).invert())}return o.set(k[1]*1.1,k[2]*1.1,k[3]*1.1)};
  pt(a,vA);pt(b,vB);vA.lerp(vB,u);s.L??=V();s.L.copy(vA);return[vA.x,vA.y,vA.z]}

// ---------- Appelé après l'animation : pièces, objets apportés, sons, effets, débris ----------
const lieu=(a,q)=>{a.hand.updateWorldMatrix(true,false);return V(...q).applyMatrix4(a.hand.matrixWorld)};
function place(m,c,d,r,e){m.rotation.set(r[0],r[1],r[2]);m.scale.set(e[0],e[1],e[2]);m.quaternion.setFromEuler(m.rotation);vA.set(c[0]*e[0],c[1]*e[1],c[2]*e[2]).applyQuaternion(m.quaternion);m.position.set(c[0]+d[0]-vA.x,c[1]+d[1]-vA.y,c[2]+d[2]-vA.z)}
const Z3=[0,0,0],U3=[1,1,1];
export function apres(a,geo){const s=a.gst,ok=s&&a.rl>0&&s.vu===E.G.t&&a.hand.visible,M=a.pcs;
  if(!ok){if(M&&a.pcA){for(const k in M)M[k].visible=false;a.pcA=false}if(!(a.rl>0))a.gP=undefined;a.hand.geometry=geo;return}
  const F=FICHES[s.id],p=s.p,G=decoupe(s.id,geo),X=a.pcs??={};a.pcA=true;if(a.pcG!==geo){for(const k in X)X[k].visible=false;a.pcG=geo}
  a.hand.geometry=G[''];const h=vC.copy(s.L).divideScalar(1.1).clone();
  const maille=(k,g,mat)=>{let m=X[k];if(!m){m=X[k]=new T.Mesh(g,mat);a.hand.add(m)}if(m.geometry!==g)m.geometry=g;if(m.material!==mat)m.material=mat;m.visible=true;return m};
  const PL={};for(const k in F.P){const q=F.P[k],g=G[k];if(!g)continue;const vide=q.cache&&entre(p,q.cache);if(vide){if(X[k])X[k].visible=false;continue}
    const m=maille(k,g,a.hand.material),d=q.d?piste(q.d,p):[0,0,0];if(q.tenu&&entre(p,q.tenu)){d[0]+=h.x-q.prise[0];d[1]+=h.y-q.prise[1];d[2]+=h.z-q.prise[2]}
    place(m,q.c||Z3,d,q.r?(q.lin?droit(q.r,p):piste(q.r,p)):Z3,q.e?piste(q.e,p):U3);PL[k]=m}
  for(const k in F.O||{}){const q=F.O[k];if(!entre(p,q.t)){if(X[k])X[k].visible=false;continue}const n=q.de||k,m=maille(k,OB[n],n=='obus'?E.CMAT:E.MAT);
    if(q.etire){const c=PL[q.etire[0]];if(!c){m.visible=false;continue}vA.set(...q.etire[1]);vB.copy(vA).applyQuaternion(c.quaternion).add(c.position);const d=vB.distanceTo(vA);m.position.copy(vB);m.scale.set(1,1,Math.max(.01,d));if(d>.01)m.quaternion.setFromUnitVectors(vC.set(0,0,1),vA.sub(vB).normalize());m.visible=d>.012}
    else{if(q.d)m.position.set(...piste(q.d,p));else m.position.set(h.x+q.o[0],h.y+q.o[1],h.z+q.o[2]);if(q.r)m.rotation.set(...(Array.isArray(q.r[0])?piste(q.r,p):q.r))}}
  const p0=a.gP;a.gP=p;if(p0===undefined||p<p0||p-p0>.3)return;
  for(const [t,k,g,l] of F.ev||[])if(p0<t&&p>=t){if(k!='effet')E.snd(k,a.pos);else if(a.pos.distanceToSquared(E.cam.position)<900)effet(g,lieu(a,l))}
  if(a.pos.distanceToSquared(E.cam.position)<700)for(const [t,k,v,l] of F.jette||[])if(p0<t&&p>=t){const g=G[k]||OB[k];if(!g)continue;a.hand.updateWorldMatrix(true,false);const c=F.P[k]?.c;if(X[k]){X[k].updateMatrix();m4.multiplyMatrices(a.hand.matrixWorld,X[k].matrix)}else m4.copy(a.hand.matrixWorld).multiply(new T.Matrix4().setPosition(...(l||(k=='douille'?[0,.08,-.25]:[h.x,h.y,h.z]))));debris(g,k=='obus'?E.CMAT:G[k]?a.hand.material:E.MAT,m4,v,a,c)}}
const droit=(K,p)=>{let i=0;while(i<K.length-1&&K[i+1][0]<=p)i++;const a=K[i],b=K[Math.min(i+1,K.length-1)],u=a===b?0:cl((p-a[0])/(b[0]-a[0]),0,1);return[1,2,3].map(j=>a[j]+(b[j]-a[j])*u)};
function effet(g,p){const b=E.jet;if(g=='fumee')for(let i=0;i<5;i++)b(p,0xd9d3c8,.5,.9,-1.2,.7);else if(g=='etincelle')for(let i=0;i<6;i++)b(p,0xffd873,1.8,1.2,9,.3);else if(g=='foudre')for(let i=0;i<6;i++)b(p,i%2?0x9ff4ff:0x4fb8ff,2.4,.6,2,.28);else if(g=='goutte')for(let i=0;i<2;i++)b(p,i?0xffc4dc:0xbfeaff,.3,-.6,6,.4);else if(g=='bulles')for(let i=0;i<8;i++)b(p,i%2?0xdff6ff:0xffd0e4,.9,.7,-1.4,1);else if(g=='braises')for(let i=0;i<8;i++)b(p,i%3?0xff8a2a:0xffd060,.8,2,3,.6);else if(g=='flamme')for(let i=0;i<14;i++)b(p,[0xff6a1c,0xffb03a,0xffe07a][i%3],1.1,2.6,-1,.5);else if(g=='verre')for(let i=0;i<14;i++)b(p,i%3?0x7fdcff:0xe6fbff,2.6,1.6,9,.6)}

// Débris : tombent, rebondissent une fois ou deux, puis s'effacent
function debris(g,mat,m,v,a,c){const o=DEB.reduce((x,y)=>y.l<x.l?y:x);o.m.geometry=g;o.m.material=mat;m.decompose(o.m.position,o.m.quaternion,o.m.scale);o.c=c?V(...c):V();o.s=o.m.scale.x;const y=a.yaw;o.p=V().copy(o.c).multiplyScalar(o.s).applyQuaternion(o.m.quaternion).add(o.m.position);o.v.set(v[0]*C(y)+v[2]*S(y)+a.vel.x*.8,v[1],v[2]*C(y)-v[0]*S(y)+a.vel.z*.8);o.w.set(rr(-7,7),rr(-4,4),rr(-7,7));o.l=1.5;o.sol=E.ground(o.p.x,o.p.z,o.p.y);o.m.visible=true}
let chauffe=0;export function maj(dt){if(chauffe<4&&++chauffe){const x=AUR[0];if(!x.a)x.m.visible=chauffe<4} // premières images : la lumière est préparée d'avance, invisible
  for(const o of DEB){if(o.l<=0)continue;o.l-=dt;if(o.l<=0){o.m.visible=false;continue}o.v.y-=13*dt;o.p.addScaledVector(o.v,dt);if(o.p.y<o.sol+.05){o.p.y=o.sol+.05;if(o.v.y<0){o.v.y*=-.32;o.v.x*=.5;o.v.z*=.5;o.w.multiplyScalar(.45)}}const w=o.w.length();if(w>.01)o.m.quaternion.premultiply(q0.setFromAxisAngle(vA.copy(o.w).divideScalar(w),w*dt));const s=o.s*Math.min(1,o.l*4);o.m.scale.setScalar(s);o.m.position.copy(o.p).sub(vA.copy(o.c).multiplyScalar(s).applyQuaternion(o.m.quaternion))}
  for(const x of AUR){const a=x.a;if(!a)continue;const u=x.u;if(a.use>0&&a.alive&&a.useK==x.k){x.f=1;x.der=1-a.use/x.n}else{if(x.f==1&&x.der>.93)x.gagne=true;x.f-=dt/(x.gagne?.6:.16);if(x.f<=0||!a.alive){x.a=null;x.m.visible=false;continue}}
    x.m.visible=a.g.visible;x.m.position.copy(a.pos);x.m.scale.setScalar(a.boss?1.3:1);u.t.value=E.G.t;u.p.value=x.gagne?1:x.der;u.f.value=x.f;u.g.value=x.gagne?1-x.f:0}}
function halo(a,k,n){if(AUR.some(x=>x.a===a&&x.k==k&&!x.gagne))return;const x=AUR.find(x=>!x.a);if(!x||a.pos.distanceToSquared(E.cam.position)>2500)return;x.a=a;x.k=k;x.n=n;x.f=1;x.der=0;x.gagne=false;x.u.k.value=k=='shield'?1:0;x.m.geometry=k=='shield'?gB:gS}
export function vider(){for(const o of DEB){o.l=0;o.m.visible=false}for(const x of AUR){x.a=null;x.m.visible=false}}

// ---------- Lumières du soin (deux rubans qui montent) et du bouclier (une bulle qui descend) ----------
let gB,gS;function aura(i){if(!gB){gB=new T.SphereGeometry(1,28,20);const P=[],U=[],I=[];for(let b=0;b<2;b++)for(let j=0;j<=48;j++){for(const w of [0,1]){P.push(j/48,w,b);U.push(j/48,w)}if(j<48){const n=b*98+j*2;I.push(n,n+1,n+3,n,n+3,n+2)}}const n=P.length/3;for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(x,y,5);U.push(x,y)}I.push(n,n+1,n+2,n,n+2,n+3);gS=new T.BufferGeometry();gS.setAttribute('position',new T.Float32BufferAttribute(P,3));gS.setAttribute('uv',new T.Float32BufferAttribute(U,2));gS.setIndex(I)}
  const u={t:{value:0},p:{value:0},f:{value:1},g:{value:0},k:{value:0}},m=new T.Mesh(i%2?gB:gS,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
    vertexShader:`uniform float t,p,g,k;varying vec3 vP,vN,vW;varying vec2 vU;varying float vG;
void main(){vP=position;vec3 q;vN=vec3(0.,1.,0.);vG=0.;vU=vec2(0.);
if(k>.5){q=position*vec3(.84,1.27,.84)*(1.+g*.16)+vec3(0.,1.08,0.);vN=normalize(position/vec3(.84,1.27,.84));}
else{vU=uv;vG=position.z;if(vG>4.){q=vec3(position.x*.95,.07,position.y*.95);}
else{float h=position.x,a=h*7.5+t*3.6+vG*3.1416,r=.56+.12*sin(h*3.1416)+g*.35;q=vec3(cos(a)*r,.05+h*2.05+(position.y-.5)*.24*sin(h*3.1416),sin(a)*r);vN=vec3(cos(a),0.,sin(a));}}
vec4 w=modelMatrix*vec4(q,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*vN);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`uniform float t,p,f,g,k;varying vec3 vP,vN,vW;varying vec2 vU;varying float vG;
float hexa(vec2 q){q*=vec2(1.,1.1547);q.x+=.5*mod(floor(q.y),2.);vec2 c=abs(fract(q)-.5);return smoothstep(.36,.5,max(c.x,c.y));}
void main(){float a=0.,co=.72;vec3 C;
if(k>.5){float d=smoothstep(.66,.95,p),bas=1.05-d*2.15,front=exp(-(vP.y-bas)*(vP.y-bas)*49.)*(1.-smoothstep(.93,1.,p)),vu=smoothstep(bas-.02,bas+.06,vP.y)*step(.66,p),fr=pow(max(0.,1.-abs(dot(normalize(cameraPosition-vW),vN))),2.4);
float h=hexa(vec2(atan(vP.x,vP.z)*3.2,vP.y*4.2)),on=.6+.4*sin(vP.y*7.-t*5.);a=vu*(fr*.85+h*(.1+.34*fr)*on+.035)+front*step(.66,p)*.9+g*vu*fr*.5;C=mix(vec3(.02,.30,1.),vec3(.45,.90,1.),clamp(fr*.45+front*.9+h*.25,0.,1.));}
else{float av=smoothstep(.2,.85,p);if(vG>4.){float d=length(vU),r=fract(t*.9);a=(pow(max(0.,1.-d),1.6)*.5+exp(-(d-r)*(d-r)*121.)*(1.-r)*.8)*av;C=vec3(.10,.95,.22);}
else{float h=vU.x,s=max(0.,1.-abs(vU.y*2.-1.));a=pow(s,1.3)*smoothstep(0.,.12,h)*(1.-smoothstep(av*1.05-.22,av*1.05+g*.2,h))*smoothstep(.02,.42,abs(dot(normalize(cameraPosition-vW),vN)))*(.65+.35*sin(h*26.-t*13.));C=mix(vec3(.03,.85,.16),vec3(.75,1.,.5),pow(s,5.)*.85);}a*=1.+g*.7;}
a*=f;if(a<.004)discard;gl_FragColor=vec4(C*1.15,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
a=min(a,1.);gl_FragColor=vec4(gl_FragColor.rgb*a,a*co);}`}));m.frustumCulled=false;m.renderOrder=7;m.visible=false;SC.add(m);return{m,u,a:null,f:0}}

// ---------- Soin : bouchon qui saute, trois longues gorgées, flacon jeté, bouche essuyée. Bouclier : secoué, levé, écrasé au-dessus de la tête ----------
const SOIN={R:[[0,.42,.95,-.08],[.1,.2,1.16,-.4],[.2,.2,1.16,-.4],[.3,.17,1.44,-.44],[.36,.15,1.55,-.43],[.76,.15,1.57,-.43],[.82,.3,1.3,-.42],[.88,.55,1.36,-.22],[.94,.5,1.05,-.1],[1,.42,.95,-.05]],L:[[0,-.42,.95,-.08],[.1,.07,1.33,-.4],[.14,.07,1.33,-.4],[.18,-.18,1.52,-.42],[.3,-.44,1.02,-.12],[.74,-.44,1.02,-.12],[.82,.06,1.52,-.38],[.88,-.24,1.5,-.36],[1,-.42,.95,-.05]],pot:[[0,.3,0,0],[.1,0,0,.1],[.2,.05,0,.1],[.32,1.2,0,.05],[.38,1.75,0,0],[.76,2.15,0,0],[.82,.7,0,-.4]]},
  BOUC={R:[[0,.42,.95,-.08],[.12,.21,1.22,-.42],[.38,.21,1.22,-.42],[.5,.23,1.82,-.22],[.6,.25,1.86,-.2],[.66,.08,1.84,-.22],[.72,.3,1.8,-.2],[.86,.62,1.12,-.1],[1,.45,.95,-.05]]};BOUC.L=BOUC.R.map(([t,x,y,z])=>[t,-x,y,z]);
export function soigne(a,P,H,p,t){const s=a.useK=='shield',K=s?BOUC:SOIN,u=Math.min(ez(p*7),ez((1-p)*7)),v=Math.hypot(a.vel.x,a.vel.z);P.gun=null;const R_=piste(K.R,p),L_=piste(K.L,p),X=a.sg??={};X.p=p;X.t=t;P.lean=(P.lean||0)*.3;P.tilt=(P.tilt||0)*.4;
  if(s){const k=ez((p-.12)*12)*(1-ez((p-.38)*14)),q=S(t*34)*.05*k;R_[1]+=q;L_[1]+=q;R_[0]+=q*.5;L_[0]+=q*.5;const le=ez((p-.38)*8)*(1-ez((p-.64)*14)),ch=ez((p-.64)*14)*(1-ez((p-.86)*7));P.twist=P.twist*.3-.28*u;P.lean+=-.16*le+.12*ch;H[0]=.5*le-.18*ch+.1*k;H[1]=.28*u;if(v<1)P.y=(P.y||0)-.07*ch;X.o=[(R_[0]+L_[0])/2,(R_[1]+L_[1])/2-.16+.2*le,(R_[2]+L_[2])/2];X.r=[q*2,t*0,0];X.vu=p<.655}
  else{const b=ez((p-.3)*14)*(1-ez((p-.76)*14)),g=S(cl((p-.38)/.38,0,1)*PI*6),gl=Math.max(0,g)*b;P.twist=P.twist*.3-.62*u;P.lean-=.2*b;H[0]=.38*b+.07*gl;H[1]=.42*u*(1-b*.4)+S(cl((p-.8)/.09,0,1)*PI)*.25;R_[1]+=gl*.025;const f=ez((p-.88)*14)*(1-ez((p-.95)*18));P.lean+=.1*f;X.r=piste(K.pot,p);q1.setFromEuler(e0.set(...X.r,'XYZ'));vA.set(-.1,-.15,0).applyQuaternion(q1);X.o=[R_[0]+vA.x,R_[1]+vA.y,R_[2]+vA.z];X.vu=p<.87}
  P.R={to:R_,b:1,pole:[1,-.6,.3]};P.L={to:L_,b:1,pole:[-1,-.6,.3]}}
const EV={heal:[[.13,'bouchon'],[.42,'gorgee'],[.545,'gorgee'],[.67,'gorgee'],[.87,'swing']],shield:[[.16,'secoue'],[.22,'secoue'],[.28,'secoue'],[.34,'secoue'],[.655,'brise'],[.69,'dome']]};
export function apresSoin(a){if(!(a.use>0)||!a.sg){if(a.pot)a.pot.visible=false;if(a.lie)a.lie.visible=false;a.sP=undefined;return}
  const X=a.sg,k=a.useK,p=X.p;if(!a.pot){a.pot=new T.Mesh(E.cans[k],E.CMAT);a.body.add(a.pot);a.lie=new T.Mesh(OB.bouchon,E.MAT);a.pot.add(a.lie)}const m=a.pot;m.geometry=E.cans[k];m.visible=X.vu;m.position.set(...X.o);m.rotation.set(...X.r);m.scale.setScalar(E.pot);a.lie.visible=k=='heal'&&p<.135;a.lie.position.set(0,.555,0);
  halo(a,k,k=='heal'?2.5:2);const p0=a.sP;a.sP=p;if(p0===undefined||p<p0||p-p0>.3)return;for(const [t,s] of EV[k])if(p0<t&&p>=t)E.snd(s,a.pos);
  if(a.pos.distanceToSquared(E.cam.position)>700)return;const la=q=>{m.updateWorldMatrix(true,false);return V(...q).applyMatrix4(m.matrixWorld)};
  if(k=='heal'){if(p0<.135&&p>=.135){m.updateWorldMatrix(true,false);a.lie.updateMatrix();debris(OB.bouchon,E.MAT,m4.multiplyMatrices(m.matrixWorld,a.lie.matrix),[-.6,3.4,-.5],a);effet('goutte',la([0,.56,0]))}if(p0<.87&&p>=.87){m.updateWorldMatrix(true,false);debris(m.geometry,E.CMAT,m.matrixWorld,[2,1.6,.6],a,[0,.25,0])}}
  else if(p0<.655&&p>=.655)effet('verre',la([0,.25,0]))}
