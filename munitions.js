// Les cinq munitions de Dernier Cyclone, partagées entre les armes du même genre. n : nom complet, c : nom court, g : modèle posé au sol
import * as T from './three.module.min.js';
const B=(w,h,d)=>new T.BoxGeometry(w,h,d),CY=(a,b,h,n=10)=>new T.CylinderGeometry(a,b,h,n),CO=(r,h,n=10)=>new T.ConeGeometry(r,h,n),DOME=r=>new T.SphereGeometry(r,10,5,0,6.2832,0,1.5708);
const LAI=0xe2aa3c,CUI=0xb8693a,ACI=0x37474f,CRE=0xfff4de,BOI=0x9a6438;
// Une balle debout : culot, douille de laiton, collet, ogive (ronde ou pointue)
const balle=(x,z,y,r,h,o=CUI,rond)=>[[CY(r*1.14,r*1.14,h*.1),0x9c6b1c,x,y+h*.05,z],[CY(r,r,h*.86),LAI,x,y+h*.52,z],[CY(r*.8,r,h*.14),0xc98f2c,x,y+h*1.02,z],rond?[DOME(r*.82),o,x,y+h*1.08,z,0,0,0,1,1.35,1]:[CO(r*.8,h*.62),o,x,y+h*1.38,z]];
// Une petite roquette couchée le long de l'axe x
const roquette=(y,z,ry)=>{const c=Math.cos(ry),s=Math.sin(ry),p=u=>[u*c,y,z-u*s];return[[CY(.085,.085,.44,12),CRE,...p(0),0,ry,Math.PI/2],[CY(.09,.09,.07,12),0x8a4fd0,...p(.12),0,ry,Math.PI/2],[CO(.09,.2,12),0x8a4fd0,...p(.32),0,ry,-Math.PI/2],[CY(.05,.075,.08,10),ACI,...p(-.25),0,ry,Math.PI/2],[B(.14,.27,.022),0xf2952e,...p(-.17),0,ry],[B(.14,.022,.27),0xf2952e,...p(-.17),0,ry]]};
export const MUN={
  legere:{n:'Munitions légères',c:'Légères',l:'légères',t:'#ffc83d',g:[[B(.62,.2,.4),0xd9971f,0,.1,0],[B(.65,.05,.43),0xffd76a,0,.2,0],[B(.24,.1,.41),CRE,0,.1,0],...[-.2,0,.2].flatMap(x=>[-.09,.09].flatMap(z=>balle(x,z,.2,.068,.13,CUI,1)))]},
  moyenne:{n:'Munitions moyennes',c:'Moyennes',l:'moyennes',t:'#8ddc6a',g:[[B(.62,.26,.3),0x4f8a3c,0,.13,0],[B(.65,.06,.33),0x71b552,0,.25,0],[B(.09,.27,.32),0x3c6b2e,-.22,.13,0],[B(.09,.27,.32),0x3c6b2e,.22,.13,0],[B(.24,.11,.31),CRE,0,.12,0],...[-.2,0,.2].flatMap(x=>balle(x,0,.26,.072,.2))]},
  lourde:{n:'Munitions lourdes',c:'Lourdes',l:'lourdes',t:'#6fb6ff',g:[...[-.21,0,.21].flatMap(x=>balle(x,0,0,.088,.4,0x3f86d6)),[B(.64,.09,.05),0x2f5f9c,0,.2,.1],[B(.64,.09,.05),0x2f5f9c,0,.2,-.1],[B(.05,.09,.25),0x24497a,-.32,.2,0],[B(.05,.09,.25),0x24497a,.32,.2,0]]},
  cartouche:{n:'Cartouches',c:'Cartouches',l:'cartouches',t:'#ff6a4a',g:[[B(.62,.14,.4),BOI,0,.07,0],[B(.65,.04,.43),0xc48a52,0,.14,0],...[-.2,0,.2].flatMap(x=>[-.095,.095].flatMap(z=>[[CY(.084,.084,.1,12),LAI,x,.2,z],[CY(.074,.074,.22,12),0xe8402a,x,.36,z],[CY(.078,.078,.03,12),0xff8a6c,x,.46,z]]))]},
  roquette:{n:'Roquettes',c:'Roquettes',l:'roquettes',t:'#c58bff',g:[[B(.56,.07,.42),BOI,0,.035,0],[B(.07,.1,.44),0x6e4526,-.18,.06,0],[B(.07,.1,.44),0x6e4526,.18,.06,0],...roquette(.18,-.11,0),...roquette(.18,.11,0),...roquette(.35,0,.35)]}};
// Munition de chaque arme : légères pour les pistolets et mitraillettes, moyennes pour les fusils d'assaut, lourdes pour la précision, cartouches pour les tromblons, roquettes pour l'explosif
export const DE={pistol:'legere',smg:'legere',gymnote:'legere',ar:'moyenne',harpoon:'lourde',grappin:'lourde',shotgun:'cartouche',bulle:'cartouche',bomb:'roquette',brasero:'roquette'};
export const reserve=()=>Object.fromEntries(Object.keys(MUN).map(k=>[k,0]));

// ---------- Boîtes de munitions : au sol ou posées sur les meubles ----------
// Modèle : nautile équipé (modeles/objets.py). Formes simples de secours ci-dessous : coffret cerclé de laiton. b : la caisse et ses balles, c : le couvercle, dont l'origine est la charnière (arrière, y = HB)
const VER=0x2c7a78,VEC=0x3f9a94,VEF=0x1d5557,HB=.205;
export const BOITE={hb:HB,zb:-.165,
  b:[[B(.5,.03,.34),VEF,0,.015,0],[B(.48,.18,.025),VER,0,.11,.155],[B(.48,.18,.025),VER,0,.11,-.155],[B(.025,.18,.32),VER,-.235,.11,0],[B(.025,.18,.32),VER,.235,.11,0],[B(.44,.02,.29),0x3a2415,0,.1,0],
    ...[-1,1].flatMap(x=>[-1,1].map(z=>[B(.045,.21,.045),LAI,x*.232,.105,z*.152])),[B(.5,.03,.012),VEC,0,.05,.17],[B(.5,.03,.012),VEC,0,.05,-.17],
    [B(.2,.1,.012),CRE,0,.115,.17],...[-.055,0,.055].flatMap(x=>[[B(.026,.04,.012),0xe8402a,x,.1,.175],[CO(.015,.03,6),0xe8402a,x,.135,.175]]),
    ...[-1,1].flatMap(x=>[[B(.03,.09,.03),ACI,x*.262,.13,0],[B(.02,.02,.16),ACI,x*.275,.16,0]]),
    ...[-.15,-.05,.05,.15].flatMap((x,i)=>[-.075,.03].flatMap((z,j)=>balle(x,z,.09,.034,.1,[CUI,0x3f86d6,0xe8402a][(i+j)%3],(i+j)%3!=1)))],
  c:[[B(.5,.05,.34),VEC,0,.025,.165],[B(.4,.022,.25),VER,0,.058,.165],...[-1,1].map(x=>[B(.05,.062,.35),LAI,x*.165,.03,.165]),...[-.165,.165].map(x=>[B(.05,.08,.018),LAI,x,-.01,.343]),
    ...[-1,1].map(x=>[B(.022,.05,.022),ACI,x*.075,.085,.165]),[B(.19,.024,.036),0x8a4f2c,0,.115,.165]]};
// Dessus libres des meubles : [chance, puis x, y, z, angle de chaque place], relevés sur les modèles, à côté des objets déjà posés
export const PLATS={3:[.32,[0,.985,0,0]],4:[.2,[0,1.1,0,0]],17:[.12,[0,.775,0,0]],18:[.45,[-.3,.835,.24,0],[.42,.835,-.18,1.5708],[-.6,.835,.18,1.5708]],23:[.7,[-.18,1,.1,1.5708]],24:[.1,[0,.518,-.1,0]],35:[.5,[0,.775,.54,0]]};
// Deux genres différents par boîte, les roquettes plus rares
const TIRAGE=[['legere',30,.3],['moyenne',20,.28],['cartouche',6,.21],['lourde',4,.13],['roquette',2,.08]];
export function contenu(R){const L=[...TIRAGE],r=[];while(r.length<2){let q=R()*L.reduce((s,l)=>s+l[2],0),i=0;while(i<L.length-1&&(q-=L[i][2])>0)i++;const [k,n]=L.splice(i,1)[0];r.push([k,n])}return r}
