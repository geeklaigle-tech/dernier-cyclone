// Salon de jeu du site public. Même interface que le salon de Claude (presence, peers, join…), voir reseau.js.
// Les navigateurs des amis se relient en WebRTC, toujours à travers un serveur relais (TURN) : personne ne voit l'adresse internet des autres.
// Sans relais, pas de liaison : on ne se rabat jamais sur un lien direct. Un serveur de rendez-vous public met les amis en contact.
// Messages au format PeerJS (OFFER, ANSWER, CANDIDATE). Une demande d'ami est une proposition de connexion laissée sans réponse, le pseudo dans « metadata ».
// On ne répond, donc on ne se relie, qu'à un ami réciproque ou à un membre de son groupe.
const PRE='dernier-cyclone-',CODE=/^[A-HJ-NP-Z2-9]{6}$/,RDV=()=>window.__rdv||'wss://0.peerjs.com/peerjs?key=peerjs',MAXT=9000;
const ICE=()=>({iceServers:window.__relais||[{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478','turn:eu-0.turn.peerjs.com:3478?transport=tcp'],username:'peerjs',credential:'peerjsp'}],iceTransportPolicy:'relay'});
// Seconde barrière : seules les adresses du relais sortent, sans l'adresse d'origine que certains navigateurs y joignent
const anonyme=g=>/ typ relay/.test(g.candidate)?{...g,candidate:g.candidate.replace(/ raddr \S+/,' raddr 0.0.0.0').replace(/ rport \d+/,' rport 0')}:null,sansAdresse=s=>s.replace(/^a=candidate:.*\r?\n/gm,'').replace(/^c=IN IP[46] .*$/gm,'c=IN IP4 0.0.0.0').replace(/^a=rtcp:.*\r?\n/gm,'');
const hasard=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>(b&31).toString(32)).join('');
export function ouvrir({code,pris}){
  const MOI='s'+hasard(12),ici=()=>performance.now(),salles=new Map(),liens=new Map(),loin=new Map(),toqueurs=new Map(),essais=new Map(),appels=new Map(),ecoute=new Set();
  let ws=null,wsOk=false,battu=0,panne=-1e9,actif=false,attente=1000,minuteur=0,etat=false,intro=new Set(),dernier='',jeton='';
  try{jeton=sessionStorage.cycloneJeton||(sessionStorage.cycloneJeton=hasard(16))}catch{jeton=hasard(16)}
  // Un autre onglet de ce navigateur tient-il déjà ce code ?
  let bc=null,pose=-1e9;try{bc=new BroadcastChannel('dernier-cyclone');bc.onmessage=({data:d})=>{if(d?.q==code()&&wsOk)bc.postMessage({r:d.q});else if(d?.r==code()&&ici()-pose<8000){pose=-1e9;prendre()}}}catch{}
  // ---------- Rendez-vous ----------
  let vu='';
  const libre=c=>new Promise(r=>{if(!bc||vu==c)return r();pose=ici();bc.postMessage({q:c});setTimeout(r,180)}),prendre=()=>{jeton=hasard(16);try{sessionStorage.cycloneJeton=jeton}catch{}pris()};
  let demande=false;async function appeler(){if(!actif||ws||minuteur||demande)return;const c=code();demande=true;await libre(c);demande=false;if(code()!=c||ws)return ws?0:appeler();vu=c;let s;try{s=new WebSocket(`${RDV()}&id=${PRE+c}&token=${jeton}&version=1.5.5`)}catch{return plusTard()}ws=s;const garde=setTimeout(()=>{if(!wsOk&&ws===s)s.close()},12000);
    s.onmessage=e=>{if(ws!==s)return;let m;try{m=JSON.parse(e.data)}catch{return}if(m.type=='OPEN'){clearTimeout(garde);wsOk=true;attente=1000;essais.clear();dire()}
      else if(m.type=='ID-TAKEN'){pose=ici();bc?.postMessage({q:c});attente=Math.max(attente,4000);s.close()}
      else if(typeof m.src=='string'&&m.src.startsWith(PRE)){const q=m.src.slice(PRE.length);if(!CODE.test(q)||q==c)return;if(m.type=='EXPIRE'){const k=essais.get(q);if(k)k.n=9}else if(m.payload&&typeof m.payload=='object'&&typeof m.payload.connectionId=='string')courrier(q,m.type,m.payload)}};
    s.onclose=()=>{clearTimeout(garde);if(ws===s){ws=null;wsOk=false;dire();plusTard()}};s.onerror=()=>{}}
  function plusTard(){if(minuteur)return;minuteur=setTimeout(()=>{minuteur=0;appeler()},attente*(.8+Math.random()*.4));attente=Math.min(attente*2,30000)}
  const poster=(c,type,p)=>{if(wsOk&&ws.readyState==1)try{ws.send(JSON.stringify({type,payload:p,dst:PRE+c}))}catch{}};
  const lobby=()=>salles.get('lobby').moi,amis=()=>new Set(Array.isArray(lobby().f)?lobby().f:[]),chef=()=>lobby().g||null;
  const permis=c=>amis().has(c)||intro.has(c);
  // Rien n'est cherché sur le réseau (ni adresse, ni relais) tant que l'ami n'a pas répondu.
  // La même proposition est répétée : un ami lent à charger peut répondre à n'importe laquelle.
  const oublier=c=>{const L=appels.get(c);if(L){appels.delete(c);try{L.pc.close()}catch{}}};
  async function toquer(c){const k=essais.get(c)||{n:0,t:-1e9};k.t=ici();k.n++;essais.set(c,k);let L=appels.get(c);if(!L||ici()-L.ne>180000){oublier(c);L=preparer(c,'dc_'+hasard(11));appels.set(c,L);try{L.offre=await L.pc.createOffer()}catch{return oublier(c)}if(appels.get(c)!==L)return}if(!L.offre)return;L.envoi=ici();const l=lobby();
    poster(c,'OFFER',{sdp:{type:'offer',sdp:sansAdresse(L.offre.sdp)},type:'data',connectionId:L.appel,metadata:{n:String(l.n||'').slice(0,14),k:l.k,l:l.l,v:l.v,a:amis().has(c)?1:0},label:L.appel,reliable:true,serialization:'json'})}
  function courrier(c,type,p){const id=p.connectionId,sdp=p.sdp?.sdp,bon=typeof sdp=='string'&&sdp.length<2e4;let L=liens.get(c);
    if(type=='OFFER'&&bon){const m=p.metadata&&typeof p.metadata=='object'?p.metadata:{};
      if(!permis(c)){if(m.a&&(toqueurs.has(c)||toqueurs.size<20)){toqueurs.set(c,{T:ici(),peer:'d'+c,p:{c,n:String(m.n||'').slice(0,14),k:m.k,l:m.l,v:m.v,f:[code()],s:'salon'}});maj()}return}
      toqueurs.delete(c);if(L){if(L.appel==id){if(!L.ouvert&&L.reponse)poster(c,'ANSWER',L.reponse);return}if(L.ouvert&&ici()-L.recu<3500)return;fermer(c)}
      // Deux propositions croisées : celle du plus petit code l'emporte, même si la réponse arrive tard
      const M=appels.get(c);if(code()<c){if(M&&ici()-(M.envoi||M.ne)<3500)return}else oublier(c);
      L=preparer(c,id);liens.set(c,L);const N=L;N.pc.setRemoteDescription({type:'offer',sdp}).then(()=>N.pc.setLocalDescription()).then(()=>{N.reponse={sdp:{type:'answer',sdp:sansAdresse(N.pc.localDescription.sdp)},type:'data',connectionId:id};poster(c,'ANSWER',N.reponse);N.dite=true;for(const g of N.mes.splice(0))candidat(N,g);glaces(N)}).catch(()=>rompre(N))}
    else if(type=='ANSWER'&&bon){const N=appels.get(c);if(!N||N.appel!=id||!permis(c)||L?.ouvert)return;if(L)fermer(c);appels.delete(c);N.ne=ici();N.dite=true;liens.set(c,N);N.pc.setLocalDescription(N.offre).then(()=>N.pc.setRemoteDescription({type:'answer',sdp})).then(()=>glaces(N)).catch(()=>rompre(N))}
    else if(type=='CANDIDATE'&&L?.appel==id&&p.candidate&&L.file.length<60){L.file.push(p.candidate);if(L.pc.remoteDescription)glaces(L)}}
  const candidat=(L,g)=>poster(L.c,'CANDIDATE',{candidate:g,type:'data',connectionId:L.appel});
  const glaces=L=>{for(const g of L.file.splice(0))L.pc.addIceCandidate(g).catch(()=>{})};
  // ---------- Liens directs : une voie sûre pour les nouvelles, une voie rapide pour les positions ----------
  function preparer(c,appel){const pc=new RTCPeerConnection(ICE()),L={c,id:null,pc,appel,file:[],mes:[],dite:false,ne:ici(),recu:ici(),dit:0,ouvert:false,voisins:new Set(),p:new Map()};
    L.sur=pc.createDataChannel('sur',{negotiated:true,id:0});L.vif=pc.createDataChannel('vif',{negotiated:true,id:1,ordered:false,maxRetransmits:0});
    pc.onicecandidate=e=>{if(!e.candidate?.candidate||liens.get(c)!==L)return;const g=anonyme(e.candidate.toJSON());if(!g)return;L.relais=true;L.dite?candidat(L,g):L.mes.push(g)};pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState=='complete'&&liens.get(c)===L&&!L.relais){panne=ici();rompre(L);maj()}};pc.onconnectionstatechange=()=>{if(pc.connectionState=='failed')rompre(L)};
    L.sur.onopen=()=>dit(L,{k:'i',id:MOI});L.sur.onclose=()=>rompre(L);
    L.sur.onmessage=L.vif.onmessage=e=>{if(liens.get(c)!==L||typeof e.data!='string'||e.data.length>MAXT)return;L.recu=ici();let m;try{m=JSON.parse(e.data)}catch{return}if(!m||typeof m!='object')return;if(L.ouvert)lire(L,m);else if(m.k=='i'&&typeof m.id=='string'&&/^s[0-9a-v]{12}$/.test(m.id)&&m.id!=MOI)ouvert(L,m.id)};return L}
  function ouvert(L,id){panne=-1e9;L.id=id;L.ouvert=true;oublier(L.c);essais.delete(L.c);loin.delete(id);for(const [n,s] of salles)dit(L,{k:'p',s:n,v:s.moi});annoncer();maj()}
  function dit(L,m,vif){const d=vif&&L.vif.readyState=='open'?L.vif:L.sur;if(d.readyState!='open'||vif&&d.bufferedAmount>65536)return;try{d.send(typeof m=='string'?m:JSON.stringify(m));L.dit=ici()}catch{}}
  const tous=(m,vif)=>{const j=JSON.stringify(m);for(const L of liens.values())if(L.ouvert)dit(L,j,vif)};
  function fermer(c){const L=liens.get(c);if(!L)return;liens.delete(c);try{L.pc.onconnectionstatechange=L.sur.onclose=null;L.pc.close()}catch{}
    if(L.ouvert){for(const q of groupe())if(q!==L)dit(q,{k:'b',de:L.id});annoncer()}if(c==chef())loin.clear();maj()}
  const rompre=L=>{if(liens.get(L.c)===L)fermer(L.c)};
  // Mon groupe, si j'en suis le chef : je présente les membres entre eux et je relaie tant qu'ils n'ont pas de lien direct
  const groupe=()=>chef()&&chef()==code()?[...liens.values()].filter(L=>L.ouvert&&L.p.get('lobby')?.g==code()).slice(0,8):[];
  function annoncer(){dernier=''}
  function relayer(L,m,vif){const G=groupe();if(!G.includes(L))return;const j=JSON.stringify({...m,de:L.id});for(const q of G)if(q!==L&&!q.voisins.has(L.id))dit(q,j,vif)}
  const propre=(v,c)=>({...v,c});
  function ranger(P,s,v){const o=P.get(s);if(o?.p&&v.p&&v.p.g===o.p.g&&!(v.p.n>o.p.n))v={...v,p:o.p};P.set(s,v)}
  function vite(P,s,p){const o=P.get(s);if(!o||!p||typeof p!='object'||o.p&&o.p.g===p.g&&!(p.n>o.p.n)||o.fini===p.g)return false;P.set(s,{...o,p});return true}
  function lire(L,m){let P=L.p,de=null;if(m.de!=null){if(L.c!=chef()||L.c==code()||typeof m.de!='string')return;for(const q of liens.values())if(q.ouvert&&q.id==m.de)return;if(m.k=='b'){if(loin.delete(m.de))maj();return}de=loin.get(m.de);if(!de){if(loin.size>8||m.de==MOI||m.k!='p')return;loin.set(m.de,de={id:m.de,p:new Map()})}P=de.p}
    const s=typeof m.s=='string'?m.s.slice(0,20):'';
    if(m.k=='v'){if(vite(P,s,m.p)){if(!de)relayer(L,m,true);maj(s)}}
    else if(m.k=='p'){if(!s||!m.v||typeof m.v!='object'||P.size>4&&!P.has(s))return;let v=m.v;if(s=='lobby'&&!de)v=propre(v,L.c);const o=P.get(s);if(v.p===undefined&&o?.p)v={...v,fini:o.p.g};ranger(P,s,v);const nouveau=s=='lobby'&&!de&&o?.g!==v.g;if(nouveau){annoncer();if(groupe().includes(L))for(const q of groupe())if(q!==L)for(const [n,w] of q.p)dit(L,{k:'p',s:n,v:w,de:q.id})}
      if(!de)relayer(L,{k:'p',s,v});maj(s)}
    else if(m.k=='x'){P.delete(s);if(!de)relayer(L,m);maj(s)}
    else if(m.k=='l'&&Array.isArray(m.L)&&!de)L.voisins=new Set(m.L.slice(0,64));
    else if(m.k=='m'&&!de&&L.c==chef()&&Array.isArray(m.L)){const N=new Set(m.L.filter(c=>CODE.test(c)&&c!=code()).slice(0,4));for(const c of N)if(!intro.has(c))essais.delete(c);intro=N}
    else if(m.k=='fin')rompre(L)}
  // ---------- Suivi ----------
  function battre(){const t=ici();if(!actif)return;if(!ws&&!minuteur)appeler();
    if(wsOk&&t-battu>5000){battu=t;try{ws.send('{"type":"HEARTBEAT"}')}catch{}}
    if(!chef())intro.clear();const A=amis(),G=chef()==code()?new Set(groupe().map(L=>L.c)):intro;
    // Un ami qui arrive appelle de lui-même : inutile d'insister auprès des absents
    let essai=0;for(const c of new Set([...G,...A])){if(!wsOk||essai>3||c==code()||liens.has(c)||!CODE.test(c))continue;const k=essais.get(c);if(!k||t-k.t>(k.n<4?2500:G.has(c)?6000:30000+(c.charCodeAt(5)%7)*1000)){essai++;toquer(c)}}
    for(const [c,L] of [...appels])if(t-L.ne>200000||!permis(c))oublier(c);
    for(const L of [...liens.values()]){if(!L.ouvert){if(t-L.ne>15000){if(!L.relais)panne=t;rompre(L);maj()}continue}if(t-L.recu>12000||L.sur.readyState!='open'){rompre(L);continue}if(t-L.dit>1500)dit(L,'{"k":"h"}');
      const q=L.p.get('lobby');if(q&&!(A.has(L.c)&&(q.f||[]).includes(code()))&&!G.has(L.c)&&!intro.has(L.c)&&L.c!=chef()){L.seul=(L.seul||0)+1;if(L.seul>12)fermer(L.c)}else L.seul=0}
    let ch=false;for(const [c,q] of toqueurs)if(t-q.T>80000||permis(c)){toqueurs.delete(c);ch=true}if(ch)maj();
    // Voisins directs et membres du groupe
    const V=[...liens.values()].filter(L=>L.ouvert).map(L=>L.id),M=groupe().map(L=>L.c),j=JSON.stringify([V,M,chef()]);if(j!=dernier){dernier=j;tous({k:'l',L:V});for(const L of groupe())dit(L,{k:'m',L:M.filter(c=>c!=L.c)})}
    dire()}
  // Relié : le rendez-vous répond, ou un ami vient de parler
  const relie=()=>{const t=ici();if(navigator.onLine===false)return false;for(const L of liens.values())if(L.ouvert&&t-L.recu<6000)return true;return wsOk};
  function dire(){const r=relie();if(r==etat)return;etat=r;for(const f of ecoute)f(r)}
  function maj(n){for(const [k,s] of salles)if(n==null||n==k){s.vue=null;for(const f of s.f)f(s.r.peers(),{})}}
  function salle(nom){if(salles.has(nom))return salles.get(nom).r;const S={moi:{},f:new Set(),vue:null,r:null};salles.set(nom,S);const fiche=(peer,p,moi=false)=>Object.freeze({peer,isMe:moi,sameTab:moi,kind:'viewer',presence:p});let morte=false;
    S.r={connected:relie,panne:()=>ici()-panne<45000,peers(){if(S.vue)return S.vue;const R=[fiche(MOI,S.moi,true)];for(const L of liens.values())if(L.ouvert&&L.p.has(nom))R.push(fiche(L.id,L.p.get(nom)));for(const q of loin.values())if(q.p.has(nom)&&!R.some(r=>r.peer==q.id))R.push(fiche(q.id,q.p.get(nom)));if(nom=='lobby')for(const q of toqueurs.values())R.push(fiche(q.peer,q.p));return S.vue=Object.freeze(R)},
      async presence(u){if(morte)throw{code:'closed'};const v={...S.moi};for(const k in u)if(u[k]===null)delete v[k];else v[k]=u[k];const seul=u.p&&Object.keys(u).length==1&&S.moi.p?.g===u.p.g;S.moi=v;S.vue=null;tous(seul?{k:'v',s:nom,p:u.p}:{k:'p',s:nom,v},seul)},
      onPeers(f){S.f.add(f);Promise.resolve().then(()=>f(S.r.peers(),{}));return()=>S.f.delete(f)},onConnection(f){ecoute.add(f);f(relie());return()=>ecoute.delete(f)},
      async join(n){return salle(n)},async leave(){if(nom=='lobby')return;morte=true;salles.delete(nom);tous({k:'x',s:nom})},
      // Rien ne part tant que le joueur n'a ni ami ni ouvert le panneau
      activer(){if(!actif){actif=true;appeler()}},changer(){const s=ws;ws=null;wsOk=false;s?.close();for(const c of [...appels.keys()])oublier(c);for(const c of [...liens.keys()])fermer(c);attente=300;clearTimeout(minuteur);minuteur=0;appeler();dire()}};
    if(nom!='lobby')tous({k:'p',s:nom,v:{}});return S.r}
  setInterval(battre,500);
  // Retour sur la page ou du réseau : l'ancienne connexion est peut-être morte sans le dire
  let cache=0;const refaire=()=>{if(!actif)return;attente=500;const s=ws;ws=null;wsOk=false;if(s){s.onclose=null;s.close()}clearTimeout(minuteur);minuteur=0;appeler()};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cache=ici();else if(!ws||ici()-cache>60000)refaire()});addEventListener('online',refaire);
  addEventListener('pagehide',()=>{tous({k:'fin'});for(const c of [...liens.keys()])fermer(c);const s=ws;ws=null;wsOk=false;s?.close()});
  const r=salle('lobby');r.debug={liens,loin,toqueurs,get ws(){return ws},relie};return r}
