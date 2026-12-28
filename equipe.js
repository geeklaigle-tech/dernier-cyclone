// Partie à plusieurs : chacun calcule son propre joueur, l'hôte (premier du groupe encore présent) calcule les adversaires, la tempête et les ravitaillements.
// Deux sortes de données dans un même envoi : l'état (toujours le dernier, positions, vie) et des événements numérotés, répétés jusqu'à ce que chacun les ait reçus.
const A64='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_',D64=Object.fromEntries([...A64].map((c,i)=>[c,i])),P2=Math.PI*2;
const en=(v,n)=>{v=Math.max(0,Math.min(64**n-1,Math.round(v)||0));let s='';while(n--){s=A64[v%64]+s;v=Math.floor(v/64)}return s},de=(s,i,n)=>{let v=0;while(n--)v=v*64+D64[s[i++]];return v};
const tour=a=>((a%P2)+P2)%P2/P2*4095,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),r2=v=>Math.round(v*100)/100,cl=(v,a,b)=>v<a?a:v>b?b:v,num=(v,a,b)=>typeof v=='number'&&v>=a&&v<=b?v:null;
const LA=25,LV=19,PAS=.066,MAXO=3800;
export function init(E){const {G,S,W}=E,IDS=Object.keys(W);
  const N={on:false,hote:true,moi:0,muet:0,fant:0,recu:0,M:null,mem:[],out:[],seq:0,err:''};let salle=()=>null,acc=0,n=0,DM=new Map(),DQ=new Map(),t0=0,coupeT=0,ouvrier=null;
  const now=()=>performance.now(),a_=i=>G.all[i],mien=a=>!a.dist;
  // ---------- Événements à envoyer ----------
  N.ev=(...a)=>{if(N.on&&!N.muet&&!N.fant)N.out.push([++N.seq,...a])};
  N.mur=(k,d)=>{if(N.on&&!N.muet&&!N.fant)DM.set(k,(DM.get(k)||0)+d)};
  N.arbre=(k,d,by)=>{if(N.on&&!N.muet&&!N.fant&&k!=null){const q=DQ.get(k)||[0,-1];q[0]+=d;q[1]=by??-1;DQ.set(k,q)}};
  // Vue partagée : dès qu'un équipier est éliminé, chaque envoi porte notre regard exact, notre sac et nos derniers coups au but
  const COUPS=[];let nCoup=0;N.vuTouche=(id,d,h)=>{if(!N.on||!spectateur())return;COUPS.push([++nCoup,id,Math.round(d),id<0?Math.round(h):h?1:0]);if(COUPS.length>8)COUPS.shift()};
  const spectateur=()=>{const m=a_(N.moi);return!!m&&m.alive&&N.mem.some(q=>q.i!=N.moi&&q.la&&a_(q.i)&&!a_(q.i).alive&&a_(q.i).eq===m.eq)};
  const r4=v=>Math.round(v*1e4)/1e4;
  function vuDeMoi(){const [y,p,z,f,b,m]=E.regard();return[r4(wrap(y)),r4(p),z,f,b,m.slot,m.slots.map(s=>s?[IDS.indexOf(s.id),s.r,s.mag,m.ammo[W[s.id].mu]|0]:0),[m.mats.wood,m.mats.stone,m.mat=='stone'?1:0,m.heal,m.shield,m.urchin,m.geyser].map(v=>v|0),COUPS.slice(-6)]}
  function lireVue(b,o){const ok=v=>typeof v=='number'&&isFinite(v),ent=(v,h)=>ok(v)?cl(Math.round(v),0,h):0;if(!Array.isArray(o)||!ok(o[0])||!ok(o[1])){b.oe=null;return}
    b.oe=[o[0],cl(o[1],-1.5,1.5)];b.zl=o[2]?1:0;b.fv=ok(o[3])?cl(o[3],60,90):0;b.bq=[null,'wall','floor','ramp'][ent(o[4],3)];const q=b.sac||(b.sac=Object.assign(Object.create(b),{slots:[null,null,null,null],ammo:{},mats:{}}));
    q.slot=ent(o[5],4);for(let i=0;i<4;i++){const s=o[6]?.[i],id=Array.isArray(s)?IDS[s[0]]:null;if(!id){q.slots[i]=null;continue}const g=q.slots[i]?.id==id?q.slots[i]:(q.slots[i]={id});g.r=ent(s[1],3);g.mag=ent(s[2],999);q.ammo[W[id].mu]=ent(s[3],9999)}
    const r=Array.isArray(o[7])?o[7]:[];q.mats.wood=ent(r[0],999);q.mats.stone=ent(r[1],999);q.mat=r[2]?'stone':'wood';['heal','shield','urchin','geyser'].forEach((k,i)=>q[k]=ent(r[3+i],99));
    if(Array.isArray(o[8])){const L=o[8].filter(c=>Array.isArray(c)&&c.every(ok)),n=L.length?L.at(-1)[0]:0;if(b.nCo!=null){const F=L.filter(c=>c[0]>b.nCo).map(c=>c.slice(1));if(F.length)E.touche(b,F)}b.nCo=Math.max(b.nCo||0,n)}}
  const vider=()=>{if(DM.size){const L=[...DM];DM.clear();for(let i=0;i<L.length;i+=12)N.ev('d',L.slice(i,i+12).flatMap(([k,d])=>[k,Math.round(d)]))}if(DQ.size){const L=[...DQ];DQ.clear();for(let i=0;i<L.length;i+=16)N.ev('q',L.slice(i,i+16).flatMap(([k,q])=>[k,Math.round(Math.min(q[0],1e5)),q[1]]))}};
  // ---------- État compact ----------
  const pos=(x,y,z)=>en((x+256)*512,3)+en((y+20)*512,3)+en((z+256)*512,3),lpos=(s,i)=>[de(s,i,3)/512-256,de(s,i+3,3)/512-20,de(s,i+6,3)/512-256];
  function emballe(a){const g=E.curGun(a),f=(a.mode=='play'?1:0)|(a.onG?2:0)|(a.ads?4:0)|(a.ko?8:0)|(a.rl>0?16:0)|(a.use>0?32:0)|(a.useK=='shield'?64:0)|(a.kite.visible?128:0)|(a.hook?256:0)|(a.releve?512:0)|(a.bulle>0?1024:0);
    return A64[a.id]+en(f,2)+pos(a.pos.x,a.pos.y,a.pos.z)+en(tour(a.yaw),2)+en((cl(a.pitch||0,-1.6,1.6)+1.6)/3.2*63,1)+en(g?(IDS.indexOf(g.id)+1)*4+g.r:0,1)+en(Math.ceil(a.hp),2)+en(Math.ceil(a.sh),2)+A64[(a.nT||0)&63]+A64[(a.nC||0)&63]+en(a.dance+1,1)+en(a.veh?a.veh.n+1:0,1)+en(a.crab?a.crab.n+1:0,1)}
  function emballeV(v){return A64[v.n]+pos(v.x,v.y,v.z)+en(tour(v.yaw),2)+en((cl(v.steer,-1,1)+1)*31.5,1)+en(((v.vf||0)+60)*30,2)+en(v.hp,2)+en(cl(v.st,0,1)*63,1)+en((v.tb?1:0)|(v.onG?2:0)|(v.rider?4:0),1)}
  function envoi(dt){if((acc+=dt)<PAS)return;acc=Math.min(acc-PAS,PAS);const s=salle();if(!s)return;vider();
    const min=Math.min(N.seq,...N.mem.filter(m=>m.la&&m.peer!=N.peer).map(m=>m.ack));while(N.out.length&&N.out[0][0]<=min)N.out.shift();
    let a='',v='';for(const b of G.all)if(b.alive&&!b.dist&&b.mode!='whale'&&(b.id==N.moi||b.bot))a+=emballe(b);for(const c of E.CAR.vehs)if(!c.dist&&!c.dead&&(c.rider||Math.hypot(c.vx,c.vz)>.1||!c.onG||G.t-(c.chg??-9)<2))v+=emballeV(c);
    const k={};for(const m of N.mem)if(m.peer!=N.peer&&m.vu)k[m.i]=m.seq;const p={n:++n,g:N.M.id,t:Math.round(now()),j:r2(G.t),a,v,k,w:N.emp,h:N.hote?[S.ph,S.shr?1:0,r2(S.t),...[S.x,S.z,S.r,S.n.x,S.n.z,S.n.r,S.a.x,S.a.z,S.a.r].map(r2),S.dps,S.dpsN]:0,e:[]};if(spectateur())p.o=vuDeMoi();
    let l=JSON.stringify(p).length;for(const e of N.out){const q=JSON.stringify(e).length+1;if(l+q>MAXO)break;l+=q;p.e.push(e)}N.poids=l;s.presence({p}).catch(()=>{})}
  // ---------- Réception ----------
  function recevoir(){const s=salle();if(!s)return;const T=now(),vus=new Set();for(const q of s.peers()){const m=N.mem.find(m=>m.peer===q.peer);if(!m||m.peer==N.peer)continue;const p=q.presence?.p;if(p===null||p===undefined){if(m.vu)m.fini=true;continue}vus.add(m);if(p===m.pk||typeof p!='object'||p.g!==N.M.id||!(p.n>m.n))continue;m.pk=p;m.n=p.n;m.vu=m.la=true;m.fini=false;m.T=T;try{lire(m,p,T)}catch(e){N.err=String(e&&e.stack||e)}}
    for(const m of N.mem)if(m.peer!=N.peer&&m.la&&(m.fini||T-Math.max(m.T,t0)>(vus.has(m)?11000:m.vu?5000:45000))){m.la=false;parti(m)}
    // Coupure de notre côté
    if(E.relie())coupeT=T;else if(T-coupeT>9000){E.perdu();return}
    const h=N.mem.find(m=>m.la);if(h&&h.peer==N.peer&&!N.hote)devenirHote()}
  function lire(m,p,T){const t=+p.t||0,o=T-t;if(m.off==null||o<m.off)m.off=o;else m.off+=(o-m.off)*.01;const j=o-m.off;m.jit=Math.max(j,(m.jit||0)*.97);m.del=cl(95+m.jit*1.1,110,380);m.ack=Math.max(m.ack,+p.k?.[N.moi]||0);const hote=N.mem.find(q=>q.la)===m;
    if(hote&&p.w&&N.emp&&p.w!=N.emp&&!N.averti){N.averti=1;E.divers()}
    if(hote){const d=p.j+(j/1000)-G.t;if(Math.abs(d)>.35)G.t+=d;else G.t+=d*.05;if(Array.isArray(p.h)&&p.h.every(v=>typeof v=='number'&&isFinite(v)))E.tempete(p.h)}
    if(Array.isArray(p.e))for(const e of p.e)if(Array.isArray(e)&&e[0]>m.seq){m.seq=e[0];evt(m,e)}
    {const b=a_(m.i);if(b&&b.dist)lireVue(b,p.o)}
    const a=String(p.a||'');for(let i=0;i+LA<=a.length;i+=LA){const id=D64[a[i]],b=a_(id);if(!b||!b.dist||!b.alive||!(b.bot?hote:id===m.i))continue;const f=de(a,i+1,2),[x,y,z]=lpos(a,i+3);if(!(f>=0&&x>-300&&y>-30&&z>-300))continue;acteur(b,m,t,f,x,y,z,a,i)}
    const v=String(p.v||'');for(let i=0;i+LV<=v.length;i+=LV){const c=E.CAR.vehs.find(c=>c.n===D64[v[i]]);if(!c||c.rider&&!c.rider.dist)continue;const [x,y,z]=lpos(v,i+1);if(!(x>-300&&y>-30&&z>-300))continue;c.own=m.i;c.dist=true;if(c.src!==m){c.src=m;c.sn=[]}const f=de(v,i+18,1);c.hp=de(v,i+15,2);c.st=de(v,i+17,1)/63;c.tb=!!(f&1);c.onG=!!(f&2);pousse(c,{t,x,y,z,yaw:de(v,i+10,2)/4095*P2,st:de(v,i+12,1)/31.5-1,vf:de(v,i+13,2)/30-60})}}
  const pousse=(o,s)=>{const L=o.sn||(o.sn=[]),d=L.at(-1);if(d&&Math.hypot(d.x-s.x,d.z-s.z)>14)L.length=0;if(d&&s.t<=d.t)return;L.push(s);if(L.length>14)L.shift()};
  function acteur(b,m,t,f,x,y,z,a,i){if(b.src!==m){b.src=m;b.sn=[]}const md=f&1?'play':'drop';if(b.mode=='whale'){b.pos.set(x,y,z);b.sn=[]}b.mode=md;b.onG=!!(f&2);b.ads=!!(f&4);b.kite.visible=!!(f&128);const ko=!!(f&8);if(ko!=!!b.ko&&!(b.koL>now()))b.ko=ko;b.releve=!!(f&512);
    if(f&16){if(!(b.rl>0)){const g=b.gun;b.rl=g?W[g.id]?.rl||2:0;if(g)E.snd('reload',b.pos)}}else b.rl=0;if(f&32){b.useK=f&64?'shield':'heal';if(!(b.use>0))b.use=2}else b.use=0;if(!(f&256)&&b.hook&&b.hook.t>.4)E.ARM.unhook(b);if(!(f&1024)&&b.bulle>0&&b.bulS>=1&&G.t-b.bulN>.6)E.ARM.free(b);
    const w=de(a,i+15,1),g=IDS[(w>>2)-1];if(!g)b.gun=null;else if(b.gun?.id!=g||b.gun.r!=(w&3)){b.gun=E.gun(g,w&3)}b.hp=de(a,i+16,2);b.sh=de(a,i+18,2);
    const nT=D64[a[i+20]],nC=D64[a[i+21]];b.pitch=de(a,i+14,1)/63*3.2-1.6;const yaw=de(a,i+12,2)/4095*P2;if(b.vuT!=null){const k=(nT-b.vuT+64)%64;if(k>0&&k<20)b.tirs=Math.min(5,(b.tirs||0)+k);if(nC!=b.vuC){b.swing=.4;E.snd('swing',b.pos)}}b.vuT=nT;b.vuC=nC;
    const dn=de(a,i+22,1)-1;if(dn!=b.dance){if(dn>=0&&dn<E.nDanses)E.startDance(b,dn);else b.dance=-1}
    const vn=de(a,i+23,1)-1,v=vn<0?null:E.CAR.vehs.find(c=>c.n===vn)||null;if(v!==b.veh){if(b.veh){b.veh.rider=null;b.veh.last=b;b.veh=null}if(v&&!(v.rider&&!v.rider.dist&&m.i>N.moi)){if(v.rider)v.rider.dist?v.rider.veh=null:E.CAR.leave(v.rider);b.veh=v;v.rider=b;v.own=m.i;v.dist=true;if(v.src!==m){v.src=m;v.sn=[]}}}
    const cn=de(a,i+24,1)-1,c=cn<0?null:E.crabs[cn]||null;if(c!==b.crab){if(b.crab){b.crab.rider=null;b.crab=null}if(c&&!(c.rider&&!c.rider.dist)){if(c.rider)c.rider.crab=null;b.crab=c;c.rider=b}}
    pousse(b,{t,x,y,z,yaw,ly:b.oe?b.oe[0]:yaw,lp:b.oe?b.oe[1]:b.pitch,fin:!!b.oe})}
  // Position lissée : on affiche le passé très proche, entre deux envois reçus
  function entre(o,k){const L=o.sn,m=o.src;if(!L?.length||!m)return null;const rt=now()-m.off-m.del;let i=L.length-1;while(i>0&&L[i-1].t>rt)i--;const b=L[i],a=L[i-1]||b,d=b.t-a.t;let q=d>0?(rt-a.t)/d:1;q=cl(q,0,1+Math.min(2,170/Math.max(d,1)));const r={};for(const n of k)r[n]=a[n]+(b[n]-a[n])*q;r.yaw=a.yaw+wrap(b.yaw-a.yaw)*Math.min(q,1);r.q=Math.min(q,1);r.d=d/1000;r.a=a;r.b=b;r.fin=q>1.9;return r}
  N.suivre=(a,dt)=>{a.cd=(a.cd||0)-dt;a.swing-=dt;if(a.rl>0)a.rl=Math.max(.01,a.rl-dt);if(a.use>0)a.use=Math.max(.01,a.use-dt);if(a.hook){a.hook.t+=dt;if(a.hook.t>2.8)E.ARM.unhook(a)}if(a.mode=='whale')return;const r=entre(a,['x','y','z']);if(!r)return;const k=1-Math.exp(-18*dt),vx=r.d>0&&!r.fin?(r.b.x-r.a.x)/r.d:0,vy=r.d>0&&!r.fin?(r.b.y-r.a.y)/r.d:0,vz=r.d>0&&!r.fin?(r.b.z-r.a.z)/r.d:0;
    a.vel.x+=(vx-a.vel.x)*k;a.vel.y+=(vy-a.vel.y)*k;a.vel.z+=(vz-a.vel.z)*k;const y0=a.pos.y;a.pos.set(r.x,r.y,r.z);a.yaw=r.yaw;a.ly=r.a.ly+wrap(r.b.ly-r.a.ly)*r.q;a.lp=r.a.lp+(r.b.lp-r.a.lp)*r.q;a.fin_=r.b.fin;if(a.fin_&&a.dance<0)a.pitch=a.lp;if(a.onG&&!a.veh&&!a.crab){const g=E.sol(a.pos.x,a.pos.y+.3,a.pos.z,a.ref);if(Math.abs(g-a.pos.y)<.45)a.pos.y=g;const s=a.pos.y-y0;if(a===G.vu&&Math.abs(s)>.1&&Math.abs(s)<1)a.pas=cl((a.pas||0)-s,-.6,.6)}if(a.tirs>0&&!((a.tcd=(a.tcd||0)-dt)>0)){a.tirs--;a.tcd=a.tirs?.06:0;E.tir(a)}};
  N.suivreV=(v,dt)=>{const r=entre(v,['x','y','z','st','vf']);if(!r)return false;v.pos.set(r.x,r.y,r.z);v.yaw=r.yaw;v.steer=r.st;v.vf=r.fin?0:r.vf;v.spd=Math.abs(v.vf);v.vx=-Math.sin(v.yaw)*v.vf;v.vz=-Math.cos(v.yaw)*v.vf;v.vy=0;v.airT=v.onG?0:.5;return true};
  // ---------- Événements reçus ----------
  function evt(m,e){const [,k,...p]=e,by=a_(p[1]),t=a_(p[0]),I=v=>Number.isInteger(v);
    if(k=='h'){const d=num(p[1],0,1e4);if(!t||d==null)return;const q=a_(p[2])||null;if(t.dist)return;N.recu++;try{E.damage(t,Math.min(d,400),q,E.cause(p[4]),!!p[3])}finally{N.recu--}}
    else if(k=='k'){if(t&&t.alive&&t.dist)E.mort(t,by||null,E.cause(p[2]))}
    else if(k=='o'){if(t&&t.alive&&t.dist)E.terre(t,by||null)}
    else if(k=='v'){if(t&&t.ko&&!t.dist)E.debout(t,by)}
    else if(k=='V'){if(t){t.ko=false;t.koL=0;E.relevé(t,by)}}
    else if(k=='i'){const [id,kd,v,x,y,z]=p;if(typeof id=='string'&&id.length<16&&num(x,-260,260)!=null&&num(z,-260,260)!=null&&num(y,-20,150)!=null)E.poser(kd,v,x,y,z,id)}
    else if(k=='r'){E.prendre(p[0],by)}
    else if(k=='c'){E.ouvrir(p[0],by)}
    else if(k=='j'){if(num(p[0],-260,260)!=null&&num(p[1],-260,260)!=null)E.meduse(p[0],p[1])}
    else if(k=='b'){const [ty,x,z,L,d,mt,o]=p;if(['wall','floor','ramp'].includes(ty)&&['wood','stone'].includes(mt)&&[x,z,L,d].every(I)&&Math.abs(L)<40&&d>=0&&d<4)E.batir(ty,x,z,L,d,mt,a_(o)||G.me)}
    else if(k=='d'){const L=p[0];N.muet++;try{for(let i=0;i+1<L.length;i+=2){const q=E.pieces.get(L[i]);if(q&&L[i+1]>0)E.hitPiece(q,L[i+1])}}finally{N.muet--}}
    else if(k=='q'){const L=p[0];N.muet++;try{for(let i=0;i+2<L.length;i+=3){const q=E.decor(L[i]);if(q&&L[i+1]>0)E.hitProp(q,L[i+1],a_(L[i+2]))}}finally{N.muet--}}
    else if(k=='s'){const q=a_(p[0]);if(q&&p.slice(2,8).every(v=>num(v,-400,400)!=null))fantome(()=>E.projectile(q,p[1],p.slice(2)))}
    else if(k=='g'){const q=a_(p[0]);if(q&&q.alive&&p.slice(2,5).every(v=>num(v,-400,400)!=null))E.ARM.accroche(q,a_(p[1])||null,p.slice(2,5))}
    else if(k=='u'){if(t&&t.alive)fantome(()=>E.ARM.trap(t,by||null,true))}
    else if(k=='y'){if(p.slice(0,3).every(v=>num(v,-260,260)!=null))E.jet(...p)}
    else if(k=='w'){const v=E.CAR.vehs.find(v=>v.n===p[0]);if(v&&!v.dist&&num(p[1],0,1e4)!=null)E.CAR.hit(v,p[1],a_(p[2])||null)}
    else if(k=='x'){const v=E.CAR.vehs.find(v=>v.n===p[0]);if(v&&v.dist)fantome(()=>E.CAR.wreck(v,by||null))}
    else if(k=='z'){const q=a_(m.i);if(q)q.repere=num(p[0],-260,260)!=null&&num(p[1],-260,260)!=null?{x:p[0],z:p[1]}:null}}
  function fantome(f){N.fant++;try{return f()}finally{N.fant--}}N.fantome=fantome;N.si=(by,f)=>by?.dist?fantome(f):f();
  // ---------- Départs et relais ----------
  function parti(m){const a=a_(m.i);const h=N.mem.find(q=>q.la);if(h&&h.peer==N.peer){if(!N.hote)devenirHote();if(a?.alive){a.dist=false;if(a.mode=='whale'){a.alive=false;N.ev('k',a.id,-1,'une déconnexion');E.mort(a,null,'une déconnexion')}else E.die(a,null,'une déconnexion')}for(const v of E.CAR.vehs)if(v.own===m.i){v.own=N.moi;v.dist=false;v.sn=null;v.chg=G.t}}}
  function devenirHote(){N.hote=true;for(const a of G.all)if(a.bot&&a.dist){a.dist=false;E.reveil(a)}for(const v of E.CAR.vehs)if(!N.mem[v.own]?.la||v.own===undefined){v.own=N.moi;v.dist=false}for(const a of G.all)if(!a.bot&&a.alive&&a.id!=N.moi&&!N.mem[a.id]?.la){a.dist=false;E.die(a,null,'une déconnexion')}E.releve()}
  // ---------- Cycle de vie ----------
  N.debut=(M,moi,s)=>{COUPS.length=nCoup=0;Object.assign(N,{on:true,moi,hote:moi==0,M,peer:M.r[moi][5],out:[],seq:0,muet:0,fant:0,recu:0,averti:0,err:''});salle=s;acc=0;n=0;DM.clear();DQ.clear();t0=coupeT=now();N.mem=M.r.map((r,i)=>({i,peer:r[5],n:0,seq:0,ack:0,la:true,vu:false,T:t0,off:null,del:140}));
    try{ouvrier=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),66)'])));ouvrier.onmessage=()=>document.hidden&&E.fond()}catch{ouvrier=null}};
  N.fin=()=>{if(!N.on)return;N.on=false;N.hote=true;N.moi=0;N.mem=[];N.out=[];ouvrier?.terminate();ouvrier=null;try{salle()?.presence({p:null}).catch(()=>{})}catch{}};
  N.avant=()=>{if(N.on)recevoir()};N.apres=dt=>{if(N.on)envoi(dt)};N.reste=()=>N.mem.filter(m=>m.la).length;return N}
