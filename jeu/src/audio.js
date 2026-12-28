import{W}from'./casque.js';const SON=W?'mp3':'ogg'; // mp3 en ligne : lu par tous les iPhone
// Bruitages synthétisés (Web Audio), musiques rock et voix enregistrées
let an,C,out,mus,sfx,voi,duck,noise;export const vol={g:.8,m:.55,s:.85,v:true};
export function init(){if(C)return C.resume();C=new AudioContext();const cp=C.createDynamicsCompressor();an=C.createAnalyser();an.fftSize=2048;cp.connect(an);an.connect(C.destination);out=C.createGain();out.connect(cp);mus=C.createGain();mus.connect(out);sfx=C.createGain();sfx.connect(out);voi=C.createGain();voi.connect(out);duck=C.createGain();duck.connect(mus);noise=C.createBuffer(1,C.sampleRate*2,C.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;setVol();if(want){const w=want;want=null;tok=0;start(w,bcl||w==mode)}}
// ---- surveillance : relance le son si Windows l'a interrompu (veille, casque branché, sortie changée)
export function rebuild(){const o=C;C=null;src=null;vcur=null;vend=0;vq=[];for(const k in last)delete last[k];try{o?.close()}catch{}init()}
export function level(){if(!C)return{state:'absent',peak:0};const b=new Float32Array(2048);an.getFloatTimeDomainData(b);let m=0;for(const x of b){if(x!==x)return{state:C.state,peak:NaN};m=Math.max(m,Math.abs(x))}return{state:C.state,peak:m}}
let lt=-1,bad=0;export function watch(){setInterval(()=>{if(!C)return;const l=level(),stuck=C.state!='running'||C.currentTime==lt||l.peak!==l.peak;lt=C.currentTime;if(!stuck){bad=0;return}if(++bad%3==0||l.peak!==l.peak)rebuild();else C.resume().catch(()=>{})},2000);let q=0;navigator.mediaDevices?.addEventListener('devicechange',()=>{clearTimeout(q);q=setTimeout(()=>{if(C)rebuild()},800)})}
export function setVol(){if(!C)return;out.gain.value=vol.g;mus.gain.value=vol.m*.6;sfx.gain.value=vol.s;voi.gain.value=vol.vv??1}
function env(g,t,a,d,v){g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
function osc(type,f0,f1,t,d,v,dst=sfx,a=.004){const o=C.createOscillator(),g=C.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!=f0)o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+d);env(g,t,a,d,v);o.connect(g).connect(dst);o.start(t);o.stop(t+a+d+.05)}
function nz(ft,f0,f1,q,t,d,v,dst=sfx,a=.002){const s=C.createBufferSource();s.buffer=noise;s.loop=true;const f=C.createBiquadFilter(),g=C.createGain();f.type=ft;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);f.Q.value=q;env(g,t,a,d,v);s.connect(f).connect(g).connect(dst);s.start(t,Math.random());s.stop(t+a+d+.05)}
const last={};let busy=0;
export function play(n,v=1){if(!C||v<.03||C.state!='running')return;const t=C.currentTime;const gap={mg:.05,shell:.05,boom:.06,rocket:.06,flamme:.13,givre:.13,laser:.06}[n]||.03;if(t-(last[n]||0)<gap)return;last[n]=t;const p=.92+Math.random()*.16;
 switch(n){
 case'hover':osc('sine',1000,1040,t,.05,.05*v);break;case'click':osc('triangle',220,130,t,.08,.3*v);break;case'ok':[262,330,392].forEach((f,i)=>osc('triangle',f,f,t+i*.05,.18,.14*v));break;case'no':osc('square',160,120,t,.16,.12*v);break;
 case'mg':nz('bandpass',1800*p,700,1,t,.07,.3*v);osc('square',190*p,70,t,.04,.1*v);break;
 case'snipe':nz('highpass',900,300,1,t,.28,.4*v);osc('sawtooth',400,60,t,.12,.2*v);break;
 case'shell':nz('lowpass',1500*p,120,1,t,.35,.65*v);osc('sine',150*p,38,t,.28,.6*v);break;
 case'arty':nz('lowpass',900,90,1,t,.7,.7*v);osc('sine',100,28,t,.55,.8*v);break;
 case'rocket':nz('bandpass',700*p,2200,.8,t,.5,.35*v,sfx,.03);break;
 case'laser':osc('sawtooth',1300*p,180,t,.22,.16*v);osc('square',900*p,120,t,.18,.07*v);break;
 case'flamme':nz('bandpass',520*p,240,.7,t,.26,.32*v,sfx,.03);break;case'givre':nz('highpass',3200*p,5200,1,t,.22,.16*v,sfx,.03);osc('sine',1900*p,900,t,.12,.03*v);break;
 case'tesla':for(let i=0;i<5;i++)osc('sawtooth',300+Math.random()*2200,80+Math.random()*500,t+i*.035,.05,.15*v);nz('highpass',2500,1200,1,t,.3,.25*v);break;
 case'acid':nz('bandpass',500*p,1500,3,t,.22,.35*v);osc('sine',420*p,150,t,.18,.13*v);break;
 case'bite':nz('lowpass',900,250,2,t,.12,.4*v);osc('sawtooth',130*p,60,t,.12,.18*v);break;
 case'roar':osc('sawtooth',95*p,42,t,.9,.35*v,sfx,.08);nz('lowpass',500,120,3,t,.9,.4*v,sfx,.06);break;
 case'boom':nz('lowpass',1100*p,60,1,t,.75,.8*v);osc('sine',95*p,25,t,.5,.75*v);break;
 case'avion':nz('bandpass',260,900,1.4,t,1.6,.4*v,sfx,.4);osc('sawtooth',85,150,t,1.7,.13*v,sfx,.5);break;
 case'teleport':osc('sine',180,1900,t,.6,.22*v,sfx,.05);osc('sine',2400,300,t+.35,.7,.14*v);nz('highpass',1800,6000,1,t,.8,.18*v,sfx,.2);nz('lowpass',900,80,1,t+.4,.6,.5*v);break;
 case'charge':osc('sawtooth',60,520,t,2.4,.1*v,sfx,1.2);osc('sine',220,1500,t,2.4,.12*v,sfx,1);break;
 case'orbital':osc('sawtooth',1500,90,t,1.3,.22*v);osc('sine',900,40,t,1.5,.35*v);nz('highpass',2500,700,1,t,1.1,.3*v);nz('lowpass',900,30,1,t+.05,2.4,1*v);osc('sine',62,16,t+.05,2,.9*v);break;
 case'big':nz('lowpass',900,40,1,t,1.8,1*v);osc('sine',70,18,t,1.4,1*v);nz('bandpass',2400,400,1,t+.08,.7,.2*v);break;
 case'nuke':nz('lowpass',600,30,1,t,4.5,1.2*v,sfx,.03);osc('sine',50,14,t,4,1.2*v);nz('lowpass',2500,100,.7,t,1.2,.8*v);break;
 case'die':osc('sawtooth',260*p,90,t,.22,.12*v);break;case'splash':nz('bandpass',900,300,.8,t,.4,.3*v);break;
 case'place':osc('sine',110,45,t,.3,.7*v);nz('lowpass',700,150,1,t,.25,.4*v);for(let i=0;i<3;i++)osc('square',700+i*90,650,t+.15+i*.09,.03,.05*v);break;
 case'cash':[880,1175,1568].forEach((f,i)=>osc('triangle',f,f,t+i*.05,.12,.1*v));break;case'sell':[1175,880,660].forEach((f,i)=>osc('triangle',f,f,t+i*.07,.14,.13*v));break;
 case'ready':[523,784].forEach((f,i)=>osc('triangle',f,f,t+i*.1,.2,.16*v));break;case'alert':for(let i=0;i<3;i++)osc('square',i%2?520:700,i%2?520:700,t+i*.17,.14,.09*v);break;
 case'siren':osc('sawtooth',300,620,t,1.2,.13*v,sfx,.2);osc('sawtooth',620,300,t+1.2,1.2,.13*v,sfx,.05);osc('sawtooth',300,620,t+2.4,1.2,.13*v,sfx,.05);break;
 case'sel':osc('triangle',520*p,600*p,t,.06,.1*v);break;case'order':osc('triangle',400*p,300*p,t,.07,.13*v);break;case'orderA':osc('sawtooth',300*p,200*p,t,.09,.09*v);break;case'shield':osc('sine',900*p,400,t,.25,.12*v);break;case'dust':nz('lowpass',400,100,1,t,.6,.5*v);break}}
// ---- voix par faction (C humaine, P robot, L créature)
const VB={};let vf='C',vq=[],vcur=null,vend=0;
const VK=['start','ready','unit','alertB','alertU','low','funds','full','sup','nuke','win','lose','capture','lost','deploy','fold','busy','cant','newopt','repon','repoff','repfin','tresor','pontko','spok','sat','avion','laserA','sel1','sel2','sel3','mov1','mov2','mov3','atk1','atk2','atk3'];
const dec=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u);return C.decodeAudioData(await r.arrayBuffer())};
export async function voices(f){vf=f;init();vq=[];if(VB[f])return;const o=VB[f]={};await Promise.all(VK.map(async k=>{try{o[k]=await dec(`assets/voix/${f}_${k}.${SON}`)}catch(e){console.warn('voix',k,e)}}))}
function vplay(k,g){const b=VB[vf]?.[k];if(!b)return;const s=C.createBufferSource(),q=C.createGain();s.buffer=b;q.gain.value=g;s.connect(q).connect(voi);s.start();vcur=k;vend=C.currentTime+b.duration+.12;s.onended=()=>{vcur=null;if(duck)duck.gain.setTargetAtTime(1,C.currentTime,.25);const n=vq.shift();if(n)vplay(n,1)};if(!/^(sel|mov|atk)/.test(k)&&duck)duck.gain.setTargetAtTime(.55,C.currentTime,.08)}
export function say(k){if(!C||!vol.v||C.state!='running')return;const ack=/^(sel|mov|atk)$/.test(k);if(ack){if(vcur||vq.length||C.currentTime<vend+.5)return;k+=1+(Math.random()*3|0);return vplay(k,.8)}if(vcur&&C.currentTime<vend){if(!/^(sel|mov|atk)/.test(vcur)){if(vq.length<3&&!vq.includes(k)&&vcur!=k)vq.push(k);return}vq=[k];return}vplay(k,1)}
export const hush=()=>{vq=[]};
// récit d'une présentation de mission
let rs=null,rn=0;export function recitStop(){rn++;if(rs){try{rs.stop()}catch{}rs=null}if(C&&duck)duck.gain.setTargetAtTime(1,C.currentTime,.3)}
export async function recit(u){recitStop();const n=rn;init();if(!vol.v)return 0;const b=await dec(u);if(n!=rn)return 0;const s=C.createBufferSource();s.buffer=b;s.connect(voi);s.start();rs=s;duck.gain.setTargetAtTime(.38,C.currentTime,.15);s.onended=()=>{if(rs===s){rs=null;duck.gain.setTargetAtTime(1,C.currentTime,.4)}};return b.duration}
// ---- musique
export const TRACKS=[['theme','Thème de Resource War','musique du menu'],['marche','Marche d’Acier','martial, pas cadencés'],['front','Ligne de Front','rapide et nerveux'],['sables','Tempête de Sable','rock oriental'],['zone','Zone Rouge','rock industriel'],['assaut','Dernier Assaut','lourd et lent'],['veille','Veille d’Armes','ancienne musique du menu']];
let want=null,src=null,sg=null,mode='alea',bag=[],onT=null,tok=0;const MB=new Map();export const onTrack=f=>onT=f;
let bcl=false;async function start(n,loop){const my=++tok;want=n;bcl=!!loop;if(!C)return;try{let b=MB.get(n);if(!b){b=await dec(`assets/musique/${n}.${SON}`);if(MB.size>2)MB.delete(MB.keys().next().value);MB.set(n,b)}if(my!=tok)return;stopM(.6);const s=C.createBufferSource(),g=C.createGain();s.buffer=b;s.loop=!!loop;g.gain.setValueAtTime(0,C.currentTime);g.gain.linearRampToValueAtTime(1,C.currentTime+.4);s.connect(g).connect(duck);s.start();src=s;sg=g;s.onended=()=>{if(src===s&&my==tok)next()};const t=TRACKS.find(t=>t[0]==n);if(t)onT?.(t[1])}catch(e){console.warn('musique',e)}}
function stopM(t){if(!src)return;const s=src;src=null;s.onended=null;sg.gain.cancelScheduledValues(C.currentTime);sg.gain.setTargetAtTime(0,C.currentTime,t/3);s.stop(C.currentTime+t)}
export function music(n){if(n=='menu')n='theme';if(want==n&&(src||tok)&&bcl)return;start(n,true)}
export function setMode(m){mode=m;bag=[]}
export function next(){if(!bag.length){bag=TRACKS.map(t=>t[0]).sort(()=>Math.random()-.5);if(bag[0]==want&&bag.length>1)bag.push(bag.shift())}start(bag.shift())}
export function battleMusic(){if(mode=='alea'||!TRACKS.some(t=>t[0]==mode)){bag=[];next()}else start(mode,true)}

export const dort=()=>C?.suspend(),reveille=()=>C?.resume();
