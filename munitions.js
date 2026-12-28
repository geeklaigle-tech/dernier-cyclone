// Les cinq munitions de Dernier Cyclone, partagées entre les armes du même genre. n : nom complet, c : nom court, g : modèle posé au sol
import * as T from './three.module.min.js';
const B=(w,h,d)=>new T.BoxGeometry(w,h,d),CY=(a,b,h,n=10)=>new T.CylinderGeometry(a,b,h,n),CO=(r,h,n=10)=>new T.ConeGeometry(r,h,n),DOME=r=>new T.SphereGeometry(r,10,5,0,6.2832,0,1.5708);
const LAI=0xe2aa3c,CUI=0xb8693a,ACI=0x37474f,CRE=0xfff4de,BOI=0x9a6438;
// Une balle debout : culot, douille de laiton, collet, ogive (ronde ou pointue)
const balle=(x,z,y,r,h,o=CUI,rond)=>[[CY(r*1.14,r*1.14,h*.1),0x9c6b1c,x,y+h*.05,z],[CY(r,r,h*.86),LAI,x,y+h*.52,z],[CY(r*.8,r,h*.14),0xc98f2c,x,y+h*1.02,z],rond?[DOME(r*.82),o,x,y+h*1.08,z,0,0,0,1,1.35,1]:[CO(r*.8,h*.62),o,x,y+h*1.38,z]];
// Une petite roquette couchée le long de l'axe x
const roquette=(y,z,ry)=>{const c=Math.cos(ry),s=Math.sin(ry),p=u=>[u*c,y,z-u*s];return[[CY(.085,.085,.44,12),CRE,...p(0),0,ry,Math.PI/2],[CY(.09,.09,.07,12),0x8a4fd0,...p(.12),0,ry,Math.PI/2],[CO(.09,.2,12),0x8a4fd0,...p(.32),0,ry,-Math.PI/2],[CY(.05,.075,.08,10),ACI,...p(-.25),0,ry,Math.PI/2],[B(.14,.27,.022),0xf2952e,...p(-.17),0,ry],[B(.14,.022,.27),0xf2952e,...p(-.17),0,ry]]};
export const MUN={
  legere:{n:'Munitions légères',c:'Légères',t:'#ffc83d',g:[[B(.62,.2,.4),0xd9971f,0,.1,0],[B(.65,.05,.43),0xffd76a,0,.2,0],[B(.24,.1,.41),CRE,0,.1,0],...[-.2,0,.2].flatMap(x=>[-.09,.09].flatMap(z=>balle(x,z,.2,.068,.13,CUI,1)))]},
  moyenne:{n:'Munitions moyennes',c:'Moyennes',t:'#8ddc6a',g:[[B(.62,.26,.3),0x4f8a3c,0,.13,0],[B(.65,.06,.33),0x71b552,0,.25,0],[B(.09,.27,.32),0x3c6b2e,-.22,.13,0],[B(.09,.27,.32),0x3c6b2e,.22,.13,0],[B(.24,.11,.31),CRE,0,.12,0],...[-.2,0,.2].flatMap(x=>balle(x,0,.26,.072,.2))]},
  lourde:{n:'Munitions lourdes',c:'Lourdes',t:'#6fb6ff',g:[...[-.21,0,.21].flatMap(x=>balle(x,0,0,.088,.4,0x3f86d6)),[B(.64,.09,.05),0x2f5f9c,0,.2,.1],[B(.64,.09,.05),0x2f5f9c,0,.2,-.1],[B(.05,.09,.25),0x24497a,-.32,.2,0],[B(.05,.09,.25),0x24497a,.32,.2,0]]},
  cartouche:{n:'Cartouches',c:'Cartouches',t:'#ff6a4a',g:[[B(.62,.14,.4),BOI,0,.07,0],[B(.65,.04,.43),0xc48a52,0,.14,0],...[-.2,0,.2].flatMap(x=>[-.095,.095].flatMap(z=>[[CY(.084,.084,.1,12),LAI,x,.2,z],[CY(.074,.074,.22,12),0xe8402a,x,.36,z],[CY(.078,.078,.03,12),0xff8a6c,x,.46,z]]))]},
  roquette:{n:'Roquettes',c:'Roquettes',t:'#c58bff',g:[[B(.56,.07,.42),BOI,0,.035,0],[B(.07,.1,.44),0x6e4526,-.18,.06,0],[B(.07,.1,.44),0x6e4526,.18,.06,0],...roquette(.18,-.11,0),...roquette(.18,.11,0),...roquette(.35,0,.35)]}};
// Munition de chaque arme : légères pour les pistolets et mitraillettes, moyennes pour les fusils d'assaut, lourdes pour la précision, cartouches pour les tromblons, roquettes pour l'explosif
export const DE={pistol:'legere',smg:'legere',gymnote:'legere',ar:'moyenne',harpoon:'lourde',grappin:'lourde',shotgun:'cartouche',bulle:'cartouche',bomb:'roquette',brasero:'roquette'};
export const reserve=()=>Object.fromEntries(Object.keys(MUN).map(k=>[k,0]));
