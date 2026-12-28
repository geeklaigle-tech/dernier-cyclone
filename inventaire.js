// Inventaire en pleine partie : ranger ses armes, et poser au sol armes, munitions, objets et matériaux. La partie continue pendant ce temps.
const $=i=>document.getElementById(i),el=(n,c,x)=>{const e=document.createElement(n);if(c)e.className=c;if(x!=null)e.textContent=x;return e},set=(e,t)=>{if(e.textContent!==t)e.textContent=t},cl=(v,a,b)=>v<a?a:v>b?b:v;
const OBJ=[['heal','Soin','Soins'],['shield','Bouclier','Boucliers'],['urchin','Oursin','Oursins'],['geyser','Geyser','Geysers']],MAT=[['wood','Bois','Bois'],['stone','Pierre','Pierre']];
export function init(E){const {G,W,RAR,MUN,isT}=E,ici=()=>performance.now();
  let la=false,choix=null,bouge=-1,glis=null,muet=0,k=0,sig='';
  // ---------- Contenu du sac ----------
  const moi=()=>G.me,sac=q=>q in moi().mats?moi().mats:q in MUN?moi().ammo:moi(),nb=q=>Math.floor(sac(q)[q])||0,libre=()=>{const m=moi();if(m.bulle>0){E.note('Impossible, pris dans une bulle');return false}return m.alive&&!m.ko&&m.mode=='play'};
  function echanger(a,b){const m=moi(),L=m.slots;if(a==b||!L[a]&&!L[b])return;[L[a],L[b]]=[L[b],L[a]];const s=n=>n==a+1?b+1:n==b+1?a+1:n;m.slot=s(m.slot);m.dern=s(m.dern);E.son('get')}
  function poserArme(i){const m=moi(),g=m.slots[i];if(!g||!libre())return false;m.slots[i]=null;g.s=1;if(m.dern==i+1)m.dern=0;if(m.slot==i+1){m.slot=m.slots[m.dern-1]?m.dern:m.slots.findIndex(Boolean)+1;m.rl=0;m.cd=Math.max(m.cd,.25)}E.jeter('gun',g);E.son('swing');return true}
  function poserLot(q,n){n=Math.min(n,nb(q),999);if(n<1||!libre())return false;const m=moi();sac(q)[q]-=n;if(m.useK==q&&m.use>0&&nb(q)<1)m.use=0;E.jeter(q in MUN?'ammo':q,q in MUN?[q,n]:n);E.son('swing');return true}
  // ---------- Panneau ----------
  const B=$('sac'),cas={},btn=(c,id)=>{const b=el('button',c),i=new Image();i.alt='';i.draggable=false;b.append(i);b.dataset.id=id;b.type='button';cas[id]={b,i};return b};
  for(let i=0;i<4;i++){const b=btn('arm','a'+i),q=cas['a'+i];q.k=el('i');q.n=el('b');q.a=el('u');b.append(q.k,q.a,q.n);$('sacA').append(b)}
  const lot=(q,n,p,o)=>{const b=btn('lot',q),c=cas[q];c.nom=n;c.a=el('b');c.n=el('span','',p);b.append(c.n,c.a);o.append(b)};
  for(const q in MUN){lot(q,MUN[q].n,MUN[q].c,$('sacM'));cas[q].b.style.setProperty('--m',MUN[q].t)}const pour=k=>{const L=Object.values(W).filter(w=>w.mu==k).map(w=>w.n),d=L.pop();return L.length?L.join(', ')+' et '+d:d};for(const [q,n] of OBJ)lot(q,n,n,$('sacO'));for(const [q,n] of MAT)lot(q,n,n,$('sacO'));
  const fi=$('sacF'),im=new Image(),tn=el('strong'),td=el('small'),tx=el('div','dt'),ac=el('div','ac');im.alt='';tx.append(tn,td);fi.append(im,tx,ac);
  const act=(t,f,c)=>{const b=el('button',c||'',t);b.type='button';b.onclick=()=>{f();maj(true)};ac.append(b);return b},arme=()=>+choix[1];
  const bM=act('En main',()=>{E.sel(arme()+1);E.son('ui')},'sec'),bD=act('Déplacer',()=>{bouge=bouge<0?arme():-1;E.son('ui')},'sec'),bP=act('Déposer',()=>{poserArme(arme())}),b1=act('1',()=>poserLot(choix,1)),b2=act('',()=>poserLot(choix,nb(choix)>>1)),b3=act('',()=>poserLot(choix,nb(choix)));
  b2.append(el('span','','Diviser'),el('em'));b3.append(el('span','','Tout'),el('em'));const mot=el('span','mot','Déposer');ac.insertBefore(mot,b1);
  const estArme=id=>/^a\d$/.test(id||''),plein=id=>estArme(id)?!!moi().slots[+id[1]]:nb(id)>0;
  function toucher(id){if(ici()<muet)return;if(bouge>=0){if(estArme(id)){echanger(bouge,+id[1]);choix=id}bouge=-1;return maj(true)}if(!plein(id))return;choix=id;E.son('ui');maj(true)}
  for(const id in cas)cas[id].b.onclick=()=>toucher(id);
  $('sacx').onclick=()=>fermer();
  function maj(force){const m=moi(),s=JSON.stringify([m.slots,m.slot,m.ammo,m.mats,m.heal,m.shield,m.urchin,m.geyser,choix,bouge,E.pad(),!!glis?.vif]);if(!force&&s==sig)return;sig=s;
    if(choix&&!plein(choix))choix=null;if(bouge>=0&&!m.slots[bouge])bouge=-1;
    for(let i=0;i<4;i++){const q=cas['a'+i],g=m.slots[i];q.i.hidden=!g;if(g&&q.v!=g.id)q.i.src=E.icons[g.id]||'';q.v=g?.id;set(q.n,g?W[g.id].n:'Libre');set(q.a,g?String(g.mag):'');set(q.k,isT||E.pad()?'':E.nom('arme'+(i+1)));q.b.style.setProperty('--r',g?RAR[g.r].c:'#fff4');q.b.className='arm'+(g?'':' libre')+(m.slot==i+1?' main':'')+(choix=='a'+i?' choisi':'')+(bouge>=0&&bouge!=i?' cible':'');q.b.setAttribute('aria-label',g?`Case ${i+1}, ${W[g.id].n}, ${RAR[g.r].n}`+(m.slot==i+1?', en main':''):`Case ${i+1}, libre`)}
    for(const id in cas){if(estArme(id))continue;const q=cas[id],v=nb(id);if(!q.i.src)q.i.src=E.icons[id]||'';set(q.a,String(v));q.b.className='lot'+(v?'':' zero')+(choix==id?' choisi':'');q.b.setAttribute('aria-label',`${q.nom}, ${v}`)}
    const a=estArme(choix),l=!!choix&&!a;bM.hidden=bD.hidden=bP.hidden=!a;b1.hidden=b2.hidden=b3.hidden=mot.hidden=!l;im.hidden=!choix;
    if(a){const g=m.slots[arme()],w=W[g.id],main=m.slot==arme()+1;im.src=E.icons[g.id]||'';set(tn,w.n);set(td,bouge>=0?'Choisissez la case où la ranger':`${RAR[g.r].n[0].toUpperCase()+RAR[g.r].n.slice(1)}, ${Math.round(w.d*RAR[g.r].m)}${w.pel?' × '+w.pel:''} de dégâts, ${MUN[w.mu].n.toLowerCase()}`);bM.disabled=main;set(bM,main?'En main':'Prendre en main');set(bD,bouge>=0?'Annuler':'Déplacer')}
    else if(l){const v=nb(choix),o=[...OBJ,...MAT].find(o=>o[0]==choix);im.src=E.icons[choix]||'';set(tn,o?o[v>1?2:1]:MUN[choix].n);set(td,o?v+' en réserve':'Pour '+pour(choix));b2.disabled=b3.disabled=v<2;set(b2.lastChild,String(v>>1||''));set(b3.lastChild,String(v))}
    else{set(tn,'Votre sac');set(td,isT?'Touchez une arme ou un objet, ou faites-le glisser.':E.pad()?'Choisissez une arme ou un objet.':'Cliquez sur une arme ou un objet, ou faites-le glisser.')}
    B.classList.toggle('glisse',!!glis?.vif)}
  // ---------- Glisser-déposer : d'une case à l'autre, ou hors du sac ----------
  const spectre=new Image();spectre.id='sacg';spectre.alt='';spectre.hidden=true;document.body.append(spectre);
  function viser(x,y){const c=document.elementFromPoint(x,y),b=c?.closest?.('.arm'),i=b?+b.dataset.id[1]:-1,dep=!!c?.closest?.('#sacF')||!c?.closest?.('#sac');if(!estArme(glis.id))return{i:-1,dep};return{i,dep}}
  function finir(v){const g=glis;glis=null;if(!g?.vif)return;spectre.hidden=true;for(const id in cas)cas[id].b.classList.remove('vise','part');fi.classList.remove('vise');muet=ici()+60;if(v){if(v.i>=0){echanger(+g.id[1],v.i);choix='a'+v.i}else if(v.dep){if(estArme(g.id))poserArme(+g.id[1]);else poserLot(g.id,nb(g.id))}}maj(true)}
  B.addEventListener('pointerdown',e=>{muet=0;const b=e.target.closest('.arm,.lot');if(glis||!b||e.button||!plein(b.dataset.id))return;glis={id:b.dataset.id,p:e.pointerId,x:e.clientX,y:e.clientY,vif:false}});
  addEventListener('pointermove',e=>{if(!glis||e.pointerId!=glis.p)return;if(!glis.vif){if(Math.hypot(e.clientX-glis.x,e.clientY-glis.y)<9)return;glis.vif=true;bouge=-1;choix=glis.id;spectre.src=cas[glis.id].i.src;spectre.hidden=false;maj(true);cas[glis.id].b.classList.add('part')}
    spectre.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;const v=viser(e.clientX,e.clientY);for(let i=0;i<4;i++)cas['a'+i].b.classList.toggle('vise',v.i==i&&glis.id!='a'+i);fi.classList.toggle('vise',v.dep)});
  addEventListener('pointerup',e=>{if(glis&&e.pointerId==glis.p)finir(viser(e.clientX,e.clientY))});addEventListener('pointercancel',e=>{if(glis&&e.pointerId==glis.p)finir(null)});
  // Au doigt, on répond dès que le doigt se lève : le premier clic qui suit un glissement est parfois perdu par le navigateur
  let doigt=null,rep=-1e4;B.addEventListener('pointerdown',e=>{doigt=e.pointerType=='touch'?e.target.closest('button'):null});B.addEventListener('pointerup',e=>{const b=doigt;doigt=null;if(!b||e.pointerType!='touch'||glis?.vif||b!==document.elementFromPoint(e.clientX,e.clientY)?.closest('button'))return;rep=ici();b.click()});
  B.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false}); // sinon, la croix laisse un clic partir vers le jeu
  B.addEventListener('click',e=>{if(e.isTrusted&&ici()-rep<700){e.preventDefault();e.stopImmediatePropagation()}},true);
  // ---------- Ouvrir, fermer ----------
  function ouvrir(){const m=moi();if(la||!E.jeu()||!m.alive||m.ko)return;if(m.mode!='play')return E.note('L’inventaire s’ouvre une fois au sol');la=true;bouge=-1;choix=m.slot&&m.slots[m.slot-1]?'a'+(m.slot-1):null;if(!choix){const i=m.slots.findIndex(Boolean);if(i>=0)choix='a'+i}B.hidden=false;document.body.classList.add('sacO');E.delier();maj(true);E.son('ui');if(E.pad()){cas[choix||'heal'].b.focus({preventScroll:true});E.viser()}}
  function fermer(relier=true){if(!la)return;finir(null);la=false;bouge=-1;B.hidden=true;if(B.contains(document.activeElement))document.activeElement.blur();document.body.classList.remove('sacO');if(relier){E.son('ui');E.lier()}}
  let acc=0;
  // La vue glisse doucement pour garder le personnage dans la partie libre de l'écran
  function tick(dt){if(la){const m=moi();if(!E.jeu()||!m.alive||m.ko||m.mode!='play'||G.over||G.vu)fermer(false);else if((acc-=dt)<0){acc=.08;maj()}}
    const b=la?1:0;if(k==b&&!k)return;k=E.CALM?b:cl(k+Math.sign(b-k)*dt*5,0,1);E.cadre(k*k*(3-2*k)*(tick.l=la?B.getBoundingClientRect().width:tick.l||0)*.38)}
  return{ouvrir,fermer,basculer:()=>la?fermer():ouvrir(),la:()=>la,tick,raz(){fermer(false);k=0},echanger,poserArme,poserLot,choix:()=>choix}}
