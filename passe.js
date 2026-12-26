// Niveaux et Carnet de bord (passe de 50 paliers, gratuit et sans date de fin)
export {DANCES} from './danses.js';

// ---------- Niveaux ----------
export const need=l=>500+20*l; // XP pour passer du niveau l au suivant
export function addXP(PF,n){PF.xp+=n;let up=0;while(PF.xp>=need(PF.lv)){PF.xp-=need(PF.lv);PF.lv++;up++;if(PF.lv>50)PF.pearls+=40}return up}
const it={1:['look',16],3:['em',9],2:['ti',1],4:['tool',10],6:['ti',2],8:['gl',8],10:['em',10],12:['look',17],13:['ti',3],15:['tool',11],17:['em',11],19:['gl',9],21:['tool',12],22:['ti',4],24:['look',18],27:['em',12],29:['ti',5],30:['gl',10],33:['tool',13],35:['ti',6],37:['look',19],39:['em',13],42:['gl',11],44:['ti',7],45:['tool',14],47:['em',14],49:['ti',8],50:['look',20]};
export const PASS=[...Array(50)].map((_,i)=>{const lv=i+1,q=it[lv];return q?{lv,k:q[0],i:q[1]}:{lv,k:'per',i:lv%5==0?150:lv<20?60:lv<35?80:100}});
export const ready=PF=>PASS.filter(a=>a.lv<=PF.lv&&!PF.cl.includes(a.lv));
