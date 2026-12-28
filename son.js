// Son de Dernier Cyclone : musique adaptative composée pour le jeu, ambiance et effets synthétisés ; les danses ont chacune leur morceau.
let ac,out,lim_,mus,amb,sfx,rev,noise,flt,L={},A={};
export const live={bar:0,mode:'menu'};
const R=Math.random,rr=(a,b)=>a+R()*(b-a),hz=m=>440*2**((m-69)/12);
const gain=(v,to)=>{const g=ac.createGain();g.gain.value=v;if(to)g.connect(to);return g};
const to=(p,v,s=.4)=>p.setTargetAtTime(v,ac.currentTime,s);

export function start(){
  if(ac){if(ac.state=='suspended')ac.resume();return}
  try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch{return}
  const sr=ac.sampleRate;noise=ac.createBuffer(1,sr*5,sr);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1;
  const lim=ac.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=8;lim.attack.value=.004;lim.release.value=.2;out=gain(.7,ac.destination);lim.connect(out);
  const ir=ac.createBuffer(2,sr*1.9,sr);for(let c=0;c<2;c++){const b=ir.getChannelData(c);for(let i=0;i<b.length;i++)b[i]=(R()*2-1)*(1-i/b.length)**3}
  lim_=lim;rev=ac.createConvolver();rev.buffer=ir;rev.connect(gain(.5,lim));
  flt=ac.createBiquadFilter();flt.type='lowpass';flt.frequency.value=16000;mus=gain(0,flt);flt.connect(lim);flt.connect(gain(.35,rev));
  amb=gain(0,lim);sfx=gain(0,lim);sfx.connect(gain(.16,rev));
  for(const k of ['pad','arp','lead','bass','perc','drum'])L[k]={g:gain(0,mus),v:0};
  // Nappes d'ambiance : bruit filtré, modulé lentement
  const bed=(type,f,q,rate,depth)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),m=gain(1-depth),g=gain(0,amb),o=ac.createOscillator();s.buffer=noise;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;o.frequency.value=rate;o.connect(gain(depth,m.gain));s.connect(b).connect(m).connect(g);s.start(0,R()*4);o.start();return{b,g:g.gain}};
  A={wind:bed('bandpass',420,.7,.11,.35),sea:bed('lowpass',620,.3,.13,.45),surf:bed('highpass',2600,.3,.13,.7),storm:bed('lowpass',170,.8,.31,.25),ash:bed('bandpass',1100,.5,.7,.4)};
  setInterval(()=>{sched()},90);
}
export const pauseAll=h=>{if(ac)h?ac.suspend():ac.resume()};

// ---------- Instruments ----------
function tone(dst,type,f,t,a,d,g,f2,fc){const o=ac.createOscillator(),e=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+a+d);e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(g,t+a);e.gain.exponentialRampToValueAtTime(.0001,t+a+d);let n=o;if(fc){const b=ac.createBiquadFilter();b.type='lowpass';b.frequency.value=fc;o.connect(b);n=b}n.connect(e);e.connect(dst);o.start(t);o.stop(t+a+d+.02);return o}
function hiss(dst,type,f,t,d,g,f2,q=.7,a=.002){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),e=ac.createGain();s.buffer=noise;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(g,t+a);e.gain.exponentialRampToValueAtTime(.0001,t+a+d);s.connect(b).connect(e).connect(dst);s.start(t,R()*4);s.stop(t+a+d+.02)}
const marimba=(m,t,g)=>{tone(L.arp.g,'sine',hz(m),t,.003,.45,g);tone(L.arp.g,'sine',hz(m)*3.98,t,.002,.09,g*.3)};
function squeeze(m,t,d,g){for(const c of [.997,1.004]){const o=ac.createOscillator(),e=ac.createGain(),b=ac.createBiquadFilter();o.type='sawtooth';o.frequency.value=hz(m)*c;b.type='lowpass';b.frequency.value=1500;e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(g,t+.05);e.gain.setValueAtTime(g*.85,t+Math.max(.06,d-.08));e.gain.linearRampToValueAtTime(.0001,t+d);o.connect(b).connect(e).connect(L.lead.g);o.start(t);o.stop(t+d+.02)}}
function pad(ns,t,d){for(const m of ns)for(const c of [.996,1.003]){const o=ac.createOscillator(),e=ac.createGain(),b=ac.createBiquadFilter();o.type='sawtooth';o.frequency.value=hz(m)*c;b.type='lowpass';b.frequency.setValueAtTime(420,t);b.frequency.linearRampToValueAtTime(820,t+d*.5);b.frequency.linearRampToValueAtTime(420,t+d*1.2);e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(.035,t+d*.35);e.gain.linearRampToValueAtTime(.0001,t+d*1.25);o.connect(b).connect(e).connect(L.pad.g);o.start(t);o.stop(t+d*1.3)}}

// ---------- Composition : ré dorien, 6/8, deux phrases de 8 mesures (0 = silence) ----------
const CH=[[[50,57,62,65],[48,55,60,64],[43,55,59,62],[50,57,62,65],[41,57,60,65],[48,55,60,67],[43,55,59,62],[45,57,61,64]],
          [[46,58,62,65],[41,57,60,65],[48,55,60,64],[50,57,62,65],[46,58,62,65],[43,55,58,62],[45,57,62,64],[45,57,61,64]]];
const TU=[[74,0,77,81,0,79, 76,0,0,72,0,76, 74,0,79,83,0,81, 77,0,76,74,0,0, 81,0,84,81,0,77, 79,0,76,79,0,0, 83,0,81,79,0,74, 76,0,73,76,0,0],
          [77,0,0,74,70,74, 72,0,77,81,0,0, 79,0,76,72,0,74, 77,76,74,69,0,0, 70,0,74,77,0,79, 82,0,79,74,0,0, 76,0,77,76,0,74, 73,0,0,69,0,0]];
const MIX={menu:{pad:.9,arp:.5,lead:.5,bass:.35,perc:0,drum:0,bpm:76},calme:{pad:1,arp:.65,lead:.45,bass:.5,perc:.15,drum:0,bpm:80},tension:{pad:.8,arp:.5,lead:0,bass:.6,perc:.5,drum:.3,bpm:92},combat:{pad:.5,arp:.6,lead:.35,bass:.8,perc:.8,drum:.85,bpm:104},final:{pad:.7,arp:.75,lead:.6,bass:.9,perc:.9,drum:1,bpm:112},muet:{pad:0,arp:0,lead:0,bass:0,perc:0,drum:0,bpm:76}};
let n=0,nt=0,bpm=76,want='menu',mode='menu',hold=0;
function sched(){if(ac.state!='running')return;const now=ac.currentTime;if(want=='muet'){n=0;nt=0;live.mode=mode='muet';return}if(nt<now-.2)nt=now+.06;
  while(nt<now+.32){
    if(n%6==0){mode=nt<hold?'muet':want;live.mode=mode;live.bar=n/6;const M=MIX[mode];bpm+=(M.bpm-bpm)*.6;for(const k in L){L[k].v=M[k];L[k].g.gain.setTargetAtTime(M[k],nt,mode=='combat'||mode=='final'?.25:.9)}}
    const e=60/bpm/3,s=n%6,ph=(n/48|0)%4,sec=ph==2?1:0,bar=(n/6|0)%8,c=CH[sec][bar],t=nt,hard=mode=='combat'||mode=='final';
    if(L.pad.v&&s==0)pad(c.slice(1),t,e*6);
    if(L.arp.v){const pt=hard?[0,2,1,3,2,1]:[0,-1,2,1,-1,3],i=pt[s];if(i>=0)marimba(c[i]+(i?12:24),t+rr(0,.008),s%3?.13:.2)}
    if(L.lead.v&&(ph!=1||mode=='final')){const m=TU[sec][n%48];if(m){let d=1;while(d<4&&s+d<6&&!TU[sec][n%48+d])d++;squeeze(m-(mode=='calme'?12:0),t,e*d*.95,.055)}}
    if(L.bass.v&&(s==0||s==3||hard&&s==5)){const m=c[0]-(c[0]>45?12:0)+(s==5?7:0);tone(L.bass.g,'triangle',hz(m),t,.008,e*2.4,.34);tone(L.bass.g,'sine',hz(m),t,.008,e*2.4,.2)}
    if(L.perc.v){hiss(L.perc.g,'highpass',6500,t,s%3?.035:.07,s%3?.07:.13);if(hard&&s==3)hiss(L.perc.g,'bandpass',1700,t,.13,.4)}
    if(L.drum.v){if(s==0||hard&&(s==4&&bar%2))tone(L.drum.g,'sine',125,t,.002,.3,.6,42);if(s==3||bar%4==3&&s>3)tone(L.drum.g,'sine',185,t,.002,.2,.3,85)}
    n++;nt+=e}}
export function sting(win){if(!ac)return;const t=ac.currentTime+.08;hold=t+(win?4.2:3.6);for(const k in L)L[k].g.gain.setTargetAtTime(0,t,.12);const g=gain(.55,mus),q=win?[[74,0],[77,.2],[81,.4],[86,.6],[84,1],[86,1.2],[89,1.6]]:[[69,0],[65,.45],[62,.9],[57,1.4]];
  for(const [m,d] of q){tone(g,'triangle',hz(m),t+d,.02,win?.9:1.4,.2);tone(g,'sawtooth',hz(m-12),t+d,.03,win?.8:1.3,.08,0,1400)}
  if(win)for(const m of [50,57,62,66,69])tone(g,'sawtooth',hz(m),t+1.6,.05,2.2,.07,0,1200);tone(g,'sine',win?130:90,t,.003,.7,.5,40)}

// ---------- Ambiance : appelée à chaque image ----------
let next={town:2,bird:3,thun:2,beat:0,whale:1};
// Musique des danses : un morceau par danse (danse0.mp3…), chargé à la demande et bouclé à l'échantillon près.
// Chaque fichier commence par 0,25 s de fin de boucle : la boucle va de 0,25 s à 0,25 s + 64 temps.
const GD=2,OCT=new Map(),TON=new Map();let jd=null,vm_=0;
export function prepare(i){if(i>=0&&!OCT.has(i))OCT.set(i,fetch(`danse${i}.mp3`).then(r=>r.ok?r.arrayBuffer():Promise.reject()).catch(()=>{setTimeout(()=>OCT.delete(i),4000);return null}));return OCT.get(i)}
function tampon(i){let q=TON.get(i);if(q){TON.delete(i);TON.set(i,q);return q}TON.set(i,q={b:null});while(TON.size>2)TON.delete(TON.keys().next().value);
  prepare(i).then(o=>o&&ac.decodeAudioData(o.slice(0))).then(b=>{if(b)q.b=b;else if(TON.get(i)===q)TON.delete(i)}).catch(()=>{if(TON.get(i)===q)TON.delete(i)});return q}
function tais(){if(!jd)return;const{s,g}=jd,t=ac.currentTime;jd=null;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.05);s.stop(t+.35)}
const avance=()=>Math.min(.3,ac.outputLatency||ac.baseLatency||0);
// i : danse (-1 : silence), t : instant de la danse en secondes, v : proximité (0 à 1). Renvoie l'instant recalé sur ce que l'on entend.
export function danse(i,bpm,t,v=1){if(!ac||ac.state!='running'||i<0||vm_<=0){if(ac)tais();return t}
  if(jd&&jd.i!=i)tais();const L=3840/bpm,c=ac.currentTime;
  if(!jd){const q=tampon(i);if(!q.b)return t;const s=ac.createBufferSource(),g=ac.createGain(),o=((t+avance()+.01)%L+L)%L;s.buffer=q.b;s.loop=true;s.loopStart=.25;s.loopEnd=.25+L;g.gain.value=0;s.connect(g).connect(lim_);s.start(c+.01,.25+o);jd={i,s,g,t0:c+.01-o}}
  to(jd.g.gain,vm_*v,.04);
  let d=(c-jd.t0-avance()-t)%L;if(d>L/2)d-=L;else if(d<-L/2)d+=L;return t+(Math.abs(d)>.25?d:d*Math.min(1,.12+Math.abs(d)*2))}
export const joue=()=>jd?.i??-1;
export function tick(o,dt){if(!ac||ac.state!='running')return;const t=ac.currentTime+.02;want=o.mode;
  vm_=o.vm**1.5*GD;to(mus.gain,o.mode=='muet'||jd?0:o.vm**1.5*3,o.mode=='muet'?.35:jd?.12:.06);to(sfx.gain,o.vs**1.5*1.3,.05);to(amb.gain,o.vs**1.5*2*(o.paused?.3:1),.3);to(flt.frequency,o.storm>.98?900:o.hp<25?2600:16000,.4);
  to(A.wind.g,.1+o.alt*.22+o.speed*.5);to(A.wind.b.frequency,360+o.speed*700+o.alt*200);to(A.sea.g,.03+o.sea*.42);to(A.surf.g,o.sea*.07);to(A.storm.g,o.storm**2*.95);to(A.ash.g,Math.max(0,o.storm-.75)*.8);
  if(o.paused)return;for(const k in next)next[k]-=dt;
  if(next.bird<0){next.bird=o.night?rr(1.2,3):rr(4,10);const p=pan(rr(-.8,.8),amb),g=1-o.storm;if(o.night)for(let i=0;i<5;i++)tone(p,'sine',4300,t+i*.055,.01,.03,.028*g);else if(o.sea>.15||R()<.4)for(let i=0,c=1+R()*3|0;i<=c;i++)tone(p,'triangle',1500-i*60,t+i*.28,.05,.2,.05*g,850,3000);else for(let i=0,f=rr(2300,3300);i<4;i++)tone(p,'sine',f*(1+(i%2)*.18),t+i*.11,.01,.07,.04*g,f*1.3)}
  if(next.town<0){next.town=rr(1.6,4.2);const p=o.town>=0?pan(rr(-.8,.8),amb):null,b=(f,d,g,y='sine',f2)=>tone(p,y,f,t,.004,d,g,f2),v=o.town;
    if(v==0){for(let i=0,c=2+R()*3|0;i<c;i++){const f=rr(620,760);tone(p,'square',f,t+i*.42,.002,.25,.03,f*.97,2600);tone(p,'sine',f*2.76,t+i*.42,.002,.4,.05)}hiss(p,'highpass',3500,t+1.4,.5,.05)}
    else if(v==1){b(210,.5,.05,'sawtooth',250);hiss(p,'bandpass',500,t,1.2,.09,260,1.2,.4)}
    else if(v==2){for(const [i,m] of [[0,86],[1,81],[2,89]])tone(p,'sine',hz(m),t+i*.33+rr(0,.1),.004,1.1,.05);b(95,.35,.05,'sawtooth',80)}
    else if(v==3){const m=[74,77,81,86,89][R()*5|0];for(const k of [0,12,19])tone(p,'sine',hz(m+k),t,.01,2.6,.045)}
    else if(v==4){for(const q of [1,2.02,2.74,5.4])tone(p,'sine',196*q,t,.004,3/q+.4,.09/q)}
    else if(v==5){for(let i=0;i<5;i++)hiss(p,'bandpass',i%2?700:480,t+i*.3,.12,.12,null,3);hiss(p,'bandpass',900,t,.9,.05,300,.8,.3)}
    else if(v==6){for(let i=0;i<4;i++)hiss(p,'bandpass',1500+i*200,t+i*.13,.07,.12,700,2);b(440,.18,.05,'triangle',620)}
    else if(v==7){const m=[62,69,74,81][R()*4|0];tone(p,'sine',hz(m),t,.6,2.4,.07);tone(p,'sine',hz(m)*1.006,t,.6,2.4,.07);tone(p,'sine',hz(m+24),t+.5,.02,1.2,.03)}}
  if(next.thun<0){next.thun=rr(4,10);if(o.storm>.45){const p=pan(rr(-.7,.7),amb),g=o.storm;hiss(p,'lowpass',900,t,2.6,1.1*g,60,.5,.03);hiss(p,'highpass',1800,t,.13,.3*g*g)}}
  if(o.whale&&next.whale<0){next.whale=rr(4,6);const f=rr(130,190);tone(amb,'sine',f,t,.7,1.6,.2,f*1.7);tone(amb,'sine',f*1.5,t+1.3,.5,1.9,.12,f*.8)}
  if(o.hp>0&&o.hp<30&&next.beat<0){next.beat=.85;tone(sfx,'sine',68,t,.005,.13,.6,40);tone(sfx,'sine',60,t+.2,.005,.13,.45,38)}}
const pan=(x,d)=>{if(!ac.createStereoPanner)return d;const p=ac.createStereoPanner();p.pan.value=x;p.connect(d);return p};

// ---------- Effets : [bruit?, fréquence, fréquence finale, durée, gain] ----------
const FX={ar:[[1,2600,350,.1,.5],[0,170,60,.08,.5]],smg:[[1,3200,700,.06,.38],[0,240,110,.05,.3]],pistol:[[1,3000,500,.12,.5],[0,260,80,.1,.5]],shotgun:[[1,1500,140,.36,.9],[0,120,40,.2,.8]],harpoon:[[1,3600,200,.55,.6],[0,900,140,.18,.4]],bomb:[[0,190,55,.28,.9],[1,700,150,.2,.4]],boom:[[1,1100,45,1,1.2],[0,95,28,.6,1]],
  swing:[[1,900,350,.12,.22]],chop:[[0,210,90,.09,.5],[1,1800,500,.06,.25]],build:[[0,320,170,.08,.4],[1,1400,500,.07,.3]],hit:[[0,950,1250,.06,.3]],head:[[0,1500,2100,.1,.35],[0,2250,3100,.12,.15]],level:[[0,520,1040,.22,.3],[0,780,1560,.4,.26],[0,1040,2080,.6,.16]],get:[[0,587,880,.14,.25]],hurt:[[0,170,70,.18,.6],[1,500,200,.1,.3]],kill:[[0,440,880,.2,.3],[0,660,1320,.4,.2]],alarm:[[0,220,215,1.5,.4],[0,277,270,1.5,.3]],chest:[[0,392,784,.45,.25],[0,587,1175,.7,.18]],boite:[[1,3400,1500,.05,.3],[0,310,190,.07,.35],[0,740,1180,.16,.16]],empty:[[1,3000,2000,.03,.2]],geyser:[[1,400,3800,.8,.7]],
  ui:[[0,660,740,.06,.2]],
  // Rechargements, pièce par pièce, puis soin et bouclier
  m_sort:[[1,2600,1300,.05,.3],[0,330,210,.06,.16]],m_entre:[[0,210,330,.05,.28],[1,1900,2800,.045,.32]],m_tape:[[0,180,90,.06,.42],[1,1200,500,.04,.25]],m_arme:[[1,3000,1700,.05,.3],[0,520,380,.04,.12]],m_clic:[[1,3600,2400,.025,.26],[0,900,700,.02,.1]],m_ouvre:[[0,300,180,.09,.25],[1,1600,800,.08,.3]],m_cran:[[1,3300,2600,.018,.22],[0,1250,900,.02,.08]],m_tube:[[0,520,140,.2,.3],[1,900,260,.18,.25]],m_verse:[[0,420,980,.34,.14],[0,610,1300,.26,.09]],m_etin:[[1,5200,2000,.14,.24],[0,1500,500,.1,.12]],
  bouchon:[[0,480,1250,.06,.42],[1,2600,900,.05,.2]],gorgee:[[0,230,360,.09,.32],[0,310,210,.07,.16]],secoue:[[1,1500,1900,.06,.18],[0,700,900,.04,.05]],brise:[[1,5200,2600,.2,.3],[0,1700,900,.12,.18]],dome:[[0,180,540,.55,.28],[0,360,1080,.6,.15],[1,500,2600,.45,.12]],
  souffle:[[1,1700,420,.46,.34]],bip:[[0,880,870,.12,.25]],reload:[[1,2400,1500,.04,.3],[0,420,300,.05,.15]],grass:[[1,1500,600,.07,.2]],sand:[[1,2800,1500,.09,.16]],wood:[[0,170,95,.07,.4],[1,900,400,.04,.15]],splash:[[1,900,2200,.18,.3]],claw:[[1,3800,2600,.025,.3],[0,700,420,.03,.16]],land:[[0,120,50,.13,.6],[1,900,250,.1,.3]],jump:[[1,700,1400,.09,.14]],horn:[[0,392,390,.34,.45],[0,494,491,.34,.38]],crash:[[1,1500,110,.34,.9],[0,150,48,.22,.7]],gymnote:[[1,5200,2600,.07,.2],[0,1900,760,.06,.14]],grappin:[[1,2600,900,.14,.45],[0,520,1300,.2,.2]],bulle:[[0,260,620,.22,.45],[0,390,930,.16,.2]],pop:[[0,900,1900,.05,.35],[1,3800,1800,.04,.2]],brasero:[[0,150,60,.2,.7],[1,900,260,.25,.45]],feu:[[1,700,1900,.7,.5],[1,260,120,.9,.4]],steam:[[1,2400,5200,.35,.25],[0,180,300,.2,.2]]};
// Moteur : [fréquence au ralenti, à fond, battement au ralenti, à fond, gain]
const MO={buggy:[44,92,5,17,.2],boat:[62,140,11,26,.17],gyro:[36,50,9,13,.24]};let mo;
export function moteur(k,r,v){if(!ac||ac.state!='running')return;if(!mo){if(!k)return;const g=gain(0,sfx),f=ac.createBiquadFilter(),m=gain(.6,f),l=ac.createOscillator(),a=ac.createOscillator(),b=ac.createOscillator(),n=ac.createBufferSource(),ng=gain(.5,m);f.type='lowpass';f.connect(g);a.type='sawtooth';b.type='square';l.type='triangle';n.buffer=noise;n.loop=true;n.connect(ng);a.connect(gain(.6,m));b.connect(gain(.3,m));l.connect(gain(.4,m.gain));for(const o of [a,b,l,n])o.start();mo={g,f,l,a,b}}
  if(!k)return to(mo.g.gain,0,.15);const q=MO[k],F=q[0]+(q[1]-q[0])*r;to(mo.a.frequency,F,.12);to(mo.b.frequency,F*.502,.12);to(mo.l.frequency,q[2]+(q[3]-q[2])*r,.15);to(mo.f.frequency,320+900*r,.15);to(mo.g.gain,q[4]*(.6+.4*r)*v,.12)}
export function fx(k,v=1,x=0){if(!ac||ac.state!='running'||v<.012)return;const d=x?pan(Math.max(-.85,Math.min(.85,x)),sfx):sfx,t=ac.currentTime,j=rr(.94,1.06);for(const [ns,f,f2,l,g] of FX[k])ns?hiss(d,'lowpass',f*j,t,l,g*v,f2*j):tone(d,'triangle',f*j,t,.002,l,g*v,f2*j)}
export const probe=()=>{const a=ac.createAnalyser();a.fftSize=8192;out.connect(a);return{a,ac}}; // pour les tests automatiques
