// Amis et groupe : présence en ligne, codes amis, demandes, invitations, lancement d'une partie à plusieurs.
// Deux salons possibles, même interface : celui de Claude, ou sur le site public celui de salle.js (liens directs entre amis).
const $=i=>document.getElementById(i),el=(n,c,x)=>{const e=document.createElement(n);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const ALPH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',CODE=/^[A-HJ-NP-Z2-9]{6}$/,tirage=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>ALPH[b&31]).join('');
export const propre=(s,n=14)=>String(s??'').replace(/[\p{C}<>]/gu,'').trim().slice(0,n);
const joli=c=>c.slice(0,3)+'-'+c.slice(3),VER=7,int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b?v:a;
export const MAXG=4;
export function init(E){let room=null,etat='attente',salle=null,salleN='',joint=false,g=null,gt=0,inv={},exc=[],m=null,vuM=null,sansChef=0,dit='',sig='',moiP=null;
  const A={code:'',nom:'',amis:[],non:[]},vuI={},cache=new WeakMap();
  try{const s=JSON.parse(localStorage.dernierCycloneAmis||'{}');if(CODE.test(s.code))A.code=s.code;A.nom=propre(s.nom);if(Array.isArray(s.amis))A.amis=s.amis.filter(a=>CODE.test(a?.c)).map(a=>({c:a.c,n:propre(a.n)})).slice(0,60);A.actif=!!s.actif;A.dir=!!s.dir;if(Array.isArray(s.non))A.non=s.non.filter(c=>CODE.test(c)).slice(-60)}catch{}
  if(!A.code)A.code=tirage();if(!A.nom)A.nom='Matelot '+(10+Math.random()*90|0);let moi=A.code,double=false;
  const garder=()=>{if(!double)try{localStorage.dernierCycloneAmis=JSON.stringify(A)}catch{}};garder();
  const PUB=!document.querySelector('claude-share')&&'RTCPeerConnection' in window;
  const nom=()=>double?propre(A.nom,12)+' 2':A.nom,estAmi=c=>A.amis.some(a=>a.c==c);
  // ---------- Lecture des autres joueurs : tout ce qui arrive est vérifié ----------
  function lire(p){let r=cache.get(p);if(r)return r;const q=p.presence||{},L=x=>Array.isArray(x)?x.filter(c=>CODE.test(c)).slice(0,80):[];r=p.sameTab||p.kind!='viewer'||!CODE.test(q.c)?{non:1}:{peer:p.peer,moi:p.isMe,c:q.c,n:propre(q.n)||'Matelot',k:(Array.isArray(q.k)?q.k:[]).slice(0,3).map(v=>int(v,0,99)),l:int(q.l,1,9999),f:L(q.f),g:CODE.test(q.g)?q.g:null,gt:+q.gt||0,i:q.i&&typeof q.i=='object'?q.i:{},x:L(q.x),s:q.s=='partie'?'partie':'salon',o:q.o&&typeof q.o=='object'?{t:int(q.o.t,1,4),m:int(q.o.m,0,1),d:int(q.o.d,0,2)}:null,m:q.m&&typeof q.m=='object'?q.m:null,v:q.v};cache.set(p,r);return r}
  function autres(){if(!room)return[];const V=new Set([moi]),L=[];for(const p of room.peers()){if(p.sameTab){moiP=p.peer;continue}const r=lire(p);if(r.non||V.has(r.c))continue;V.add(r.c);L.push(r)}return L}
  const membres=(L=autres())=>{const me={moi:true,ici:true,c:moi,n:nom(),k:E.look(),l:E.niveau(),peer:moiP,gt,g,s:E.enPartie()?'partie':'salon',v:VER};return g?[{...me},...L.filter(p=>p.g==g).map(p=>({...p,ici:false}))].sort((a,b)=>(b.c==g)-(a.c==g)||a.gt-b.gt||(a.c<b.c?-1:1)).slice(0,MAXG):[me]};
  const chef=()=>!g||g==moi;
  function dire(){if(!room)return;const q={v:VER,n:nom(),c:moi,k:E.look(),l:E.niveau(),f:A.amis.map(a=>a.c),g,gt,i:inv,x:exc,s:E.enPartie()?'partie':'salon',o:E.options(),m},j=JSON.stringify(q);if(j==dit)return;dit=j;room.presence(q).catch(()=>{dit=''})}
  // ---------- Groupe ----------
  function quitterG(msg){if(!g)return;g=null;gt=0;inv={};exc=[];m=null;if(msg)avis(msg);maj()}
  function entrer(c){if(c==g)return;g=c;gt=Date.now();inv={};exc=[];m=null;sansChef=0;E.son('get');maj()}
  function inviter(c){if(!g)entrer(moi);if(membres().length>=MAXG)return avis('Le groupe est complet : 4 joueurs au plus');exc=exc.filter(x=>x!=c);inv={...inv,[c]:Date.now()};const k=Object.keys(inv);if(k.length>8)delete inv[k[0]];avis('Invitation envoyée');maj()}
  async function salon(){const n=g?'g-'+g.toLowerCase():'';if(n==salleN||joint)return;joint=true;const old=salle;salle=null;try{if(old&&old!==room)await old.leave();else if(old)old.presence({p:null}).catch(()=>{})}catch{}
    salleN=n;if(n)try{salle=room.join?await room.join(n):room}catch(e){salle=e?.code=='upstream_error'||e?.code=='limit_reached'?null:room;if(!salle)salleN=''}joint=false}
  // ---------- Amis ----------
  function ajouter(c,n=''){c=String(c).toUpperCase().replace(/[^A-Z0-9]/g,'');if(!CODE.test(c))return note('Ce code ne va pas : il compte 6 lettres et chiffres, sans O, I, 0 ni 1.');if(c==moi)return note('C’est votre propre code. Donnez-le à un ami.');if(estAmi(c))return note('Cette personne est déjà dans votre liste.');A.non=A.non.filter(x=>x!=c);A.amis.push({c,n:propre(n)});room?.activer?.();A.amis=A.amis.slice(-60);garder();E.son('get');const p=autres().find(p=>p.c==c);note(p?p.f.includes(moi)?`${p.n} est maintenant votre ami.`:`Demande envoyée à ${p.n}.`:'Demande enregistrée. Votre ami la verra quand vous serez en ligne tous les deux.');maj();return true}
  function retirer(c){A.amis=A.amis.filter(a=>a.c!=c);if(PUB&&!A.non.includes(c))A.non.push(c);garder();maj()}
  function note(t){$('anote').textContent=t}
  // ---------- Avis à l'écran ----------
  let avT=0;function avis(t,b=[]){const a=$('avis');a.replaceChildren(el('span','',t),...b.map(([l,f],i)=>{const q=el('button',i?'sec':'',l);q.onclick=()=>{a.hidden=true;f()};return q}));a.hidden=false;clearTimeout(avT);avT=setTimeout(()=>a.hidden=true,b.length?25000:4000)}
  // ---------- Suivi ----------
  function maj(){const L=autres(),now=Date.now();
    // Deux onglets de la même personne : le second prend une identité provisoire
    if(room&&!double&&moiP&&room.peers().some(p=>!p.sameTab&&p.presence?.c==moi&&p.peer<moiP)){double=true;moi=tirage();g=null}
    let ch=false;for(const a of A.amis){const p=L.find(p=>p.c==a.c);if(p&&p.n!=a.n){a.n=p.n;ch=true}}if(ch)garder();
    if(room&&g&&!E.enPartie()){const c=g==moi||L.find(p=>p.c==g&&p.g==g);if(!c){sansChef||=now;if(now-sansChef>5000)quitterG('Le chef est parti : le groupe est dissous')}else{sansChef=0;if(g!=moi){if(c.x.includes(moi))quitterG('Vous avez été retiré du groupe');else if(!membres(L).some(p=>p.ici)&&now-gt>1500)quitterG('Ce groupe est déjà complet')}}}
    if(!E.enPartie())for(const p of L){const t=+p.i[moi];if(t&&p.g&&p.g!=g&&vuI[p.c]!=t){vuI[p.c]=t;if(now-t<120000&&estAmi(p.c)){E.son('level');avis(`${p.n} vous invite dans son groupe`,[['Rejoindre',()=>entrer(p.g)],['Refuser',()=>{}]])}}}
    if(room)salon();
    // Le chef a lancé : on le suit
    if(g&&g!=moi){const c=L.find(p=>p.c==g),q=c?.m;if(q&&q.id!==vuM&&Array.isArray(q.r)&&moiP){const i=q.r.findIndex(r=>Array.isArray(r)&&r[5]===moiP);if(i>0&&!E.enPartie()){vuM=q.id;$('amis').hidden=true;$('avis').hidden=true;E.lancer(verif(q),i,()=>salle,L)}}}
    dire();const M=membres(L);E.groupe(M,chef(),g&&g!=moi?L.find(p=>p.c==g)?.o:null);dessiner(L,M)}
  const verif=q=>({id:String(q.id).slice(0,20),seed:q.seed>>>0,mode:int(q.mode,0,1),diff:int(q.diff,0,2),t:int(q.t,1,4),r:q.r.slice(0,MAXG).map(r=>[String(r[0]).slice(0,6),propre(r[1])||'Matelot',int(r[2],0,99),int(r[3],0,99),int(r[4],0,99),String(r[5])])});
  // Appelé par le bouton Jouer. Renvoie vrai si la partie part à plusieurs (ou ne peut pas partir)
  function jouer(){const M=membres();if(M.length<2)return false;if(!chef()){avis('Le chef du groupe lance la partie');return true}const oc=M.find(p=>p.s=='partie'&&!p.ici);if(oc){avis(`${oc.n} n’a pas fini sa partie`);return true}if(M.some(p=>p.v!=VER)){avis('Un joueur du groupe a une autre version du jeu : rechargez la page chacun');return true}if(!salle||!moiP||M.some(p=>!p.peer)){avis('Connexion au groupe en cours, réessayez dans un instant');return true}
    const o=E.options();m={id:tirage()+tirage(),seed:crypto.getRandomValues(new Uint32Array(1))[0],mode:o.m,diff:o.d,t:o.t,r:M.map(p=>[p.c,p.n,p.k[0]|0,p.k[1]|0,p.k[2]|0,p.peer])};vuM=m.id;dire();E.lancer(verif(m),0,()=>salle);return true}
  // ---------- Panneau ----------
  const bt=(t,f,c)=>{const b=el('button',c,t);b.onclick=f;return b};
  function ligne(p,st,...b){const d=el('div','am'),s=el('i','rond',(p.n||'?')[0].toUpperCase()),t=el('span');t.append(el('b','',p.n||joli(p.c)),el('small',st=='En ligne'?'ok':'',st));d.append(s,t,...b);return d}
  function dessiner(L,M){const dem=L.filter(p=>p.f.includes(moi)&&!estAmi(p.c)&&!A.non.includes(p.c)),n=dem.length;$('amin').hidden=!n;$('amin').textContent=n||'';
    for(const p of dem)if(!vuI['d'+p.c]){if(!E.enPartie()&&$('amis').hidden)avis(`${p.n} vous demande en ami`,[['Accepter',()=>ajouter(p.c,p.n)],['Plus tard',()=>{}]]);vuI['d'+p.c]=1}
    if($('amis').hidden){sig='';return}
    const am=A.amis.map(a=>{const p=L.find(p=>p.c==a.c);return{...a,p,ok:p&&p.f.includes(moi)}}).sort((a,b)=>!!b.p-!!a.p||(a.n||'').localeCompare(b.n||'')),ici=L.filter(p=>!estAmi(p.c)&&!dem.includes(p)),k=JSON.stringify([etat,room?.panne?.(),moi,M.map(p=>[p.c,p.n,p.s]),g,dem.map(p=>p.c),am.map(a=>[a.c,a.n,a.ok,a.p?.s,a.p?.g,inv[a.c]]),ici.map(p=>[p.c,p.n])]);if(k==sig)return;sig=k;
    $('ares').textContent=PUB&&double?'Jeu déjà ouvert dans un autre onglet : vos amis sont là-bas.':etat=='ok'&&room?.panne?.()?'Liaison directe impossible avec un ami : nouvel essai en cours. En 4G ou 5G, essayez plutôt en Wi-Fi.':{attente:room&&!A.actif&&!A.amis.length?'':'Connexion…',ok:'En ligne',non:document.querySelector('claude-share')?'Les amis ne sont pas joignables depuis cette page. Ouvrez le jeu sur claude.ai, avec votre compte.':'Pas encore disponible sur ce site'}[etat];$('ares').className=etat=='ok'&&room?.panne?.()?'non':etat;$('mcode').textContent=joli(moi);
    const S=(t,L,v)=>{if(!L.length&&!v)return[];const s=el('section');s.append(el('h3','',t),...L.length?L:[el('p','vide',v)]);return[s]},plein=M.length>=MAXG;
    $('alist').replaceChildren(
      ...S('Demandes reçues',dem.map(p=>ligne(p,'veut être votre ami',bt('Accepter',()=>ajouter(p.c,p.n)),bt('Refuser',()=>{A.non.push(p.c);garder();maj()},'sec')))),
      ...S(`Votre groupe (${M.length} sur ${MAXG})`,M.length>1?M.map(p=>ligne(p,p.c==g?'Chef du groupe':p.s=='partie'&&!p.ici?'En partie':'Prêt',...p.ici?[bt('Quitter',()=>quitterG(),'sec')]:chef()?[bt('Retirer',()=>{exc=[...exc,p.c];delete inv[p.c];inv={...inv};maj()},'sec')]:[])):[],'Invitez un ami en ligne pour jouer ensemble.'),
      ...S('Amis',am.map(a=>ligne(a,!a.p?a.n?'Hors ligne':'Demande en attente':!a.ok?'Demande envoyée':a.p.s=='partie'?'En partie':a.p.g&&a.p.g==g&&g?'Dans votre groupe':'En ligne',...a.ok&&!(g&&a.p.g==g)&&!plein?[bt(Date.now()-inv[a.c]<15000?'Invité':'Inviter',()=>inviter(a.c))]:[],bt('Retirer',()=>retirer(a.c),'sec'))),'Personne pour l’instant. Donnez votre code à un ami, ou entrez le sien.'),
      ...S('Aussi sur le jeu en ce moment',ici.map(p=>ligne(p,p.s=='partie'?'En partie':'En ligne',bt('Ajouter',()=>ajouter(p.c,p.n))))))}
  function ouvrir(o){$('amis').hidden=!o;note('');sig='';if(o){if(PUB&&!(A.actif&&A.dir)){A.actif=A.dir=true;garder();room?.activer?.()}$('pseudo').value=A.nom;maj();$('amx').focus()}else $('amib').focus()}
  $('amib').onclick=()=>ouvrir(true);$('amx').onclick=()=>ouvrir(false);$('amis').onclick=e=>{if(e.target.id=='amis')ouvrir(false)};
  $('pseudo').onchange=()=>{A.nom=propre($('pseudo').value)||A.nom;$('pseudo').value=A.nom;garder();maj()};
  $('aform').onsubmit=e=>{e.preventDefault();if(ajouter($('acode').value))$('acode').value=''};
  $('copie').onclick=()=>{const ok=()=>note('Code copié.'),non=()=>note('Copie impossible ici : notez le code '+joli(moi)+'.');try{navigator.clipboard.writeText(joli(moi)).then(ok,non)}catch{non()}};
  // Lien d'invitation : adresse du jeu suivie de #ami=CODE. Sur téléphone, l'adresse est celle de la page qui porte le cadre
  const cadre=()=>{try{if(window.name=='jeu'&&parent.document)return parent}catch{}return window};
  function lien(){if(!PUB)return;const h=()=>{const W=cadre(),c=(/[#&]ami=([A-Za-z0-9-]{6,7})/.exec(W.location.hash)||[])[1]?.toUpperCase().replace('-','');if(!c)return;try{W.history.replaceState(null,'',W.location.pathname+W.location.search)}catch{}if(!CODE.test(c)||c==moi||estAmi(c))return;const p=()=>{if(document.body.classList.contains('attend'))return setTimeout(p,400);avis(`Le joueur ${joli(c)} vous invite à jouer`,[['Ajouter en ami',()=>{ajouter(c);ouvrir(true);note('Demande envoyée. Votre ami n’a plus qu’à l’accepter.')}],['Non merci',()=>{}]])};p()};h();try{cadre().addEventListener('hashchange',h)}catch{}}
  if($('inviteb'))$('inviteb').onclick=async()=>{const W=cadre(),u=W.location.origin+W.location.pathname.replace(/mobile\.html$/,'')+'#ami='+moi;try{if(E.tactile&&navigator.share){await navigator.share({title:'Dernier Cyclone',text:'Rejoins-moi sur Dernier Cyclone !',url:u});return}}catch(e){if(e?.name=='AbortError')return}try{await navigator.clipboard.writeText(u);avis('Lien copié. Envoyez-le à votre ami.')}catch{avis('Copie impossible ici : donnez plutôt votre code '+joli(moi)+'.')}};
  addEventListener('keydown',e=>{if(e.code=='Escape'&&!$('amis').hidden)ouvrir(false)});
  // Amis ajoutés quand la partie passait par un relais : on prévient avant toute liaison directe
  function prevenir(){if(document.body.classList.contains('attend')||E.enPartie())return setTimeout(prevenir,600);if(!A.dir)avis('Les parties entre amis se font maintenant en direct : vos amis pourront voir votre adresse internet.',[['D’accord',()=>{A.actif=A.dir=true;garder();room?.activer?.()}],['Plus tard',()=>{}]])}
  (async()=>{try{room=await window.claude?.use?.('room')||null}catch{room=null}if(!room&&PUB)try{room=(await import('./salle.js')).ouvrir({code:()=>moi,pris:()=>{if(double)moi=tirage();else{double=true;moi=tirage();A.amis=[]}g=null;sig='';maj();room.changer()}});if(A.dir)room.activer();else if(A.amis.length)prevenir()}catch(e){console.warn(e);room=null}if(!room){etat='non';maj();return}lien();const non=()=>{etat='non';room=null;salle=null;g=null;E.coupe?.();maj()};room.onPeers(()=>maj(),non);room.onConnection(c=>{etat=c?'ok':'attente';sig='';maj()});dire()})();
  setInterval(maj,500);
  return{jouer,maj,ouvrir,inviter,membres,chef,quitterG,entrer,moi:()=>moi,relie:()=>!!room&&room.connected(),nom,avis,room:()=>room}}
