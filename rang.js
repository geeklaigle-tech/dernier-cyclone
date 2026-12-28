// Rang et rival : ce qui se poursuit d'une partie à l'autre. Règles pures d'abord, affichage ensuite.
export const RANGS=[['Mousse',0],['Matelot',90],['Gabier',270],['Timonier',540],['Bosco',930],['Second',1470],['Capitaine',2190],['Commodore',3120],['Légende du large',4300]].map(([n,p])=>({n,p}));
const DER=RANGS.length-1,R1=9; // premier titre de rang dans TITLES
// i = rang, g = galon (0 à 2), f = avancée dans le galon, reste = points avant le suivant
export function rang(pts){let i=DER;while(pts<RANGS[i].p)i--;if(i==DER)return{i,g:2,f:1,reste:0,pas:DER*3};const a=RANGS[i].p,t=(RANGS[i+1].p-a)/3,g=Math.min(2,Math.floor((pts-a)/t+1e-9));return{i,g,f:(pts-a)/t-g,reste:Math.ceil(a+(g+1)*t-pts-1e-9),pas:i*3+g}}
// Une mauvaise partie coûte peu, jamais aux deux premiers rangs, et un rang atteint reste acquis
export function points(pts,{win,place,nb,kills,diff,rival}){const f=place/nb,p=win?60:f<=.1?40:f<=.34?24:f<=.5?12:f<=.75?0:-8,g=Math.round((Math.max(p,0)+Math.min(kills,10)*5+(rival?15:0))*[.7,1,1.3][diff]),n=g+Math.min(p,0),{i}=rang(pts);return Math.max(i<2?Math.max(n,5):n,RANGS[i].p-pts)}

// Une récompense exclusive à chaque nouvelle couleur d'emblème : [rang, sorte, numéro]. L'étain est la couleur de départ
export const COULEURS=['étain','bronze','nacre','or','corail'],LOTS=[[2,'tool',18],[4,'gl',15],[6,'look',21],[8,'look',22]];
const OWN={tool:'ownT',gl:'ownG',look:'own'};
// Récompenses méritées par le plus haut rang atteint et pas encore prises : elles attendent au Comptoir, rayon Classée, gratuitement
export const dus=PF=>{const i=(PF.rgm|0)/3|0;return LOTS.filter(([r,k,n])=>r<=i&&!PF[OWN[k]].includes(n))};
export function recuperer(PF,k,n){const ok=dus(PF).some(l=>l[1]==k&&l[2]==n);if(ok)PF[OWN[k]].push(n);return ok}
const SUR='Brise-Lames,Sans-Merci,Tranche-Vague,Casse-Coque,Pied-Marin,Mange-Tempête,Œil-de-Verre,Cœur-de-Plomb,Main-de-Fer,Gueule-de-Sel,Dent-de-Requin,Souffle-Court'.split(',');
export const prime=r=>40+40*r.v+20*Math.min(r.s+r.w,5);
const naitre=(PF,o,hasard,motif)=>({n:o.n+' '+SUR[hasard()*SUR.length|0],l:o.l,t:o.t,g:o.g,v:Math.min(5,1+Math.floor((PF.rvn|0)/3)),w:0,s:0,m:motif});
// Après une partie : rang, récompenses, records et rival suivant. Rien de ce qui est possédé n'est jamais retiré.
export function apres(PF,o,hasard=Math.random){const av=rang(PF.rg|=0),d=points(PF.rg,o);PF.rg+=d;const ap=rang(PF.rg),r={d,av,ap,perles:0,titre:-1},r0=(PF.rgm|0)/3|0;
  for(let k=(PF.rgm|0)+1;k<=ap.pas;k++){r.perles+=k%3?20:100;if(k%3==0){const t=R1+k/3-1;if(!PF.ownI.includes(t)){PF.ownI.push(t);r.titre=t}}}PF.rgm=Math.max(PF.rgm|0,ap.pas);PF.pearls+=r.perles;r.lots=dus(PF).filter(l=>l[0]>r0);
  const q=PF.rec||{},n={k:o.kills,d:o.degats|0,s:o.temps|0};r.rec={};for(const k in n)r.rec[k]=q[k]!=null&&n[k]>q[k];PF.rec={k:Math.max(q.k|0,n.k),d:Math.max(q.d|0,n.d),s:Math.max(q.s|0,n.s)};
  if(o.net)return r;const x=PF.rv;
  if(x&&o.rival){PF.rvn=(PF.rvn|0)+1;PF.rv=naitre(PF,o.tueur||o.autre,hasard,'réclame vengeance');r.rv='neuf'}
  else if(x){if(o.parRival){x.w++;x.v=Math.min(5,x.v+1);x.m='vous a éliminé'}else{x.s++;x.m='court toujours'}r.rv='suite'}
  else{PF.rv=naitre(PF,o.tueur||o.autre,hasard,o.tueur?'vous a éliminé':'convoite votre place');r.rv='neuf'}return r}

// ---------- Affichage ----------
const MET=[['#c3d0d4','#61717a'],['#eba264','#8f4b21'],['#84e6d6','#1f7f77'],['#ffd968','#b9790f'],['#ff8a5c','#b52b1a']];
export function embleme(i,g){const [a,b]=MET[i==DER?4:i>>1],r=(n,f)=>[...Array(n)].map((_,k)=>f(k,k/n*Math.PI*2)).join(''),haut=i%2||i==DER;
  const vis=r(8,(k,t)=>`<circle cx="${(32+18.2*Math.sin(t)).toFixed(1)}" cy="${(36+18.2*Math.cos(t)).toFixed(1)}" r="1.7" fill="${b}"/>`),che=i==DER?'<path transform="translate(0 2)" d="M32 22l3.700 7.800 8.500 1-6.300 5.800 1.700 8.400-7.600-4.200-7.600 4.200 1.700-8.400-6.300-5.800 8.500-1z" fill="#ffc83d"/>':[...Array(g+1)].map((_,k)=>`<path d="M24.500 ${(38.500+g*3-k*6).toFixed(1)}l7.500-5 7.500 5" fill="none" stroke="#ffc83d" stroke-width="3.600" stroke-linejoin="round" stroke-linecap="round"/>`).join('');
  return `<svg viewBox="2 0 60 60" aria-hidden="true"><g stroke="#2b1020" stroke-width="2.600" stroke-linejoin="round">${i>3?`<path d="M15 21C7 20 4 24 3.500 30c3-.5 4 .5 4 2C4 33 3.500 37 5 42c2.500-1.500 4-1 4.500.5C7.500 45 8 49 12 53l6-6zM49 21c8-1 11 3 11.500 9-3-.5-4 .5-4 2 3.500 1 4 5 2.500 10-2.500-1.500-4-1-4.500.5 2 2.500 1.500 6.500-2.500 10.500l-6-6z" fill="${b}"/>`:''}${haut?`<path d="M18 22L14.500 6l9.500 6L32 1.500 40 12l9.500-6L46 22z" fill="${a}"/>`:''}<circle cx="32" cy="36" r="22" fill="${a}"/><circle cx="32" cy="36" r="14.500" fill="#3d1629"/></g>${vis}${che}</svg>`}
const el=(n,c,x)=>{const e=document.createElement(n);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
export const nomRang=r=>RANGS[r.i].n+(r.i==DER?'':' '+['I','II','III'][r.g]);
const cellule=(tag,c,img,t,s,f)=>{const e=el(tag,c),d=el('div');if(typeof img=='string')e.innerHTML=`<i class="im">${img}</i>`;else{const i=el('i','im');if(img)i.append(img);e.append(i)}d.append(el('strong','',t),el('span','',s));if(f!=null){const b=el('u'),q=el('b');q.style.width=f*100+'%';b.append(q);d.append(b)}e.append(d);return e};
const image=(o,k,i)=>{const c=el('canvas');c.width=c.height=160;o.vignette(k,i,c);return c};
// À droite du rang : la récompense qui attend au Comptoir, sinon celle de la prochaine couleur
function aGagner(PF,o){const n=dus(PF)[0]?.slice(1),p=LOTS.find(([r])=>r>(PF.rgm|0)/3);if(!n&&!p)return null;const [k,i]=n||p.slice(1),b=el('button','lot'+(n?' neuf':'')),d=el('i','im');d.append(image(o,k,i));b.append(d);b.insertAdjacentHTML('beforeend',n?'<em>À prendre</em>':`<svg class="ic"><use href="#i-cadenas"/></svg>`);b.title=n?o.nom(k,i)+', à récupérer au Comptoir':`${o.nom(k,i)}, au rang ${RANGS[p[0]].n}`;b.setAttribute('aria-label',b.title);b.onclick=()=>o.voir(k,i);return b}
const portrait=(o,l)=>{const c=el('canvas');c.width=c.height=160;o.portrait(l,c);return c};
export function carte(PF,o){const r=rang(PF.rg|0),v=PF.rv,c=cellule('div','rg',embleme(r.i,r.g),nomRang(r),r.i==DER?`${PF.rg} points`:`${r.reste} point${r.reste>1?'s':''} avant ${r.g<2?RANGS[r.i].n+' '+['II','III'][r.g]:RANGS[r.i+1].n}`,r.f),q=aGagner(PF,o),im=c.querySelector('.im'),b=el('button','im voirR');b.innerHTML=im.innerHTML+'<svg class="ic"><use href="#i-chevron"/></svg>';b.title='Voir tous les rangs';b.setAttribute('aria-label',nomRang(r)+', voir tous les rangs');b.setAttribute('aria-haspopup','dialog');b.onclick=o.rangs;im.replaceWith(b);c.lastElementChild.onclick=o.rangs;if(q)c.append(q);return[c,v?cellule('div','rv',portrait(o,v.l),v.n,`Votre rival, prime de ${prime(v)} perles`):cellule('div','rv vide','<svg class="ic"><use href="#i-casque"/></svg>','Pas encore de rival','Il viendra après une partie')]}
// Tableau des rangs : une colonne par rang, les galons empilés du plus haut au plus bas, la récompense au pied
const ROM=['I','II','III'];
export function tous(PF,o){const pts=PF.rg|0,r=rang(pts),max=(PF.rgm|0)/3|0,du=dus(PF);return RANGS.map((R,i)=>{const e=el('div','cr'+(i==r.i?' ici':'')),h=el('div','nom'),gs=el('div','gs'),[a,b]=MET[i==DER?4:i>>1];e.style.setProperty('--m',a);e.style.setProperty('--n',b);h.append(el('strong','',R.n),el('small','',i?R.p+' points':'Départ'));e.append(h,gs);
  for(const g of i==DER?[2]:[2,1,0]){const la=i==r.i&&g==r.g,ok=i*3+g<r.pas,c=el('div',`g g${g}`+(la?' la':'')),im=el('i','im');im.innerHTML=embleme(i,g);c.append(im,el('b','',la?'Vous':i==DER?'':ROM[g]));if(ok)c.lastChild.insertAdjacentHTML('beforeend','<svg class="ic"><use href="#i-coche"/></svg>');c.setAttribute('role','img');c.setAttribute('aria-label',nomRang({i,g})+(la?', votre rang':ok?', atteint':''));if(la)c.setAttribute('aria-current','true');gs.append(c)}
  const l=LOTS.find(q=>q[0]==i);if(l){const [,k,x]=l,n=du.some(q=>q[0]==i),q=el('button','gain'+(n?' neuf':'')),t=n?'À prendre':i<=max?'Gagné':{tool:'Outil',gl:'Planeur',look:'Tenue'}[k];q.append(image(o,k,x),el('small','',t));q.title=o.nom(k,x);q.setAttribute('aria-label',`${o.nom(k,x)}, ${t.toLowerCase()}`);q.onclick=()=>o.voir(k,x);e.append(q)}else e.append(el('div','gain'));return e})}
export function situation(PF){const r=rang(PF.rg|0);return{nom:nomRang(r),f:r.f,t:r.i==DER?`${PF.rg} points, le plus haut rang`:`${PF.rg|0} points, encore ${r.reste} avant ${r.g<2?RANGS[r.i].n+' '+ROM[r.g+1]:RANGS[r.i+1].n}`}}
// Écran de fin : trois raisons de repartir, avec les barres qui avancent sous les yeux
export function suite(PF,r,o){const L=[],{av,ap,d}=r,monte=ap.pas>av.pas,c=cellule('div','rg',embleme(ap.i,ap.g),nomRang(ap),(d>=0?'+':'−')+Math.abs(d)+` point${Math.abs(d)>1?'s':''}`+(r.perles?`, +${r.perles} perles`:ap.i==DER?'':`, encore ${ap.reste}`),monte||ap.pas<av.pas?0:av.f);if(monte){c.classList.add('neuf');c.append(el('em','',ap.i>av.i?'Nouveau rang':'Nouveau galon'))}L.push(c);setTimeout(()=>{c.querySelector('u b').style.width=ap.f*100+'%'},650);
  // Nouvelle couleur : la récompense prend la place du Carnet, se récupère puis s'équipe d'un geste
  if(r.lots?.length){const [i,k,x]=r.lots[r.lots.length-1],e=cellule('button','lot neuf',image(o,k,x),o.nom(k,x),'Toucher pour récupérer'),s=e.querySelector('span');e.append(el('em','',`${{tool:'Outil',gl:'Planeur',look:'Tenue'}[k]} ${i==6?'d’or':'de '+COULEURS[i>>1]} gagné${k=='look'?'e':''}`));e.onclick=()=>{if(o.recuperer(k,x)){s.textContent='Toucher pour équiper';return}o.equiper(k,x);s.textContent=k=='look'?'Équipée':'Équipé';e.classList.remove('neuf')};L.push(e)}else{
  const n=cellule('button','cn',`<b>${PF.lv}</b>`,o.dus?o.dus>1?`${o.dus} récompenses`:'Une récompense':`Niveau ${PF.lv+1}`,o.dus?'À prendre dans le Carnet':`Encore ${o.besoin-PF.xp} XP`+(o.lot?` : ${o.lot}`:''),PF.xp/o.besoin);n.onclick=o.carnet;if(o.dus)n.classList.add('neuf');L.push(n)}
  const v=PF.rv;if(v){const e=cellule('div','rv',portrait(o,v.l),v.n,`${v.m[0].toUpperCase()+v.m.slice(1)}. Prime : ${prime(v)} perles`);if(r.rv=='neuf'){e.classList.add('neuf');e.append(el('em','','Nouveau rival'))}L.push(e)}return L}
