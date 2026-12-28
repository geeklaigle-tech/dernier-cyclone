// Niveaux et Carnet de bord : deux pistes de 50 niveaux qui avancent ensemble, sans date de fin.
// Piste gratuite : une récompense tous les deux niveaux. Pass d'or, payé en perles gagnées en jeu : une récompense par niveau, dont toutes les tenues or.
export {DANCES} from './danses.js';

// ---------- Niveaux ----------
export const need=l=>500+20*l; // XP pour passer du niveau l au suivant
export function addXP(PF,n){PF.xp+=n;let up=0;while(PF.xp>=need(PF.lv)){PF.xp-=need(PF.lv);PF.lv++;up++;if(PF.lv>50)PF.pearls+=40}return up}

// ---------- Récompenses ----------
export const PRIX=950;
const G={2:['look',16],4:['em',9],6:['ti',1],8:['tool',10],10:['per',150],12:['gl',8],14:['ti',2],16:['em',10],18:['tool',11],20:['look',17],22:['per',150],24:['ti',3],26:['em',11],28:['gl',9],30:['per',150],32:['tool',12],34:['ti',4],36:['per',150],38:['look',19],40:['ti',5],42:['per',150],44:['em',12],46:['ti',6],48:['per',150],50:['per',200]},
 O={1:['look',23],3:['ti',17],5:['tool',19],7:['ti',18],9:['em',15],12:['gl',16],14:['ti',20],16:['em',13],18:['ti',21],20:['tool',13],22:['gl',10],24:['ti',7],25:['look',18],27:['ti',22],30:['em',16],32:['ti',19],35:['tool',14],37:['ti',23],40:['gl',11],43:['ti',24],45:['em',14],48:['ti',8],50:['look',20]};
const perle=lv=>lv%10==0?100:lv%5==0?75:50; // niveaux du Pass d'or sans cosmétique
// t : 0 piste gratuite, 1 Pass d'or
export const GRATUIT=Object.entries(G).map(([l,[k,i]])=>({t:0,lv:+l,k,i})),OR=[...Array(50)].map((_,n)=>{const lv=n+1,[k,i]=O[lv]||['per',perle(lv)];return{t:1,lv,k,i}}),PASS=[...GRATUIT,...OR];
const OWN={look:'own',tool:'ownT',gl:'ownG',em:'ownE',ti:'ownI'},CL=['cl','cp'];
const a_=(PF,a)=>a.k!='per'&&PF[OWN[a.k]].includes(a.i);
export const pris=(PF,a)=>PF[CL[a.t]].includes(a.lv)||a_(PF,a);
export const ouverte=(PF,a)=>!a.t||!!PF.pp; // la piste de cette récompense est-elle à nous ?
// Récompenses atteintes et pas encore prises ; enAttente : celles que le Pass d'or donnerait aussitôt
export const ready=PF=>PASS.filter(a=>a.lv<=PF.lv&&ouverte(PF,a)&&!pris(PF,a));
export const enAttente=PF=>PF.pp?[]:OR.filter(a=>a.lv<=PF.lv&&!pris(PF,a));
export function prendre(PF,a){if(a.lv>PF.lv||!ouverte(PF,a)||pris(PF,a))return false;PF[CL[a.t]].push(a.lv);if(a.k=='per')PF.pearls+=a.i;else PF[OWN[a.k]].push(a.i);return true}
export function acheter(PF){if(PF.pp||PF.pearls<PRIX)return false;PF.pearls-=PRIX;PF.pp=1;return true}
// Ce que donne exactement le niveau suivant, piste payante comprise si elle est à nous
export const suivantes=PF=>PASS.filter(a=>a.lv==PF.lv+1&&ouverte(PF,a)&&!pris(PF,a));

// ---------- Ancien Carnet à une seule piste ----------
// Rien de gagné ne se perd : ce qui était atteint sans avoir été récupéré est donné d'office, puis les paliers de perles déjà payés sont cochés.
const V1={1:['look',16],3:['em',9],2:['ti',1],4:['tool',10],6:['ti',2],8:['gl',8],10:['em',10],12:['look',17],13:['ti',3],15:['tool',11],17:['em',11],19:['gl',9],21:['tool',12],22:['ti',4],24:['look',18],27:['em',12],29:['ti',5],30:['gl',10],33:['tool',13],35:['ti',6],37:['look',19],39:['em',13],42:['gl',11],44:['ti',7],45:['tool',14],47:['em',14],49:['ti',8],50:['look',20]};
export function migrer(PF){if(PF.pv>=2)return false;for(let l=1;l<=Math.min(50,PF.lv);l++){if(PF.cl.includes(l))continue;const q=V1[l];if(!q)PF.pearls+=l%5==0?150:l<20?60:l<35?80:100;else if(!PF[OWN[q[0]]].includes(q[1]))PF[OWN[q[0]]].push(q[1])}
  PF.cl=GRATUIT.filter(a=>a.lv<=PF.lv&&(a.k=='per'||a_(PF,a))).map(a=>a.lv);PF.cp=[];PF.pp=0;PF.pv=2;return true}
