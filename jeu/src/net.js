// Jeu en réseau par code, sans compte ni abonnement.
// 1) liaison directe WebRTC (serveur public PeerJS pour la mise en relation)
// 2) secours : relais MQTT public, messages chiffrés avec une clé tirée du code
export const VERSION='1.9.0';
const CFG=()=>window.__netcfg||{peer:undefined,brokers:['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt']};
const AL='ABCDEFGHJKMNPQRSTUVWXYZ23456789';export const newCode=()=>[...crypto.getRandomValues(new Uint8Array(6))].map(v=>AL[v%AL.length]).join('');
export const cleanCode=s=>String(s).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
const te=new TextEncoder,td=new TextDecoder;
const lib=(u,g)=>window[g]?Promise.resolve():new Promise((r,j)=>{const s=document.createElement('script');s.src=u;s.onload=r;s.onerror=j;document.head.append(s)});
async function keyOf(code){const b=await crypto.subtle.importKey('raw',te.encode(code),'PBKDF2',false,['deriveBits','deriveKey']);const p={name:'PBKDF2',hash:'SHA-256',iterations:120000};const id=new Uint8Array(await crypto.subtle.deriveBits({...p,salt:te.encode('rwar-salon')},b,96));return{topic:'rwar/'+[...id].map(x=>x.toString(16).padStart(2,'0')).join(''),key:await crypto.subtle.deriveKey({...p,salt:te.encode('rwar-cle')},b,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}}
const pid=c=>'resource-war-'+c;
class Link{constructor(via,raw,closeRaw){Object.assign(this,{via,raw,closeRaw,sq:0,rq:0,t:performance.now(),dead:false,rtt:0})}
 send(m){if(!this.dead)try{this.raw({s:++this.sq,m})}catch{}}
 take(p){this.t=performance.now();if(!p||typeof p.s!='number'||p.s<=this.rq)return null;this.rq=p.s;return p.m}
 close(){if(this.dead)return;this.dead=true;try{this.closeRaw?.()}catch{}}}
class Base{constructor(h){this.h=h;this.links=new Set();this.closers=[];this.tm=setInterval(()=>{const n=performance.now();for(const l of this.links){l.send({t:'ping',a:n});if(n-l.t>14000)this.lost(l)}},2500)}
 lost(l){if(!this.links.has(l))return;this.links.delete(l);l.close();if(!this.over)this.h.lost(l)}
 got(l,p){const m=l.take(p);if(!m)return;if(m.t=='ping'){l.send({t:'pong',a:m.a});return}if(m.t=='pong'){l.rtt=performance.now()-m.a;return}if(m.t=='bye'){this.lost(l);return}this.h.msg(l,m)}
 all(m){for(const l of this.links)l.send(m)}
 close(){this.over=true;clearInterval(this.tm);this.all({t:'bye'});const L=[...this.links],C=this.closers;setTimeout(()=>{L.forEach(l=>l.close());C.forEach(f=>{try{f()}catch{}})},250);this.links.clear()}}
function mq(url,K,on){const c=window.mqtt.connect(url,{reconnectPeriod:3000,connectTimeout:9000,clean:true,keepalive:20});let o=Promise.resolve(),i=Promise.resolve();
 c.on('message',(t,b)=>{i=i.then(async()=>{try{const u=new Uint8Array(b);const d=await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},K.key,u.slice(12));on.msg(t,JSON.parse(td.decode(d)))}catch{}})});c.on('connect',()=>on.open());c.on('error',()=>{});
 return{sub:t=>c.subscribe(t,{qos:1}),pub:(t,m)=>{o=o.then(async()=>{const iv=crypto.getRandomValues(new Uint8Array(12));const e=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},K.key,te.encode(JSON.stringify(m))));const u=new Uint8Array(12+e.length);u.set(iv);u.set(e,12);c.publish(t,u,{qos:1})}).catch(()=>{})},end:()=>c.end(true)}}
export class Host extends Base{
 // h : {msg(link,m), lost(link), status(txt,ok)}
 async open(code){this.code=code;let ok=0;const st=()=>this.h.status(ok);await Promise.all([lib('lib/peerjs.min.js','Peer'),lib('lib/mqtt.min.js','mqtt')]);const K=await keyOf(code);if(this.over)return;
  const start=()=>{if(this.over)return;const p=new window.Peer(pid(code),{debug:0,...(CFG().peer||{})});this.peer=p;p.on('open',()=>{ok|=1;st()});p.on('disconnected',()=>{if(!this.over)setTimeout(()=>{try{!p.destroyed&&p.reconnect()}catch{}},3000)});p.on('error',e=>{if(['network','server-error','socket-error','socket-closed'].includes(e.type)&&!p.open&&!this.over){p.destroy();setTimeout(start,6000)}});p.on('connection',c=>{const l=new Link('direct',m=>c.send(m),()=>c.close());c.on('open',()=>this.links.add(l));c.on('data',d=>{this.links.has(l)||l.dead||this.links.add(l);this.got(l,d)});c.on('close',()=>this.lost(l));c.on('error',()=>this.lost(l))})};start();this.closers.push(()=>this.peer?.destroy());
  for(const u of CFG().brokers){const L=new Map();const q=mq(u,K,{open:()=>{ok|=2;q.sub(K.topic+'/h/+');st()},msg:(t,m)=>{const id=t.split('/').pop();let l=L.get(id);if(!l||l.dead){if(m?.m?.t!='hello')return;l=new Link('relais',x=>q.pub(K.topic+'/g/'+id,x));L.set(id,l);this.links.add(l)}this.got(l,m)}});this.closers.push(q.end)}
  setTimeout(()=>{if(!ok&&!this.over)this.h.status(0,true)},15000)}}
export class Guest extends Base{
 async open(code,hello){this.code=code;await Promise.all([lib('lib/peerjs.min.js','Peer'),lib('lib/mqtt.min.js','mqtt')]);const K=await keyOf(code);if(this.over)return;const cand=[];
  const first=l=>{if(this.link||this.over)return false;this.link=l;this.links.add(l);cand.forEach(c=>c.l!==l&&c.stop());this.h.joined(l);return true};
  const rx=(l,m)=>{if(this.link===l)return this.got(l,m);if(this.link)return;if(m?.m?.t=='welcome'||m?.m?.t=='refuse'){if(first(l))this.got(l,m)}};
  const p=new window.Peer({debug:0,...(CFG().peer||{})});p.on('open',()=>{const c=p.connect(pid(code),{reliable:true,serialization:'json'});const l=new Link('direct',m=>c.send(m),()=>c.close());cand.push({l,stop:()=>{l.dead=true;c.close()}});c.on('open',()=>l.send(hello));c.on('data',d=>rx(l,d));c.on('close',()=>{if(this.link===l)this.lost(l)})});p.on('error',()=>{});this.closers.push(()=>p.destroy());
  const relay=()=>{if(this.link||this.over)return;this.h.status?.('Liaison directe impossible, passage par le relais…');for(const u of CFG().brokers){const id=newCode()+newCode();let iv=0;const q=mq(u,K,{open:()=>{q.sub(K.topic+'/g/'+id);if(!iv){const go=()=>{if(!this.link&&!this.over)l.send(hello)};setTimeout(go,300);iv=setInterval(go,2000)}},msg:(_,m)=>{rx(l,m)}});const l=new Link('relais',x=>q.pub(K.topic+'/h/'+id,x));cand.push({l,stop:()=>{clearInterval(iv);l.dead=true;q.end()}});this.closers.push(()=>{clearInterval(iv);q.end()})}};
  setTimeout(relay,CFG().relayDelay??6000);setTimeout(()=>{if(!this.link&&!this.over){this.h.fail();this.close()}},CFG().timeout??28000)}
 send(m){this.link?.send(m)}}
