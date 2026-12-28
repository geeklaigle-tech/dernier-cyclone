// Commandes : touches et boutons modifiables, manette (jeu et menus), noms des touches affichés à l'écran.
const $=i=>document.getElementById(i),el=(n,c,x)=>{const e=document.createElement(n);if(c)e.className=c;if(x!=null)e.textContent=x;return e},cl=(v,a,b)=>v<a?a:v>b?b:v;
// [identifiant, libellé, touche d'origine] ; la touche d'origine sert aussi de nom interne pour le jeu
export const CLAVIER=[
 ['Se déplacer',[['avancer','Avancer','KeyW'],['reculer','Reculer','KeyS'],['gauche','Aller à gauche','KeyA'],['droite','Aller à droite','KeyD'],['sauter','Sauter, déraper, monter en vol','Space'],['courir','Courir, vapeur, retenir son souffle','ShiftLeft'],['glisser','Glisser en pleine course','KeyQ']]],
 ['Combattre',[['tirer','Tirer, récolter','Mouse0'],['viser','Viser','Mouse2'],['recharger','Recharger, changer de matériau','KeyR'],['arme0','Outil','Digit1'],['arme1','Arme 1','Digit2'],['arme2','Arme 2','Digit3'],['arme3','Arme 3','Digit4'],['arme4','Arme 4','Digit5']]],
 ['Construire',[['mur','Mur','KeyF'],['rampe','Rampe, descendre en vol','KeyC'],['sol','Sol','KeyX']]],
 ['Objets',[['soin','Soin','KeyG'],['bouclier','Bouclier','KeyV'],['oursin','Oursin explosif','KeyT'],['geyser','Geyser','KeyB'],['inventaire','Inventaire','KeyI']]],
 ['Le reste',[['prendre','Ouvrir, prendre, monter à bord','KeyE'],['danser','Danser','KeyN'],['carte','Carte','key:m'],['pause','Pause','KeyP']]]];
export const MANETTE=[
 ['Combattre',[['tirer','Tirer, récolter, poser',7],['viser','Viser',6],['agir','Ouvrir, prendre ou recharger',2],['outil','Outil ou dernière arme',3],['prec','Arme précédente',4],['suiv','Arme suivante',5]]],
 ['Bouger et construire',[['sauter','Sauter, déraper, monter en vol',0],['courir','Courir, puis glisser. Vapeur, souffle',10],['construire','Construire, descendre en vol',1]]],
 ['Objets',[['soin','Soin',12],['bouclier','Bouclier',15],['oursin','Oursin explosif',13],['geyser','Geyser',14],['inventaire','Inventaire (ou maintenir Carte)',-1]]],
 ['Le reste',[['danser','Danser',11],['carte','Carte',8],['pause','Pause',9]]]];
const CK=CLAVIER.flatMap(g=>g[1]),CM=MANETTE.flatMap(g=>g[1]),LIB={clavier:Object.fromEntries(CK.map(a=>[a[0],a[1]])),manette:Object.fromEntries(CM.map(a=>[a[0],a[1]]))};
const DEF={clavier:Object.fromEntries(CK.map(a=>[a[0],a[2]])),manette:Object.fromEntries(CM.map(a=>[a[0],a[2]]))},CANON=Object.fromEntries(CK.map(a=>[a[0],a[2]=='key:m'?'KeyM':a[2]]));
// Même geste, du clavier vers la manette
const PAREIL={prendre:'agir',recharger:'agir',glisser:'courir',mur:'construire',rampe:'construire',sol:'construire'};
const NOMS={xbox:['A','B','X','Y','LB','RB','LT','RT','Affichage','Menu','Stick G','Stick D','↑','↓','←','→','Guide'],ps:['✕','○','□','△','L1','R1','L2','R2','Create','Options','L3','R3','↑','↓','←','→','PS'],nintendo:['B','A','Y','X','L','R','ZL','ZR','−','+','Stick G','Stick D','↑','↓','←','→','Home']};
const AZ={KeyQ:'A',KeyW:'Z',KeyA:'Q',KeyZ:'W',Semicolon:'M',KeyM:',',Comma:';',Period:':',Slash:'!',Quote:'Ù',BracketLeft:'^',BracketRight:'$',Backslash:'*',Minus:')',Equal:'=',Backquote:'²',IntlBackslash:'<'};
const FIXE={Space:'Espace',ShiftLeft:'Maj',ShiftRight:'Maj droite',Tab:'Tab',Enter:'Entrée',Backspace:'Retour',CapsLock:'Verr. maj',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Mouse0:'Clic gauche',Mouse1:'Molette',Mouse2:'Clic droit',Mouse3:'Souris 4',Mouse4:'Souris 5',Delete:'Suppr',Insert:'Inser',Home:'Début',End:'Fin',PageUp:'Page haut',PageDown:'Page bas',NumpadEnter:'Entrée pavé'};
export function init(E){const {isT,CALM}=E;let B={clavier:{...DEF.clavier},manette:{...DEF.manette}},LAB={},R={},mode='clavier',genre='xbox',cap=null,bloque=false,avale=false,index=-1,prev=[],branche=null;
  const P={x:0,z:0,run:false,tenu:false};
  try{const s=JSON.parse(localStorage.dernierCycloneTouches||'{}');for(const m of['clavier','manette'])for(const k in DEF[m])if(typeof s[m]?.[k]==typeof DEF[m][k]||s[m]?.[k]==='')B[m][k]=s[m][k];LAB=s.noms||{};if(s.clavier&&s.clavier.inventaire==null&&Object.keys(B.clavier).some(k=>k!='inventaire'&&B.clavier[k]=='KeyI'))B.clavier.inventaire=''}catch{}
  const garder=()=>{try{localStorage.dernierCycloneTouches=JSON.stringify({clavier:B.clavier,manette:B.manette,noms:LAB})}catch{}},relier=()=>{R={};for(const k in B.clavier)if(B.clavier[k])R[B.clavier[k]]=k};relier();
  const azerty=()=>LAB.KeyW?LAB.KeyW=='Z':LAB.KeyQ?LAB.KeyQ=='A':/^fr(?!-(CA|CH))/i.test(navigator.language||'fr');
  try{navigator.keyboard?.getLayoutMap?.().then(m=>{for(const [k,v] of m)if(/^(Key|Semi|Comma|Per|Sla|Quo|Bra|Backsl|Min|Equ|Backq|Intl)/.test(k))LAB[k]=v.toUpperCase();change()}).catch(()=>{})}catch{}
  function touche(c){if(!c)return'—';if(c=='key:m')return'M';if(FIXE[c])return FIXE[c];const d=/^Digit(\d)$/.exec(c),n=/^Numpad(.+)$/.exec(c);if(d)return d[1];if(n)return'Pavé '+({Add:'+',Subtract:'−',Multiply:'×',Divide:'÷',Decimal:'.'}[n[1]]||n[1]);if(LAB[c])return LAB[c];if(azerty()&&AZ[c])return AZ[c];return c.replace(/^Key/,'')}
  const bouton=n=>n===''||n==null||n<0?'—':NOMS[genre][n]||'Bouton '+n;
  // Nom à afficher pour une action, selon l'appareil en main
  const nom=k=>mode=='manette'?bouton(B.manette[k in B.manette?k:PAREIL[k]]):touche(B.clavier[k]);
  // Touche physique → nom interne ; les flèches et Tab restent toujours utilisables
  function canon(c,key){const a=R[c];if(a)return CANON[a];if((key=='m'||key=='M')&&B.clavier.carte=='key:m')return'KeyM';if(/^Arrow/.test(c))return c;if(c=='Tab')return'KeyM';return null}
  function change(){document.body.classList.toggle('pad',mode=='manette');E.change?.();dessiner()}
  function passer(m){if(mode==m)return;mode=m;if(m=='clavier'){P.x=P.z=0;P.run=P.tenu=false;viser(null)}change()}
  // ---------- Modifier une touche ----------
  const JAMAIS=/^(Escape|Meta|OS|Control|Alt|F\d|ContextMenu|PrintScreen|Pause|ScrollLock|NumLock)/;
  function note(t){const n=$('tnote');if(n)n.textContent=t}
  function finir(v){const {type,id}=cap,T=B[type];cap=null;if(v===undefined){note('');return dessiner()}const old=T[id],autre=Object.keys(T).find(k=>k!=id&&T[k]===v);T[id]=v;let t=LIB[type][id]+' : '+(type=='clavier'?touche(v):bouton(v));if(autre){T[autre]=old;t+=`. ${LIB[type][autre]} passe sur ${type=='clavier'?touche(old):bouton(old)}`}note(t);relier();garder();E.son?.('get');change()}
  function capter(type,id){cap={type,id};dessiner();note(type=='clavier'?'Appuyez sur une touche ou un bouton de souris. Échap annule.':'Appuyez sur un bouton de la manette. Échap annule.')}
  addEventListener('keydown',e=>{if(e.key?.length==1&&!e.ctrlKey&&!e.altKey&&!e.shiftKey&&!e.getModifierState?.('CapsLock')&&/^(Key|Semi|Comma|Per|Sla|Quo|Bra|Backsl|Min|Equ|Backq|Intl)/.test(e.code)){const v=e.key.toUpperCase();if(LAB[e.code]!=v){LAB[e.code]=v;garder();E.change?.()}}
    if(!cap)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(e.code=='Escape')return finir();if(cap.type!='clavier')return;if(JAMAIS.test(e.code)||!e.code)return note('Cette touche est réservée au navigateur. Choisissez-en une autre.');finir((e.key=='m'||e.key=='M')&&!R[e.code]?'key:m':e.code)},true);
  addEventListener('mousedown',e=>{avale=false;if(cap?.type!='clavier')return;e.preventDefault();e.stopImmediatePropagation();avale=true;finir('Mouse'+e.button)},true);
  for(const t of['click','auxclick','mouseup'])addEventListener(t,e=>{if(avale){e.preventDefault();e.stopImmediatePropagation()}},true);
  // ---------- Panneau ----------
  let onglet='jeu';
  function dessiner(){const box=$('touches');if(!box)return;for(const b of $('rtabs').children)b.setAttribute('aria-pressed',b.dataset.o==onglet);for(const v of document.querySelectorAll('#volets>[data-p]'))v.hidden=v.dataset.p!=onglet;box.hidden=!/clavier|manette/.test(onglet);if(box.hidden)return;const foc=document.activeElement?.dataset?.id,L=onglet=='clavier'?CLAVIER:MANETTE;$('padopt').hidden=onglet!='manette';
    $('padetat').textContent=onglet!='manette'?'Cliquez sur une touche pour la changer. Si elle sert déjà, les deux sont échangées.':bloque?'Votre navigateur bloque les manettes sur cette page. Essayez avec Chrome ou Edge sur ordinateur.':branche?`Manette connectée : ${branche}`:'Branchez une manette (USB ou Bluetooth), puis appuyez sur un de ses boutons.';
    $('rows').replaceChildren(...L.map(([t,A])=>{const s=el('section');s.append(el('h3','',t),...A.map(([id,l])=>{const d=el('div','tc'),b=el('button','',cap?.id==id?'Appuyez…':onglet=='clavier'?touche(B.clavier[id]):bouton(B.manette[id]));b.dataset.id=id;b.setAttribute('aria-label',`${l} : ${b.textContent}. Modifier`);if(cap?.id==id)b.className='att';b.onclick=()=>capter(onglet,id);d.append(el('span','',l),b);return d}));return s}));if(foc)$('rows').querySelector(`[data-id="${foc}"]`)?.focus({preventScroll:true});if(foc&&mode=='manette')viser($('rows').querySelector(`[data-id="${foc}"]`))}
  function aller(o){cap=null;onglet=o;note('');dessiner()}
  for(const b of $('rtabs').children)b.onclick=()=>aller(b.dataset.o);if(!isT){$('tdef').onclick=()=>{B[onglet]={...DEF[onglet]};cap=null;relier();garder();note('Commandes d’origine rétablies');change()}}
  // ---------- Manette ----------
  const zone=(x,y,z)=>{const l=Math.hypot(x,y);if(l<z)return[0,0,0];const k=Math.min(1,(l-z)/(.97-z));return[x/l*k,y/l*k,k]};
  function vib(f,ms){if(mode!='manette'||index<0||!$('vibr').checked)return;try{navigator.getGamepads()[index]?.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:cl(f,0,1),weakMagnitude:cl(f*.8,0,1)})?.catch?.(()=>{})}catch{}}
  let plein=0,rep=0,dirP='',vise=null;
  // Menus : l'élément visé est encadré, la croix ou le stick vont vers le plus proche dans la direction demandée
  const cadre=e=>e.closest('label')||e;
  function viser(e){document.querySelectorAll('.pf').forEach(q=>q.classList.remove('pf'));vise=e;if(e){cadre(e).classList.add('pf');e.focus({preventScroll:true});cadre(e).scrollIntoView({block:'nearest',inline:'nearest',behavior:CALM?'auto':'smooth'})}}
  const vu=e=>!e.disabled&&cadre(e).getClientRects().length&&getComputedStyle(e).visibility!='hidden';
  const enJeu=()=>E.playing()&&!E.sac(),liste=()=>[...(E.sac()?[$('sac')]:!$('regl').hidden?[$('regl')]:!$('amis').hidden?[$('amis')]:!$('choix').hidden?[$('choix')]:!$('rangs').hidden?[$('rangs')]:!$('offre').hidden?[$('offre')]:[$('nav'),$('menu'),$('shop')].filter(e=>!e.hidden)).flatMap(z=>[...z.querySelectorAll('button,input')])].filter(vu);
  let der=null;function sur(){if(vise&&document.contains(vise)&&vu(vise)&&liste().includes(vise)){der=cadre(vise).getBoundingClientRect();return vise}const L=liste(),foc=document.activeElement;if(L.includes(foc)){viser(foc);return foc}let b=null,m=1e9;if(der&&vise)for(const e of L){const r=cadre(e).getBoundingClientRect(),d=Math.hypot(r.left-der.left,r.top-der.top);if(d<m){m=d;b=e}}b=['regl','amis','choix','rangs','offre'].some(i=>!$(i).hidden)&&!(m<200)?L[0]:b&&m<200?b:L.find(e=>e.id=='play')||L.find(e=>e.classList.contains('sel'))||L.find(e=>e.closest('#goods,#track,#info'))||L[0];viser(b||null);return b}
  function bouger(dx,dy){const c=sur();if(!c)return;if(c.type=='range'&&dx){const s=+c.step||1;c.value=+c.value+dx*s*Math.max(1,Math.round((c.max-c.min)/s/20));for(const t of['input','change'])c.dispatchEvent(new Event(t,{bubbles:true}));return}
    const a=cadre(c).getBoundingClientRect(),ax=(a.left+a.right)/2,ay=(a.top+a.bottom)/2;let b=null,m=1e9;for(const e of liste()){if(e===c)continue;const r=cadre(e).getBoundingClientRect(),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2,av=dx?(dx>0?r.left-a.right:a.left-r.right):(dy>0?r.top-a.bottom:a.top-r.bottom);if((dx?(x-ax)*dx:(y-ay)*dy)<4||av<-Math.min(dx?a.width:a.height,dx?r.width:r.height)*.5)continue;const tr=dx?Math.max(0,Math.max(a.top,r.top)-Math.min(a.bottom,r.bottom)):Math.max(0,Math.max(a.left,r.left)-Math.min(a.right,r.right)),s=Math.max(0,av)+tr*2.5+Math.abs(dx?y-ay:x-ax)*.12;if(s<m){m=s;b=e}}if(b){viser(b);E.son?.('ui')}}
  function menuBouton(i){if(E.sac()&&(i==1||i==8||i==9||i==B.manette.inventaire))return E.fermerSac();const reg=!$('regl').hidden,shop=!$('shop').hidden;if(i==0){const e=sur();if(e){e.click();if(e.closest('#rows'))return;setTimeout(()=>mode=='manette'&&!enJeu()&&sur(),40)}}
    else if(i==1){if(reg)$('regx').click();else if(!$('amis').hidden)$('amx').click();else if(!$('choix').hidden)$('chox').click();else if(!$('rangs').hidden)$('ranx').click();else if(!$('offre').hidden)$('offx').click();else if(shop){if(!E.retour?.())E.view('play')}else if(E.enPause())$('play').click();setTimeout(()=>mode=='manette'&&!E.playing()&&sur(),40)}
    else if(i==9&&E.enPause()&&!reg)$('play').click();
    else if(i==4||i==5){const L=reg?[...$('rtabs').children].filter(b=>!b.hidden):$('nav').hidden||!$('amis').hidden||!$('choix').hidden||!$('rangs').hidden||!$('offre').hidden?[]:[...$('nav').querySelectorAll('[data-v]')],k=L.findIndex(b=>reg?b.getAttribute('aria-pressed')=='true':b.classList.contains('on'));const q=L[k+(i==5?1:-1)];if(q){q.click();viser(q)}}
    else if(i==12)bouger(0,-1);else if(i==13)bouger(0,1);else if(i==14)bouger(-1,0);else if(i==15)bouger(1,0)}
  function tick(dt){let L=[];try{L=[...(navigator.getGamepads?.()||[])].filter(g=>g&&g.connected)}catch{if(!bloque){bloque=true;dessiner()}}
    let g=L.find(q=>q.index==index);const actif=q=>q.buttons.some(b=>b.pressed)||q.mapping=='standard'&&q.axes.slice(0,4).some(v=>Math.abs(v)>.55&&Math.abs(v)<=1);for(const q of L)if(q!==g&&actif(q)){g=q;break}
    if(!g){if(index>=0){index=-1;branche=null;prev=[];if(mode=='manette'){if(E.playing())E.perdue();passer('clavier')}dessiner()}return}
    if(g.index!=index){index=g.index;const id=g.id;genre=/054c|sony|dualshock|dualsense|playstation|ps[345]/i.test(id)?'ps':/057e|nintendo|switch|joy-con/i.test(id)?'nintendo':'xbox';branche=id.replace(/\s*\((?:standard|vendor|xinput)[^)]*\)/ig,'').replace(/\s*\([^)]*(?:vendor|product)[^)]*\)/ig,'').trim()||'manette';prev=g.buttons.map(()=>false);dessiner()}
    if(mode!='manette'&&actif(g))passer('manette');if(mode!='manette')return;
    const now=g.buttons.map((b,i)=>b.pressed&&!(i==6||i==7)||b.value>(prev[i]?.25:.4)),jeu=enJeu();
    for(let i=0;i<now.length;i++){if(now[i]==!!prev[i])continue;prev[i]=now[i];if(cap){if(now[i]&&cap.type=='manette'){finir(i);if(vise&&!document.contains(vise))viser(null)}continue}const a=Object.keys(B.manette).find(k=>B.manette[k]===i);if(jeu){if(a){if(a=='courir')P.tenu=now[i];E.jouer(a,now[i])}}else if(now[i])menuBouton(i);else if(a)E.jouer(a,false);if(jeu!=enJeu())break}
    const [x,y]=zone(g.axes[0]||0,g.axes[1]||0,.17),[u,v,m]=zone(g.axes[2]||0,g.axes[3]||0,.12);
    if(enJeu()){P.x=x;P.z=y;if(Math.hypot(x,y)<.35&&!E.bord()||y>.35)P.run=false;plein=m>.94?Math.min(1,plein+dt*2.6):0;if(m){const c=m**1.9*(1+.55*plein)/m,s=+$('psens').value;E.regard(u*c*3.1*s*dt,v*c*2.1*s*dt)}if(E.carte())E.curseur((x+u)*520*dt,(y+v)*520*dt);if(vise)viser(null);return}
    P.x=P.z=0;P.run=false;if(cap)return;if(Math.abs(v)>.2){let e=sur();while(e&&!(e.scrollHeight>e.clientHeight+4&&/auto|scroll/.test(getComputedStyle(e).overflowY)))e=e.parentElement;e?.scrollBy(0,v*1100*dt)}
    const tr=now[12]?'h':now[13]?'b':now[14]?'g':now[15]?'d':'',st=Math.hypot(x,y)>.5?Math.abs(x)>Math.abs(y)?x>0?'d':'g':y>0?'b':'h':'',d=tr||st;if(!d){dirP='';return}if(d!=dirP){dirP=d;rep=.4;if(st&&!tr)pas(d)}else if((rep-=dt)<0){rep=.11;pas(d)}}
  const pas=d=>bouger(d=='d'?1:d=='g'?-1:0,d=='b'?1:d=='h'?-1:0);
  for(const t of['gamepadconnected','gamepaddisconnected'])addEventListener(t,()=>dessiner());
  addEventListener('keydown',e=>{if(!e.isTrusted||!/^(Escape)$/.test(e.code))passer('clavier')});addEventListener('mousemove',e=>{if(Math.abs(e.movementX)+Math.abs(e.movementY)>3)passer('clavier')});addEventListener('mousedown',()=>passer('clavier'));
  return{canon,nom,sur,P,tick,vib,aller,dessiner,mode:()=>mode,capture:()=>!!cap,annuler:()=>{cap=null},B,touche}}
