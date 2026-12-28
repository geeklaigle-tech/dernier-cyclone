// Urbanisme : plan des huit villes (ailes, étages, toits, portes), ameublement des pièces et lieux-dits de la campagne.
const R=()=>Math.random(),pick=a=>a[R()*a.length|0],rr=(a,b)=>a+R()*(b-a),hyp=Math.hypot;
export const DIRS=[[0,-1],[-1,0],[0,1],[1,0]];
// Un bâtiment : [usage, ailes…] ; une aile : [x, z, largeur, profondeur, étages, toit] en cases de 4 m depuis la place. Toit : x ou z (sens du faîte), p (terrasse)
const MODELES=[
 [['auberge',[-6,-5,4,2,2,'x'],[-6,-3,2,2,1,'z']],['atelier',[-1,-6,3,2,3,'x']],['boutique',[3,-4,2,3,1,'z']],['maison',[3,0,3,2,2,'x']],['tour',[4,3,2,2,3,'p']],['maison',[-1,3,2,2,2,'x'],[1,3,1,2,1,'p']],['maison',[-6,1,2,2,2,'z']],['depot',[-5,4,3,2,1,'x']]],
 [['depot',[-5,-4,2,4,2,'z']],['maison',[-2,-5,2,2,1,'x'],[0,-5,2,2,2,'x']],['auberge',[3,-4,3,2,2,'x'],[4,-2,2,2,1,'z']],['atelier',[3,2,2,3,2,'z']],['boutique',[-1,3,3,2,2,'x']],['tour',[-5,2,2,2,3,'p']]],
 [['boutique',[-6,-3,2,2,1,'x']],['maison',[-3,-5,2,2,2,'z']],['maison',[0,-6,2,2,1,'x']],['auberge',[3,-4,3,2,2,'x']],['maison',[4,-1,2,2,1,'z']],['atelier',[3,3,2,2,2,'x']],['depot',[0,4,2,2,1,'z']],['tour',[-3,3,2,2,3,'x']],['maison',[-6,0,2,2,1,'z']]],
 [['maison',[-4,-3,2,2,2,'x']],['boutique',[1,-4,3,2,1,'x']],['tour',[2,1,2,2,3,'p']],['atelier',[-4,2,2,3,1,'z']]]];
// Ville : modèle, quarts de tour, miroir
const CHOIX=[[0,0,0],[1,0,1],[2,0,0],[0,1,0],[3,0,0],[1,2,0],[2,1,1],[0,3,1]];
const tourne=(a,n,m)=>{let [x,z,w,d,f,t]=a;if(m)x=-x-w;for(let i=0;i<n;i++){[x,z,w,d]=[-(z+d),x,d,w];if(t!='p')t=t=='x'?'z':'x'}return{x,z,w,d,f,t}};
const key=(i,j)=>i+','+j;
export function plan(t,ti){const ox=Math.round(t.x/4),oz=Math.round(t.z/4),[mo,n,mi]=CHOIX[ti];
  return MODELES[mo].map(([k,...A])=>{const W=A.map(a=>{const q=tourne(a,n,mi);q.x+=ox;q.z+=oz;if(!t.gable)q.t='p';return q}),F=Math.max(...W.map(q=>q.f)),et=[];
    for(let f=0;f<F;f++){const s=new Map();for(const q of W)if(q.f>f)for(let i=0;i<q.w;i++)for(let j=0;j<q.d;j++)s.set(key(q.x+i,q.z+j),[q.x+i,q.z+j]);et.push(s)}
    // Escaliers : ils tournent d'étage en étage dans un carré de 2 x 2 de l'aile la plus haute
    const h=W.reduce((a,b)=>b.f>a.f?b:a),esc=[];for(let f=0;f<h.f-1;f++)esc.push(f%2?{x:h.x+1,z:h.z,d:2}:{x:h.x,z:h.z+1,d:0});
    // Portes : la façade tournée vers la place, puis une seconde à l'arrière des grandes maisons
    const po=[],E=[];for(const [i,j] of et[0].values())DIRS.forEach(([a,b],s)=>{if(!et[0].has(key(i+a,j+b))&&!(esc[0]&&esc[0].x==i&&esc[0].z==j))E.push({i,j,s,q:hyp((i-ox+.5+a*.5)*4,(j-oz+.5+b*.5)*4)})});
    E.sort((a,b)=>a.q-b.q);po.push(E[0]);if(et[0].size>4){const o=E.filter(e=>e.s!=E[0].s).pop();if(o)po.push(o)}
    return{k,W,F,et,esc,po,ox,oz,t,ti}})}
let PL=null;export const villes=T=>PL||(PL=T.map(plan));
// Sol dallé : la place et les abords des façades ; le reste de la ville garde ses jardins
export function dalle(T,x,z,w){const L=villes(T);for(let k=0;k<T.length;k++){const t=T[k],d=hyp(x-t.x,z-t.z);if(d>t.r+3)continue;if(d<11+w)return true;for(const b of L[k])for(const q of b.W)if(x>q.x*4-1.8-w*.3&&x<(q.x+q.w)*4+1.8+w*.3&&z>q.z*4-1.8-w*.3&&z<(q.z+q.d)*4+1.8+w*.3)return true}return false}

// ---------- Construction ----------
// E : {place, addProp, deco, chest, lum, KD, BOX, L (niveau du sol)}. Renvoie les portes, pour guider les adversaires
export function batir(b,E){const {t,ti,et,F,esc}=b,h='h'+ti,L=t.y/3,mw=()=>R()<.42?h+'b':h,dehors=[];
  const mur=(i,j,s,f,m)=>s==0?E.place('wall',i,j,L+f,0,m,null,1):s==2?E.place('wall',i,j+1,L+f,0,m,null,0):s==1?E.place('wall',i,j,L+f,1,m,null,1):E.place('wall',i+1,j,L+f,1,m,null,0);
  for(let f=0;f<F;f++){const S=et[f],tr=esc[f-1];
    for(const [i,j] of S.values()){DIRS.forEach(([a,c],s)=>{if(S.has(key(i+a,j+c)))return;const p=f==0&&b.po.find(q=>q.i==i&&q.j==j&&q.s==s);if(p){if(E.portes)mur(i,j,s,f,h+'p');{const X=(i+.5+a*.5)*4,Z=(j+.5+c*.5)*4,u=c,v=-a;const ex=-a*.95+u*.3,ez=-c*.95+v*.3;E.deco('battant',X+u*.84-a*.08,b.t.y+.09,Z+v*.84-c*.08,Math.atan2(-ez,ex))}}else mur(i,j,s,f,mw())});
      if(!(tr&&tr.x==i&&tr.z==j))E.place('floor',i,j,L+f,0,h)}
    if(esc[f])E.place('ramp',esc[f].x,esc[f].z,L+f,esc[f].d,'wood')}
  // Toitures : deux pans quand l'aile fait deux cases de large, terrasse sinon
  for(const q of b.W){const f=q.f,lib=(i,j)=>!et[f]?.has(key(i,j));for(let i=0;i<q.w;i++)for(let j=0;j<q.d;j++){const x=q.x+i,z=q.z+j;if(!lib(x,z))continue;
      if(q.t=='x'&&q.d==2)E.place('ramp',x,z,L+f,j?0:2,i==0||i==q.w-1?h+'b':h);else if(q.t=='z'&&q.w==2)E.place('ramp',x,z,L+f,i?1:3,j==0||j==q.d-1?h+'b':h);else if(q.t=='x'&&q.w==2)E.place('ramp',x,z,L+f,i?1:3,h+'b');else E.place('floor',x,z,L+f,0,h)}
    if(q.t!='p'&&ti!=0&&E.fumee){E.fumee(q.t=='x'?(q.x+.5)*4+.55:(q.x+1)*4,t.y+f*3+3.7,q.t=='x'?(q.z+1)*4:(q.z+.5)*4)}}
  for(const p of b.po){const [a,c]=DIRS[p.s],x=(p.i+.5+a*.5)*4,z=(p.j+.5+c*.5)*4;dehors.push({out:[x+a*1.5,z+c*1.5],in:[x-a*1.5,z-c*1.5]})}
  b.portes=dehors;meubler(b,E)}

// ---------- Ameublement ----------
// Hauts meubles contre les murs, de part et d'autre des fenêtres ; tables et pièces maîtresses au centre
const HAUT={20:1,21:1,22:1};
const PIECES={maison:[[22,18,21,24,20,'cadre','tapis','lampe'],[17,20,'cadre','tapis','lampe',24]],auberge:[[23,18,18,22,21,4,'cadre','cadre','tapis','lampe','lampe'],[17,17,20,'cadre','tapis','lampe',17,20]],boutique:[[23,21,21,3,4,'cadre','lampe',21,3],[17,20,18,'lampe','tapis']],atelier:[['S',16,21,3,4,'lampe','cadre',21],[18,20,17,'lampe','tapis',21],[17,24,21,'lampe','cadre']],depot:[[3,3,4,4,21,3,4,'lampe',46,3],[3,4,21,'lampe',3]],tour:[[21,24,'cadre','lampe','tapis'],[17,20,'lampe','cadre'],[28,21,24,'lampe','tapis']]};
const EXTRA=[[24,18,21,'tapis','cadre','cadre','lampe',20],[17,21,24,'cadre','tapis','lampe'],[21,24,18,'lampe','cadre',4]];
function meubler(b,E){const {t,et,esc,ti}=b,wide=et[0].size;
  for(let f=0;f<b.F;f++){const S=et[f],y=t.y+f*3+.08,bo=[],cases=[...S.values()],oc=(x,z,hx,hz,m=.12)=>bo.some(q=>Math.abs(q[0]-x)<q[2]+hx+m&&Math.abs(q[1]-z)<q[3]+hz+m);
    if(esc[f])bo.push([esc[f].x*4+2,esc[f].z*4+2,2,2]);if(esc[f-1]){const e=esc[f-1];bo.push([e.x*4+2,e.z*4+2,2,2]);const [a,c]=DIRS[e.d];bo.push([e.x*4+2+a*2.8,e.z*4+2+c*2.8,a?.8:1.6,c?.8:1.6])}
    if(esc[f]){const e=esc[f],[a,c]=DIRS[e.d];for(const s of [-1,1])bo.push([e.x*4+2-a*1.3+c*s*2.6,e.z*4+2-c*1.3+a*s*2.6,.6,.6])}
    if(f==0)for(const p of b.po){const [a,c]=DIRS[p.s];bo.push([(p.i+.5)*4+a*1.1,(p.j+.5)*4+c*1.1,a?1:1.05,c?1:1.05])}
    const murs=[];for(const [i,j] of cases)DIRS.forEach(([a,c],s)=>{if(!S.has(key(i+a,j+c)))murs.push({i,j,a,c})});
    const contre=k=>{const B=E.BOX[k]||[E.KD[k].r,E.KD[k].r];for(let g=0;g<14;g++){const m=pick(murs),lim=1.84-B[0],u=HAUT[k]?(R()<.5?-1:1)*Math.min(lim,k==22?.8:1.17):rr(-lim,lim),d=1.76-B[1]-(k==22?-.12:0),x=(m.i+.5)*4+m.a*d+m.c*u,z=(m.j+.5)*4+m.c*d+m.a*u,hx=m.a?B[1]:B[0],hz=m.a?B[0]:B[1];if(oc(x,z,hx,hz))continue;bo.push([x,z,hx,hz]);const o=E.addProp(k,x,z,1,Math.atan2(m.a,m.c),y);if(k==22&&o)E.lum(x-m.a*.35,y+.5,z-m.c*.35,1);if(k==23)bo.push([x-m.a*.9,z-m.c*.9,m.a?.4:B[0],m.a?B[0]:.4]);return[x,z,m]}},
     centre=k=>{const B=E.BOX[k]||[E.KD[k].r,E.KD[k].r];for(let g=0;g<14;g++){const [i,j]=pick(cases),r=R()<.5,x=(i+.5)*4+rr(-.5,.5),z=(j+.5)*4+rr(-.5,.5),hx=r?B[1]:B[0],hz=r?B[0]:B[1];if(oc(x,z,hx+(k==18?.55:.25),hz+(k==18?.55:.25)))continue;const a=r?Math.PI/2:0;E.addProp(k,x,z,1,a,y);if(k==18){bo.push([x,z,hx+.5,hz+.5]);for(const [u,v,q] of [[-.4,-.72,Math.PI],[.4,-.72,Math.PI],[-.4,.72,0],[.4,.72,0]])if(R()<.72)E.addProp(19,x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a),1,a+q+rr(-.25,.25),y)}else bo.push([x,z,hx,hz]);return}};
    const li=(PIECES[b.k][Math.min(f,PIECES[b.k].length-1)]);
    // Un coquillage par étage, dos au mur
    if(f==0||R()<.7)for(let g=0;g<20;g++){const m=pick(murs),u=g<14?pick([-1.05,1.05]):rr(-1,1),d=.94,x=(m.i+.5)*4+m.a*d+m.c*u,z=(m.j+.5)*4+m.c*d+m.a*u;if(oc(x,z,.75,.75))continue;bo.push([x,z,.75,.75],[x-m.a*1.25,z-m.c*1.25,.5,.5]);E.chest(x,y,z,Math.atan2(m.a,m.c));break}
    let lam=0;for(const k0 of [...li,...(wide>5?EXTRA[f?1:0]:[]),...(wide>8&&!f?EXTRA[2]:[])]){if(k0=='cadre'){const m=pick(murs);const u=(R()<.5?-1:1)*1.2;const x=(m.i+.5)*4+m.a*1.75+m.c*u,z=(m.j+.5)*4+m.c*1.75+m.a*u;if(!oc(x,z,.4,.4,0))E.deco('cadre'+(R()*3|0),x,y+1.75,z,Math.atan2(m.a,m.c))}
      else if(k0=='tapis'){const [i,j]=pick(cases);if(!(esc[f-1]&&esc[f-1].x==i&&esc[f-1].z==j)&&!(esc[f]&&esc[f].x==i&&esc[f].z==j))E.deco('tapis',i*4+2,y+.004,j*4+2,R()<.5?0:Math.PI/2)}
      else if(k0=='lampe'){const [i,j]=cases[(lam++*3+1)%cases.length];if(!(esc[f]&&esc[f].x==i&&esc[f].z==j)){const top=!et[f+1]?.has(key(i,j))&&b.W.some(q=>q.t!='p'&&q.f==f+1),x=i*4+2,z=j*4+2;E.deco('suspension',x,y+(top?3.55:2.9),z,0);E.lum(x,y+(top?2.75:2.15),z,0)}}
      else{const k=k0=='S'?25+ti:k0;(k==18||k0=='S'||k==28)?centre(k):contre(k)}}
    // Une boîte de munitions au pied d'un mur, dans un étage sur trois
    if(R()<.34)for(let g=0;g<16;g++){const m=pick(murs),u=rr(-1.4,1.4),d=1.45,x=(m.i+.5)*4+m.a*d+m.c*u,z=(m.j+.5)*4+m.c*d+m.a*u;if(oc(x,z,.38,.38)||oc(x-m.a*.95,z-m.c*.95,.45,.45,0))continue;E.boite(x,y,z,Math.atan2(-m.a,-m.c)+rr(-.06,.06));break}}}

// ---------- Extérieurs de la ville : jardins, clôtures, bancs, puits ----------
export function dehors(t,ti,E){const cx=Math.round(t.x/4)*4,cz=Math.round(t.z/4)*4,B=villes([])[ti],libre=(x,z,m)=>!B.some(b=>b.W.some(q=>x>q.x*4-m&&x<(q.x+q.w)*4+m&&z>q.z*4-m&&z<(q.z+q.d)*4+m)||b.po.some(p=>hyp((p.i+.5+DIRS[p.s][0]*.8)*4-x,(p.j+.5+DIRS[p.s][1]*.8)*4-z)<1.6));
  const pose=(k,x,z,r,m=1.2)=>libre(x,z,m)&&Math.abs(E.H(x,z)-t.y)<.5&&E.vide(x,z,E.KD[k].r)&&E.addProp(k,x,z,1,r,t.y);
  for(const a of [.6,2.3,3.9,5.4])pose(33,cx+Math.cos(a)*6.4,cz+Math.sin(a)*6.4,Math.atan2(Math.cos(a),Math.sin(a)));
  for(let g=0;g<30;g++){const a=R()*6.28,q=rr(8.5,12);if(pose(34,cx+Math.cos(a)*q,cz+Math.sin(a)*q,R()*6,1.7))break}for(let g=0;g<20;g++){const a=R()*6.28,q=rr(9,16);if(pose(35,cx+Math.cos(a)*q,cz+Math.sin(a)*q,R()*6,2))break}
  // Jardins clos devant quelques maisons : une rangée de barrières et des massifs
  for(const b of B)for(const q of b.W)for(let s=0;s<4;s++){if(R()<.45)continue;const [a,c]=DIRS[s],n=(a?q.d:q.w)*2;for(let i=0;i<n;i++){const u=i*2+1,x=a?(a>0?(q.x+q.w)*4+2.6:q.x*4-2.6):q.x*4+u,z=c?(c>0?(q.z+q.d)*4+2.6:q.z*4-2.6):q.z*4+u;if(hyp(x-cx,z-cz)>9&&libre(x,z,.9)&&i%5!=2)pose(36,x,z,a?Math.PI/2:0,.9);{const u=x-a*1.2,v=z-c*1.2;if(i%2==0&&libre(u,v,.45))E.plante(u,v)}}}
  // Panneaux aux entrées
  for(let i=0;i<3;i++){const a=i*2.1+ti,q=t.r-1;pose(37,cx+Math.cos(a)*q,cz+Math.sin(a)*q,R()*6)}}

// ---------- Lieux-dits ----------
const cercle=(n,q,f)=>{for(let i=0;i<n;i++){const a=i/n*6.2832;f(Math.cos(a)*q,Math.sin(a)*q,a,i)}};
export const LIEUX=[
 {n:'Bivouac',r:7,m:4,f:(p,E)=>{p(40,0,0,0);E.lum(E.x,E.y+.7,E.z,2);p(39,-3.4,1.2,.9);if(R()<.6)p(39,2.2,3.6,-2.2);p(41,2.2,-1.9,.8);p(3,3.7,.4,.3);p(4,3.9,1.6,0);E.coq(-1.8,-3)}},
 {n:'Cercle de pierres',r:9,m:2,f:(p,E)=>{cercle(7,6.2,(x,z,a,i)=>i!=3&&p(45,x,z,-a-Math.PI/2+Math.PI));p(43,0,-1.8,0);E.coq(0,1.2)}},
 {n:'Ruines',r:9,m:3,f:(p,E)=>{p(44,-3.6,-2.4,0);p(44,3.4,-2.9,.12);p(44,-5,1.6,1.6);p(43,2.2,2.6,1);p(43,4.6,1.6,2);p(43,-1.4,3.4,0);p(45,0,-5.6,0);E.coq(0,0)}},
 {n:'Champignonnière',r:8,m:2,f:(p,E)=>{for(const [x,z] of [[0,-3],[3.2,-.6],[-3,.4],[1.4,3.1],[-1.6,4.4]])p(42,x,z,R()*6,rr(.7,1.35));p(41,-4.4,-3,.6);E.coq(.2,.2)}},
 {n:'Pêcherie',r:7,m:3,bord:1,f:(p,E)=>{p(46,-2,0,.4);p(46,-.4,1.6,1.8);p(11,3,-.4,.7);p(9,0,-3,.1);p(4,-3.4,1.4,0);p(3,-3.6,-1.4,.4);E.coq(1.2,2.4)}},
 {n:'Relais',r:6,m:3,route:1,f:(p,E)=>{p(37,0,0,R()*6);p(33,2.4,.6,-1.4);p(35,-2.8,1.4,.7);p(34,.4,-3.2,.3)}}];
