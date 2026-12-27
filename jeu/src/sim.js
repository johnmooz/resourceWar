// Moteur de simulation (20 pas/s) — indépendant de l'affichage
import {B,U,MULT,bname,unitsOf,FACT,canCap,dims,EVO,EVOB,EVOT,defB,SP,CHT} from './data.js';import {Mission} from './mission.js';import {AI} from './ai.js';import {enTexte} from './carte.js';
export const DT=1/20;
const hyp=Math.hypot,PI2=Math.PI*2;
const adiff=(a,b)=>{let d=(a-b)%PI2;if(d>Math.PI)d-=PI2;if(d<-Math.PI)d+=PI2;return d};
export class Sim{
 constructor(map,cfg){
  Object.assign(this,{map,cfg,hi:{dt:10,p:cfg.players.map(()=>[])},t:0,tick:0,ents:[],byId:new Map(),nid:1,proj:[],ev:[],zones:[],mines:[],nukes:[],over:null,ver:{land:0,naval:0},labels:{},fields:new Map(),newFields:0,sd:cfg.seed||12345});
  const bin=atob(map.cells),N=this.N=map.W+map.H;this.cell=new Uint8Array(N*N);for(let i=0;i<bin.length;i++)this.cell[i]=bin.charCodeAt(i);
  this.occ=new Int32Array(N*N);this.oreA=new Float32Array(N*N);this.oreM=new Float32Array(N*N);this.oreK=new Uint8Array(N*N);this.brg=new Int32Array(N*N);this.gate=new Uint8Array(N*N);this.gT=null;this.ponts=[];this.boxes=[];this.boxT=cfg.coffres?20:0;
  for(const[i,j,k,a]of map.ore){const c=j*N+i;this.oreA[c]=this.oreM[c]=a;this.oreK[c]=k}
  this.oreList=map.ore.map(o=>o[1]*N+o[0]);
  this.head=new Int32Array(N*N).fill(-1);
  this.players=cfg.players.map((p,i)=>({...p,i,credits:cfg.credits,cap:0,pw:0,use:0,ratio:1,alive:true,has:{},q:{bat:null,def:null,inf:[],veh:[],air:[],nav:[]},ready:{},st:{k:0,l:0,b:0,m:0},boost:1,ai:null,lastHit:-99,sw:null}));
  this.human=cfg.me??this.players.findIndex(p=>p.ctrl=='human');
  this.vis=new Uint8Array(N*N);this.expl=new Uint8Array(N*N);this.reveal=this.human<0||cfg.fog===false;
  if(!cfg.edit)for(const p of this.players){const[sx,sy]=map.starts[p.start];if(p.sb){p.home=[sx,sy];continue}const q=this.addB('qg',p.i,Math.round(sx-2),Math.round(sy-2),true);p.home=[q.x,q.y];
   const f=p.f,b={C:['fusilier','fusilier','fusilier','humvee'],P:['droide','droide','droide','buggy'],L:['larve','larve','cracheur','skiff']}[f];b.forEach((k,i)=>this.addU(k,p.i,q.x+3.2,q.y-1.5+i*1.1,Math.PI/4))}
  this.poser(map.objs);
  if(cfg.credits<3000&&!cfg.edit){this.updPlayers();for(const p of this.players)if(!p.sb)for(const k of['centrale','raffinerie']){if(p.has[k])continue;const s=B[k].s;let b=null,bd=1e9;for(let i=-13;i<=11;i++)for(let j=-13;j<=11;j++){const x=(p.home[0]|0)+i,y=(p.home[1]|0)+j;if(!this.canPlace(p.i,k,x,y))continue;const cx=x+s/2,cy=y+s/2;if(Math.max(Math.abs(cx-p.home[0]),Math.abs(cy-p.home[1]))<s/2+3.2)continue;let o=99;if(k=='raffinerie')for(const c of this.oreList)o=Math.min(o,hyp(c%this.N-cx,(c/this.N|0)-cy));const d=k=='raffinerie'?o:hyp(cx-p.home[0],cy-p.home[1])+((cx>p.home[0]+3)?4:0);if(d<bd){bd=d;b=[x,y]}}if(b)this.addB(k,p.i,b[0],b[1],true)}}
  for(const[i,j,t]of map.neutral){const s=t=='ruine'?2:2;const e=this.mk({kind:'n',k:t,o:-1,x:i+1,y:j+1,hp:t=='ruine'?1e9:1200,mhp:1200,d:{name:{derrick:'Puits de ressources',antenne:'Antenne radar',ruine:'Ruines'}[t],arm:'build',sight:t=='antenne'?16:7,info:t=='derrick'?'Rapporte des crédits à son propriétaire. À capturer avec de l’infanterie (le Sapeur est le plus rapide).':'Révèle une large zone à son propriétaire. À capturer avec de l’infanterie.',isB:1},s,cap:0,capo:-1});e.i=i;e.j=j;for(let a=0;a<s;a++)for(let b=0;b<s;b++)this.occ[(j+b)*N+i+a]=e.id}
  for(const[i,j,ax,L]of map.ponts||[])this.addPont(i,j,ax,L,3);
  if(map.mi&&!cfg.edit)this.mi=new Mission(this,map.mi);
  this.updPlayers();this.updVis();
 }
 // objets placés dans l'éditeur ; o = numéro du départ (-1 : neutre). Sans joueur à ce départ, l'objet n'apparaît pas.
 poser(L){for(const q of L||[]){const p=q.o<0?null:this.players.find(p=>p.start==q.o);if(q.o>=0&&!p)continue;if(q.t=='b'){const e=this.addB(q.k,p?p.i:-1,q.i,q.j,true,p?null:'C',{r:q.r?1:0,...(q.ax!=null?{ax:q.ax}:{})});e.src=q;if(q.tag)e.tag=q.tag;if(q.evo){e.evo=q.evo;e.d=defB(e.k,e.evo)}}else{const e=this.addU(q.k,p.i,q.x,q.y,q.a||0);e.src=q;if(q.tag)e.tag=q.tag}}}
 addPont(i,j,ax,L,W,mil){const N=this.N,w=ax?W:L,h=ax?L:W;const e=this.mk({kind:'n',k:'ouvrage',o:-1,x:i+w/2,y:j+h/2,i,j,s:W,lx:w,ly:h,ax,L,mil:mil?1:0,hp:mil?1200:3500,mhp:mil?1200:3500,cap:0,capo:-1,broken:0,rp:0,sol:[],d:{name:mil?'Pont militaire':'Pont',arm:'build',sight:0,isB:1,info:mil?'Pont flottant posé par un véhicule. Destructible.':'Destructible : Ctrl + clic pour le bombarder. Un ingénieur envoyé dessus le répare ou le reconstruit.'}});
  for(let a=0;a<w;a++)for(let b=0;b<h;b++){const c=(j+b)*N+i+a;if(mil&&this.cell[c]!=1)continue;e.sol.push([c,this.cell[c]]);this.cell[c]=3;this.brg[c]=e.id}this.ponts.push(e);this.ver.land++;this.ver.naval++;return e}
 breakPont(e,src){if(e.broken||e.dead)return;e.hp=0;e.broken=1;e.rp=0;for(const[c,t]of e.sol)if(t==1){this.cell[c]=1;if(e.mil)this.brg[c]=0}this.ver.land++;this.ver.naval++;this.emit('pontko',{x:e.x,y:e.y,ax:e.ax,L:e.L,id:e.id});if(e.mil)e.dead=true;
  for(const u of this.ents)if(u.kind=='u'&&!u.dead&&!u.inside&&u.d.mv=='land'){const c=(u.y|0)*this.N+(u.x|0);if(this.cell[c]==1&&!u.dig)this.kill(u,src)}this.ponts=this.ponts.filter(p=>!p.dead)}
 fixPont(e,o){e.hp=e.mhp;if(e.broken){e.broken=0;for(const[c]of e.sol)this.cell[c]=3;this.ver.land++;this.ver.naval++}e.rp=0;this.emit('pontok',{x:e.x,y:e.y,o})}
 rnd(){this.sd=(this.sd*1664525+1013904223)>>>0;return this.sd/4294967296}
 mk(e){e.id=this.nid++;this.ents.push(e);this.byId.set(e.id,e);return e}
 get(id){const e=this.byId.get(id);return e&&!e.dead?e:null}
 ally(a,b){return a==b||(a>=0&&b>=0&&this.players[a].team==this.players[b].team)}
 emit(t,o){this.ev.push({t,...o})}
 // ---------- création
 addB(k,o,i,j,inst,f,x){const d=B[k],N=this.N,s=d.s,[lx,ly]=dims(k,x?.r);const e=this.mk({kind:'b',k,d,o,f:f||this.players[o].f,i,j,s,lx,ly,x:i+lx/2,y:j+ly/2,hp:d.hp,mhp:d.hp,born:inst?-9:this.t,cd:[0],ang:Math.PI/2,tid:0,cargo:d.cap?[]:null,rally:null,rep:false,...x});if(x?.todo)e.hp=d.hp*.1;
  for(let a=0;a<lx;a++)for(let b=0;b<ly;b++){const c=(j+b)*N+i+a;this.occ[c]=e.id;this.oreA[c]=0;if(k=='porte')this.gate[c]=this.players[o].team+1}if(k=='porte')this.gates();
  this.ver.land++;this.ver.naval++;if(k=='bouclier')e.sh=e.msh=2500;if(CHT[k])e.charge=0;if(k=='aerodrome')e.cr=e.cp=0;
  // écarter les unités
  for(const u of this.ents)if(u.kind=='u'&&!u.dead&&u.d.mv!='air'&&u.x>i-.3&&u.x<i+lx+.3&&u.y>j-.3&&u.y<j+ly+.3){const c=this.near(u.d.mv,u.x,u.y,-1);if(c>=0){u.x=c%N+.5;u.y=(c/N|0)+.5}}
  if(k=='raffinerie'&&o>=0){const f=this.players[o].f;const p=this.exit(e,'land');const h=this.addU('collecteur'+f,o,p[0],p[1],Math.PI/2);h.home=e.id}
  this.updPlayers();return e}
 addU(k,o,x,y,ang=0){const d=U[k];const e=this.mk({kind:'u',k,d,o,x,y,px:x,py:y,hp:d.hp,mhp:d.hp,ang,tang:ang,ord:null,q:[],tid:0,cd:(d.w||[]).map(()=>this.rnd()*.5),cargo:d.cap?[]:null,idle:0,spd:0,alt:d.cls=='air'?1:0,ammo:d.ammo||0,sk:0,cor:0,load:0,abcd:0,slow:0,stun:0,root:0,last:-9,kills:0});
  if(d.pre)for(let i=0;i<d.pre[1];i++){const c=this.addU(d.pre[0],o,x,y,ang);this.board(c,e)}
  return e}
 gates(){this.gT=null;for(const e of this.ents)if(e.k=='porte'&&e.kind=='b'&&!e.dead)(this.gT??=[])[this.players[e.o].team]=1}
 // ---------- terrain
 // mv : land, naval, amph, burrow, air ; « land:2 » = terrestre de l'équipe 2, qui franchit ses propres portes
 pass(mv,c){if(mv=='air')return true;const t=this.cell[c];if(t==9||t==2||t==5)return false;if(mv=='burrow')return t==0||t==3||t==4;if(this.occ[c]&&!(this.gate[c]&&mv.charCodeAt(4)==58&&mv.charCodeAt(5)-47==this.gate[c]))return false;if(mv=='naval')return t==1||t==3;if(mv=='amph')return true;return t!=1}
 lab(mv){const v=this.ver[mv=='naval'?'naval':'land'],L=this.labels[mv];if(L&&L.v==v)return L.a;const N=this.N,PA=this.pa(mv,v),a=L?.a||new Int32Array(N*N);a.fill(0);let n=0;const st=[];
  for(let c=0;c<N*N;c++)if(!a[c]&&PA[c]){a[c]=++n;st.push(c);while(st.length){const q=st.pop();for(const r of[q-1,q+1,q-N,q+N])if(r>=0&&r<N*N&&!a[r]&&PA[r]){a[r]=n;st.push(r)}}}
  this.labels[mv]={v,a};return a}
 pa(mv,v){const e=(this.pas??={})[mv];if(e&&e.v==v)return e.a;const n=this.N*this.N,a=e?.a||new Uint8Array(n);for(let q=0;q<n;q++)a[q]=this.pass(mv,q)?1:0;this.pas[mv]={v,a};return a}
 near(mv,x,y,label,maxR=60){const N=this.N,L=this.lab(mv);const cx=Math.max(0,Math.min(N-1,x|0)),cy=Math.max(0,Math.min(N-1,y|0));const ok=c=>label>0?L[c]==label:this.pass(mv,c);if(ok(cy*N+cx))return cy*N+cx;
  for(let r=1;r<maxR;r++){let best=-1,bd=1e9;for(let a=-r;a<=r;a++)for(const[i,j]of[[cx+a,cy-r],[cx+a,cy+r],[cx-r,cy+a],[cx+r,cy+a]]){if(i<0||j<0||i>=N||j>=N)continue;const c=j*N+i;if(ok(c)){const d=hyp(i+.5-x,j+.5-y);if(d<bd){bd=d;best=c}}}if(best>=0)return best}return -1}
 field(mv,c){const v=this.ver[mv=='naval'?'naval':'land'],key=mv+c;let f=this.fields.get(key);if(f&&f.v==v){f.u=this.tick;return f.d}
  if(f&&this.tick-f.b<40&&this.newFields>2)return f.d;if(this.newFields>=(this.N>240?3:5))return null;this.newFields++;
  const N=this.N,d=f?.d||new Uint16Array(N*N);d.fill(65535);const BK=15,bk=Array.from({length:BK},()=>[]);d[c]=0;bk[0].push(c);let cnt=1,cur=0;
  const P=this.pa(mv,v),pc=P[c];P[c]=1;
  while(cnt>0){const b=bk[cur%BK];while(b.length){const q=b.pop();cnt--;if(d[q]!=cur)continue;const x=q%N,y=q/N|0;if(x<1||y<1||x>N-2||y>N-2)continue;
    const l=P[q-1],r=P[q+1],u=P[q-N],w=P[q+N];const rel=(n,k)=>{const e=cur+k;if(e<d[n]){d[n]=e;bk[e%BK].push(n);cnt++}};
    if(l)rel(q-1,10);if(r)rel(q+1,10);if(u)rel(q-N,10);if(w)rel(q+N,10);if(l&&u&&P[q-N-1])rel(q-N-1,14);if(r&&u&&P[q-N+1])rel(q-N+1,14);if(l&&w&&P[q+N-1])rel(q+N-1,14);if(r&&w&&P[q+N+1])rel(q+N+1,14)}cur++}P[c]=pc;
  this.fields.set(key,{d,v,u:this.tick,b:this.tick});if(this.fields.size>90){let o=null,ot=1e9;for(const[k,q]of this.fields)if(q.u<ot){ot=q.u;o=k}this.fields.delete(o)}return d}
 clear(mv,x0,y0,x1,y1,r=.25){const d=hyp(x1-x0,y1-y0),n=Math.ceil(d*3);if(!n)return true;const nx=-(y1-y0)/d*r,ny=(x1-x0)/d*r,N=this.N;for(let i=1;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;if(!this.pass(mv,((y+ny)|0)*N+((x+nx)|0))||!this.pass(mv,((y-ny)|0)*N+((x-nx)|0)))return false}return true}
 exit(b,mv){const N=this.N,L=this.lab(mv);let best=null,bd=1e9;const tx=b.rally?b.rally[0]:b.x+1,ty=b.rally?b.rally[1]:b.y+4;for(let r=1;r<(mv=='naval'?6:4);r++){for(let i=b.i-r;i<b.i+b.s+r;i++)for(let j=b.j-r;j<b.j+b.s+r;j++){if(i>=b.i&&i<b.i+b.s&&j>=b.j&&j<b.j+b.s||i<0||j<0||i>=N||j>=N)continue;const c=j*N+i;if(!this.pass(mv,c))continue;let busy=0;for(const u of this.ents)if(u.kind=='u'&&!u.dead&&Math.abs(u.x-i-.5)<.5&&Math.abs(u.y-j-.5)<.5)busy=3;const d=hyp(i+.5-tx,j+.5-ty)*.3+hyp(i+.5-b.x,j+.5-b.y)+busy;if(d<bd){bd=d;best=[i+.5,j+.5]}}if(best)return best}const c=this.near(mv,b.x,b.y+3,-1);return c<0?[b.x,b.y]:[c%N+.5,(c/N|0)+.5]}
 // ---------- joueurs
 updPlayers(){for(const p of this.players){p.has={};p.pw=0;p.use=0;p.cnt={};p.fac={C:{},P:{},L:{}};p.ev={};p.cap=Math.max(5000,this.cfg.credits)}
  for(const e of this.ents)if(!e.dead&&e.o>=0){const p=this.players[e.o];p.cnt[e.k]=(p.cnt[e.k]||0)+1;if(e.kind=='b'){p.has[e.k]=(p.has[e.k]||0)+1;p.fac[e.f][e.k]=(p.fac[e.f][e.k]||0)+1;if(e.evo)p.ev[e.k+e.f+e.evo]=1;if(e.d.pw>0)p.pw+=Math.round(e.d.pw*Math.max(.3,Math.min(1,e.hp/e.mhp*1.4)));else p.use-=e.d.pw;if(e.k=='silo'||e.k=='raffinerie')p.cap+=2000}}
  for(const p of this.players)p.ratio=p.use<=p.pw?1:Math.max(.2,p.pw/p.use)}
 techOk(p,k,isB){const d=isB?B[k]:U[k];return d.tl<=(p.tech??this.cfg.tech??10)&&!p.ban?.includes(k)}
 reqOk(p,k,isB){const d=isB?B[k]:U[k];if(!this.techOk(p,k,isB))return false;if(d.el&&!p.ev[FACT[d.cls]+d.f+d.el])return false;if(isB&&k!='qg'&&!p.has.qg)return false;if(!isB&&!p.fac[d.f][FACT[d.cls]])return false;return d.req.every(r=>p.has[r]||(r=='centrale'&&p.has.centrale2))}
 maxed(p,k,isB){const d=isB?B[k]:U[k];if(!d.max)return false;let n=p.cnt[k]||0;if(isB){for(const q of['bat','def'])if(p.q[q]?.k==k)n++}else n+=p.q[d.cls].reduce((a,x)=>a+(x.k==k?x.n:0),0);return n>=d.max}
 canPlace(o,k,i,j,free,r){const d=B[k],N=this.N,s=d.s,[lx,ly]=dims(k,r);let w=0,g=0;for(let a=0;a<lx;a++)for(let b=0;b<ly;b++){const x=i+a,y=j+b;if(x<1||y<1||x>=N-1||y>=N-1)return false;const c=y*N+x,t=this.cell[c];if(this.occ[c]){const q=this.byId.get(this.occ[c]);if(!(k=='porte'&&q&&q.o==o&&q.d.wall&&q.k!='porte'))return false}if(t==1)w++;else if(t==0)g++;else return false;if(this.oreA[c]>0)return false}
  if(k=='naval'){if(w<4||g<4)return false}else if(w)return false;
  for(const m of this.nearby(i+lx/2,j+ly/2,s))if(m.kind=='u'&&m.d.mv!='air'&&m.x>i-.1&&m.x<i+lx+.1&&m.y>j-.1&&m.y<j+ly+.1&&!this.ally(m.o,o))return false;
  if(free)return true;const cx=i+lx/2,cy=j+ly/2,R=k=='depot'?20:k=='naval'?48:d.wall?11:6;if(k=='naval')for(const e of this.ents)if(e.kind=='b'&&!e.dead&&!this.ally(e.o,o)&&hyp(e.x-cx,e.y-cy)<14)return false;for(const e of this.ents)if(e.kind=='b'&&!e.dead&&e.o==o&&!e.d.wall){const dd=Math.max(Math.abs(cx-e.x)-e.s/2-lx/2,Math.abs(cy-e.y)-e.s/2-ly/2);if(dd<=(e.k=='depot'?Math.max(R,11):R))return true}return false}
 // ---------- commandes
 varOk(p,c){return!c.f||c.f==p.f||(c.k=='superarme'&&!!p.fac[c.f]?.qg)}
 cmd(c){if(!c||typeof c!='object')return false;if(c.k!=null&&!(c.t=='train'||c.t=='untrain'?Object.hasOwn(U,c.k)&&!U[c.k].hid:!B[c.k]?.hid&&Object.hasOwn(B,c.k)))return false;for(const z of['x','y','i','j'])if(c[z]!=null&&!Number.isFinite(c[z]))return false;if((c.t=='move'||c.t=='amove'||c.t=='super'||c.t=='recon'||c.t=='para'||c.t=='tele'||c.t=='harvest'||c.t=='patrol')&&(c.x==null||c.y==null))return false;const p=this.players[c.o];if(!p||!p.alive)return false;
  const own=(c.ids||[]).map(i=>this.get(i)).filter(e=>e&&e.o==c.o&&!e.mis);
  switch(c.t){
  case'build':{const d=B[c.k],q=d.def?'def':'bat';if(p.q[q]||p.ready[q]||!this.reqOk(p,c.k,true)||this.maxed(p,c.k,true)||!this.varOk(p,c))return false;p.q[q]={k:c.k,f:c.f||p.f,paid:0,pr:0,hold:false};return true}
  case'cancelB':{const q=p.q[c.q];if(p.ready[c.q]){p.credits+=B[p.ready[c.q]].cost;p.ready[c.q]=null}else if(q){if(!q.hold&&!c.force){q.hold=true}else{p.credits+=q.paid;p.q[c.q]=null}}return true}
  case'resumeB':if(p.q[c.q])p.q[c.q].hold=false;return true;
  case'place':{const q=B[c.k].def?'def':'bat';const r=c.r?1:0;if(p.ready[q]!=c.k||!this.canPlace(c.o,c.k,c.i,c.j,false,r))return false;p.ready[q]=null;if(c.k=='porte'){const[lx,ly]=dims('porte',r);for(let a=0;a<lx;a++)for(let b=0;b<ly;b++){const q=this.get(this.occ[(c.j+b)*this.N+c.i+a]);if(q)this.kill(q,null,true)}}const e=this.addB(c.k,c.o,c.i,c.j,false,p.rf?.[q],{r});p.st.b++;this.emit('place',{x:e.x,y:e.y,o:c.o});if(c.k=='mur'||c.k=='pilier')this.wall(e,p,c.k=='mur'?'mur':'fil');return e}
  case'train':{const d=U[c.k];if(!this.reqOk(p,c.k)||this.maxed(p,c.k))return false;const Q=p.q[d.cls];const n=Q.reduce((a,x)=>a+x.n,0);if(n>=30)return false;const l=Q[Q.length-1];if(l&&l.k==c.k)l.n++;else Q.push({k:c.k,n:1,paid:0,pr:0,hold:false});return true}
  case'untrain':{const Q=p.q[U[c.k].cls];for(let i=Q.length-1;i>=0;i--)if(Q[i].k==c.k){if(--Q[i].n<=0){p.credits+=Q[i].paid;Q.splice(i,1)}return true}return false}
  case'move':case'amove':{const mv=own.filter(e=>e.kind=='u');const sp=this.spread(mv,c.x,c.y);mv.forEach((u,i)=>{const o={t:c.t,x:sp[i][0],y:sp[i][1],cx:c.x,cy:c.y};if(c.add&&u.ord)u.q.push(o);else{u.q=[];this.setOrd(u,o)}});own.filter(e=>e.kind=='b').forEach(b=>{b.rally=[c.x,c.y]});return true}
  case'attack':{for(const u of own)if(u.kind=='u'&&(u.d.w||u.d.kami||u.d.c4)){u.q=[];this.setOrd(u,{t:'attack',id:c.id})}else if(u.kind=='b')u.force=c.id;return true}
  case'force':{const t=c.id!=null?this.get(c.id):null;if(c.id!=null&&!t||!t&&(c.x==null||c.y==null))return false;const f=t?{id:t.id}:{x:c.x,y:c.y};for(const u of own)if(t===u)continue;else if(u.kind=='u'&&(u.d.w||u.d.kami||u.d.c4)){u.q=[];this.setOrd(u,{t:'attack',...f,force:1})}else if(u.kind=='b')u.force=t?t.id:f;return true}
  case'patrol':{const mv=own.filter(e=>e.kind=='u'&&!e.d.harv);const sp=this.spread(mv,c.x,c.y);mv.forEach((u,i)=>{u.q=[];this.setOrd(u,{t:'patrol',x:sp[i][0],y:sp[i][1],cx:c.x,cy:c.y,bx:u.x,by:u.y})});return true}
  case'guard':{const t=this.get(c.id);if(!t||t.kind=='n'||!this.ally(t.o,c.o))return false;for(const u of own)if(u.kind=='u'&&u!==t&&!(t.ord?.t=='guard'&&t.ord.id==u.id)){u.q=[];this.setOrd(u,{t:'guard',id:t.id,a:this.rnd()*PI2})}return true}
  case'stop':for(const u of own){u.q=[];u.agr=0;this.setOrd(u,null);u.tid=0;u.force=0}return true;
  case'harvest':for(const u of own)if(u.d.harv)this.setOrd(u,{t:'harvest',x:c.x,y:c.y});return true;
  case'enter':for(const u of own)this.setOrd(u,{t:'enter',id:c.id});return true;
  case'capture':{const b=this.get(c.id);if(b?.k=='ouvrage'){for(const u of own)if(u.d.eng)this.setOrd(u,{t:'repont',id:b.id});return true}if(b?.kind=='b'){for(const u of own)if(u.d.eng&&canCap(b)&&!this.ally(b.o,u.o))this.setOrd(u,{t:'capture',id:c.id});return true}}for(const u of own)this.setOrd(u,{t:u.d.cls=='inf'&&!u.d.kami?'capture':'move',id:c.id,...(u.d.cls=='inf'?{}:{x:c.x,y:c.y,cx:c.x,cy:c.y})});return true;
  case'unload':for(const u of own)if(u.cargo){if(c.x!=null&&u.kind=='u')this.setOrd(u,{t:'unload',x:c.x,y:c.y,cx:c.x,cy:c.y});else this.unload(u)}return true;
  case'repairU':for(const u of own)this.setOrd(u,{t:'repair',id:c.id});return true;
  case'rep':for(const b of own)if(b.kind=='b'&&!b.todo){if(!b.rep&&b.hp>=b.mhp)this.emit('rep',{o:c.o,s:'plein',k:b.k,f:b.f});else{b.rep=!b.rep;this.emit('rep',{o:c.o,s:b.rep?'on':'off',k:b.k,f:b.f})}}return true;
  case'sell':for(const b of own)if(b.kind=='b'){p.credits+=Math.round(b.d.cost*.5*b.hp/b.mhp);if(b.cargo?.length)this.unload(b);this.emit('sell',{x:b.x,y:b.y,o:b.o});this.kill(b,null,true)}return true;
  case'ability':for(const u of own)this.ability(u,c);return true;
  case'super':{const b=own[0];if(!b||b.k!='superarme'||b.charge<1||p.ratio<1)return false;b.charge=0;const kind=b.f;this.nukes.push({el:b.evo||null,x:c.x,y:c.y,o:c.o,f:kind,t:0,T:kind=='P'?3:5});this.emit('superlaunch',{x:b.x,y:b.y,tx:c.x,ty:c.y,o:c.o,f:kind});return true}
  // avions de mission, tir laser, téléportation
  case'recon':case'para':{const b=own[0],z=SP[c.t];if(!this.spOk(p,c.t,b))return false;const x=Math.max(2,Math.min(this.N-2,c.x)),y=Math.max(2,Math.min(this.N-2,c.y));if(!this.dedans(x,y)||c.t=='para'&&this.near('land',x,y,-1,4)<0)return false;b[z.c]=0;const k=Object.keys(U).find(k=>U[k].hid&&U[k].f==b.f&&(c.t=='para')==!!U[k].sol);const u=this.addU(k,c.o,b.x,b.y+.6,Math.atan2(y-b.y,x-b.x));u.alt=.1;u.mis={t:c.t,x,y,s:0,h:[b.x,b.y],n:0,w:0};this.emit('mission',{x:b.x,y:b.y,tx:x,ty:y,o:c.o,m:c.t});return true}
  case'laser':{const b=own[0],t=this.get(c.id);if(!this.spOk(p,'laser',b)||!t||t.kind!='b'||this.ally(t.o,c.o))return false;b.charge=0;this.nukes.push({k:'laser',id:t.id,x:t.x,y:t.y,o:c.o,t:0,T:2.6});this.emit('laser0',{x:b.x,y:b.y,tx:t.x,ty:t.y,o:c.o,vo:t.o,k:t.k,f:t.f});return true}
  case'tele':{const b=own[0],u=this.get(c.id);if(!this.spOk(p,'tele',b)||!this.teleOk(u,c.o))return false;const n=this.near('land',c.x,c.y,-1,4);if(n<0)return false;b.charge=0;const x0=u.x,y0=u.y;u.x=n%this.N+.5;u.y=(n/this.N|0)+.5;u.px=u.x;u.py=u.y;u.q=[];this.setOrd(u,null);u.tid=0;u.gc=null;u.lx=u.ly=null;u.stun=Math.max(u.stun||0,.8);u.hs=u.d.harv?'wait':null;for(const q of u.cargo||[]){q.x=u.x;q.y=u.y}this.emit('tele',{x:x0,y:y0,tx:u.x,ty:u.y,o:c.o,id:u.id});return true}
  case'evo':{const E=typeof c.el=='string'&&Object.hasOwn(EVO,c.el)?EVO[c.el]:null;if(!E||!p.has[E.lab])return false;let r=false;for(const b of own)if(b.kind=='b'&&EVOB[b.k]&&!b.todo&&!b.evp&&b.evo!=c.el){b.evp={el:c.el,p:0,c:0};r=true}return r}
  case'evox':for(const b of own)if(b.evp){p.credits+=b.evp.c;b.evp=null}return true;
  case'resign':this.defeat(p);return true;
  case'prim':{const e=own[0];if(e)for(const b of this.ents)if(b.o==e.o&&b.k==e.k)b.prim=b===e;return true}
  case'base':for(const u of own)if(u.d.cls=='air'){this.setOrd(u,null);u.tid=0;u.back=null;u.rtb=u.d.ammo?1:0;if(u.d.ammo)u.ammo=Math.min(u.ammo,u.d.ammo-1)}return true;
  case'fold':{let r=false;for(const b of own)if(b.kind=='b'&&b.k=='qg')r=this.fold(b)||r;return r}
  case'deliver':for(const u of own)if(u.d.harv){this.setOrd(u,null);u.hs='ret'}return true;
  case'toAI':p.ai=new AI(this,p,'moyen');p.ctrl='ai';p.lvl='moyen';this.emit('toAI',{o:p.i});return true}}
 can(c){const p=this.players[c.o];if(!p||!p.alive)return false;if(c.t=='build'){const q=B[c.k].def?'def':'bat';return!p.q[q]&&!p.ready[q]&&this.reqOk(p,c.k,true)&&!this.maxed(p,c.k,true)&&this.varOk(p,c)}if(c.t=='train'){const d=U[c.k];return this.reqOk(p,c.k)&&!this.maxed(p,c.k)&&p.q[d.cls].reduce((a,x)=>a+x.n,0)<30}if(c.t=='place')return p.ready[B[c.k].def?'def':'bat']==c.k&&this.canPlace(c.o,c.k,c.i,c.j,false,c.r?1:0);if(c.t=='super'){const b=this.get(c.ids[0]);return!!b&&b.charge>=1&&p.ratio>=1}if(SP[c.t]){const b=this.get(c.ids[0]);if(!this.spOk(p,c.t,b))return false;if(c.t=='tele')return this.teleOk(this.get(c.id),c.o)&&this.near('land',c.x,c.y,-1,4)>=0;if(c.t=='laser'){const t=this.get(c.id);return!!t&&t.kind=='b'&&!this.ally(t.o,c.o)}return this.dedans(c.x,c.y)&&(c.t!='para'||this.near('land',c.x,c.y,-1,4)>=0)}return true}
 dedans(x,y){return this.cell[(y|0)*this.N+(x|0)]!=9}
 // l'arme spéciale k est-elle prête dans le bâtiment b ?
 spOk(p,k,b){const z=SP[k];return!!b&&!b.dead&&b.kind=='b'&&b.k==z.b&&b.o==p.i&&(b[z.c]||0)>=1&&p.ratio>=1&&!(b.fz>this.t)&&this.spTech(p,k)}
 spTech(p,k){return(SP[k].tl||0)<=(p.tech??this.cfg.tech??10)&&!p.ban?.includes(k)}
 teleOk(u,o){return!!u&&!u.dead&&!u.inside&&!u.mis&&u.kind=='u'&&u.o==o&&u.d.cls=='veh'&&!(u.fz>this.t)}
 // vol d'un avion de mission : aller, action, retour à l'aérodrome d'où il est parti
 mission(u,dt){const m=u.mis,d=hyp(m.x-u.x,m.y-u.y);
  if(m.s==0){if(this.fly(u,m.x,m.y,dt,m.t=='para'?2.2:2)||d<2.4){m.s=1;m.w=0}return}
  if(m.s==1){if(m.t=='recon'){m.w+=dt;const a=Math.atan2(u.y-m.y,u.x-m.x)+.9;this.fly(u,m.x+Math.cos(a)*4.5,m.y+Math.sin(a)*4.5,dt,.1);if(m.w>14)m.s=2;return}
   // parachutage : un soldat tous les quarts de seconde, en ligne
   this.fly(u,u.x+Math.cos(u.ang)*5,u.y+Math.sin(u.ang)*5,dt,.1);m.w-=dt;if(m.w<=0){m.w=.26;const a=m.n*2.4,r=.5+m.n*.22,c=this.near('land',m.x+Math.cos(a)*r,m.y+Math.sin(a)*r,-1,6);if(c>=0){const q=this.addU(u.d.sol[m.n],u.o,c%this.N+.5,(c/this.N|0)+.5,u.ang);q.chute=this.t+2.4;this.emit('chute',{x:q.x,y:q.y,o:u.o})}if(++m.n>=u.d.sol.length)m.s=2}return}
  let h=this.ents.find(e=>e.kind=='b'&&!e.dead&&e.k=='aerodrome'&&e.o==u.o&&hyp(e.x-m.h[0],e.y-m.h[1])<1);const x=h?m.h[0]:u.x+(u.x<this.N/2?-1:1)*20,y=h?m.h[1]:u.y;
  if(!h&&!m.fin)m.fin=this.t+6;if(this.fly(u,x,y,dt,1.4)||hyp(x-u.x,y-u.y)<1.6||m.fin&&this.t>m.fin)this.kill(u,null,true)}
 hash(){let h=this.sd|0;const q=new Float64Array(1),v=new Int32Array(q.buffer);const m=x=>{q[0]=x;h=Math.imul(h^v[0],16777619);h=Math.imul(h^v[1],16777619)};for(const e of this.ents)if(!e.dead){m(e.id);m(e.x);m(e.y);m(e.hp)}for(const p of this.players)m(p.credits);return h>>>0}
 // relie au mur (ou au pilier) aligné le plus proche ; les cases ajoutées se construisent et se paient peu à peu
 wall(e,p,k){const N=this.N,g=e.k;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])for(let r=1;r<=7;r++){const b=this.byId.get(this.occ[(e.j+dy*r)*N+e.i+dx*r]);if(b){if(b.k==g&&b.o==p.i&&!b.dead)for(let q=1;q<r;q++){if(!this.canPlace(p.i,k,e.i+dx*q,e.j+dy*q,true))break;this.addB(k,p.i,e.i+dx*q,e.j+dy*q,true,null,{ax:dx?0:1,todo:{c:B[k].cost,p:0,T:k=='mur'?1.6:.9,w:q*.35}})}break}}}
 spread(us,x,y){const n=us.length;if(n<=1)return[[x,y]];const out=[],byc={};for(const u of us)(byc[this.mvc(u)]??=[]).push(u);const res=new Map();
  for(const mv in byc){const L=byc[mv].slice().sort((a,b)=>hyp(a.x-x,a.y-y)-hyp(b.x-x,b.y-y));const R=Math.max(...L.map(u=>u.d.rad));const st=mv=='air'?1.6:Math.max(...L.map(u=>u.d.cls=='inf'&&u.d.hl<.35?.72:u.d.hl+u.d.hw+.22));const lab=mv=='air'?0:this.lab(mv)[this.near(mv,x,y,-1)];const sl=[];for(let r=0;sl.length<L.length&&r<30;r++)for(let a=-r;a<=r&&sl.length<L.length*1;a++)for(const[i,j]of r?[[a,-r],[a,r],[-r,a],[r,a]]:[[0,0]]){if(r&&(Math.abs(i)==r&&Math.abs(j)==r&&i==-r&&a!=-r))continue;const px=x+i*st,py=y+j*st;if(px<1||py<1||px>this.N-1||py>this.N-1)continue;if(mv!='air'){const c=(py|0)*this.N+(px|0);if(!this.pass(mv,c)||this.lab(mv)[c]!=lab)continue}if(sl.some(s=>Math.abs(s[0]-px)<.1&&Math.abs(s[1]-py)<.1))continue;sl.push([px,py]);if(sl.length>=L.length)break}
   L.forEach((u,i)=>res.set(u.id,sl[i]||[x,y]))}
  return us.map(u=>res.get(u.id))}
 setOrd(u,o){u.ord=o;if(o)u.agr=o.t=='amove'?1:0;u.frc=o?.force?1:0;u.st=0;u.stuck=0;if(u.d.harv&&(!o||o.t!='harvest'))u.hs=null;if(o&&(o.t=='move'||o.t=='amove'||o.t=='attack'))u.idle=0;if(!o)u.idle=0;if(o&&o.t!='attack')u.tid=0;if(o)u.land=0}
 board(u,t){if(!t.cargo)return false;const w=u.d.cls=='inf'?1:t.d.vw||99;const used=t.cargo.reduce((a,c)=>a+(c.d.cls=='inf'?1:t.d.vw||99),0);if(used+w>t.d.cap+.01||u.cargo?.length)return false;t.cargo.push(u);u.inside=t.id;u.x=t.x;u.y=t.y;u.ord=null;return true}
 unload(t){if(t.kind=='u'&&t.d.cls=='air'&&false)return;const left=[];t.cargo.forEach((u,i)=>{const a=i*2.4,r=t.kind=='b'?t.s/2+.8:.9+i*.12;const c=this.near(u.d.mv,t.x+Math.cos(a)*r,t.y+Math.sin(a)*r,-1,5);if(c<0){left.push(u);return}u.inside=0;u.x=c%this.N+.3+this.rnd()*.4;u.y=(c/this.N|0)+.3+this.rnd()*.4;u.px=u.x;u.py=u.y;if(t.d.cls=='air')this.emit('drop',{x:u.x,y:u.y});this.setOrd(u,null)});t.cargo=left}
 ability(u,c){const a=u.d.ab;if(u.cargo){this.unload(u);return}if(u.abcd>0||!a)return;
  if(a=='deploy'){this.deploy(u);return}if(a=='mine'){let n=0;for(const m of this.mines)if(m.o==u.o)n++;if(n<14){this.mines.push({x:u.x,y:u.y,o:u.o,arm:this.t+1.5,id:this.nid++});u.abcd=6;this.emit('mine',{x:u.x,y:u.y,o:u.o})}}
  else if(a=='burrow'){u.dig=u.d.auto?!u.dig:!u.dig;u.abcd=1;this.emit('dust',{x:u.x,y:u.y});if(!u.dig)this.surface(u)}
  else if(a=='boost'){u.boost=this.t+4;u.abcd=14;this.emit('boost',{x:u.x,y:u.y})}
  else if(a=='boom'){this.kami(u)}
  else if(a=='trench'){let n=0;for(const z of this.zones)if(z.k=='trench'&&z.o==u.o)n++;if(n>=12)this.zones.splice(this.zones.findIndex(z=>z.k=='trench'&&z.o==u.o),1);this.zones.push({k:'trench',x:u.x,y:u.y,r:1.9,o:u.o,end:1e9});u.abcd=10;this.emit('dust',{x:u.x,y:u.y})}
  else if(a=='bridge'&&c.x!=null)this.setOrd(u,{t:'bridge',x:c.x,y:c.y})}
 deploySpot(u){const i0=Math.round(u.x-2),j0=Math.round(u.y-2);let b=null,bd=1e9;for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){const d=a*a+c*c;if(d<bd&&this.canPlace(u.o,'qg',i0+a,j0+c,true)){bd=d;b=[i0+a,j0+c]}}return b}
 deploy(u){const q=this.deploySpot(u);if(!q){this.emit('nodeploy',{o:u.o});return false}const r=u.hp/u.mhp,p=this.players[u.o];this.kill(u,null,true);const b=this.addB('qg',u.o,q[0],q[1],false,u.d.f);b.hp=b.mhp*r;p.home=[b.x,b.y];this.emit('place',{x:b.x,y:b.y,o:u.o});this.emit('deployed',{o:u.o,from:u.id,to:b.id});return true}
 steal(b,u){const from=b.o;b.o=u.o;Object.assign(b,{cap:0,capo:-1,capt:-9,rally:null,rep:false,prim:false,tid:0,force:0,at:b.at});if(CHT[b.k])b.charge=0;if(b.k=='aerodrome')b.cr=b.cp=0;if(b.cargo?.length)this.unload(b);const L=this.players[from];if(L){L.st.l++;L.lastHit=this.t;L.hitAt=[b.x,b.y]}this.players[u.o].st.k++;this.kill(u,null,true);this.updPlayers();this.emit('stolen',{x:b.x,y:b.y,o:u.o,from,k:b.k,f:b.f,id:b.id})}
 fold(b){if(b.k!='qg'||this.t-b.born<1.5)return false;const r=b.hp/b.mhp,o=b.o;this.kill(b,null,true);const u=this.addU('qgm'+b.f,o,b.x,b.y,Math.PI/2);u.hp=Math.max(1,u.mhp*r);this.updPlayers();this.emit('dust',{x:b.x,y:b.y});this.emit('folded',{o,from:b.id,to:u.id});return true}
 surface(u){if(!this.pass('land',(u.y|0)*this.N+(u.x|0))){const c=this.near('land',u.x,u.y,-1);if(c>=0){u.x=c%this.N+.5;u.y=(c/this.N|0)+.5}}}
 doBridge(u,o){const N=this.N,W=c=>this.cell[c]==1&&!this.occ[c];let best=null,bd=3.2;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const x=(u.x|0)+i,y=(u.y|0)+j,c=y*N+x;if(W(c)){const d=hyp(x+.5-u.x,y+.5-u.y);if(d<bd){bd=d;best=[x,y]}}}if(!best)return false;
  let sol=null;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){let[x,y]=best;const L=[];while(W(y*N+x)&&L.length<11){L.push(y*N+x);x+=dx;y+=dy}if(L.length<11&&[0,3,4].includes(this.cell[y*N+x])){const s=L.length+((o.x-best[0])*dx+(o.y-best[1])*dy>0?0:20);if(!sol||s<sol.s)sol={s,L,dx,dy}}}
  if(!sol)return false;const ax=sol.dx?0:1,x=sol.L.map(c=>c%N),y=sol.L.map(c=>c/N|0),i=Math.min(...x),j=Math.min(...y),b=ax?(this.cell[j*N+i+1]==1?0:-1):(this.cell[(j+1)*N+i]==1?0:-1);this.addPont(i+(ax?b:0),j+(ax?0:b),ax,sol.L.length,2,1);this.emit('place',{x:u.x,y:u.y,o:u.o});return true}
 // ---------- dégâts
 dmg(e,a,type,src,sx,sy){if(!e||e.dead||e.inv||e.inside||e.hp>1e8||e.broken)return;if(e.kind=='g'){let b=null,bd=.5;for(const q of this.nearby(e.x,e.y,2.5))if(q!==src&&!q.under&&!(q.alt>.3)){const d=this.dist(e,q);if(d<bd){bd=d;b=q}}b??=this.byId.get(this.brg[(e.y|0)*this.N+(e.x|0)]);if(b)this.dmg(b,a,type,src,sx,sy);return}if(e.k=='ouvrage')a*=src?.frc||type=='nuke'||type=='bomb'?1:.25;const arm=e.d.arm;let m=(MULT[type]||MULT.bullet)[arm]??1;if(!m)return;
  if(e.d.big&&e.d.cls=='inf'&&type=='snipe')m*=.25;if(e.d.bres&&type=='bullet')m*=e.d.bres;if(e.d.rres&&type=='rocket')m*=e.d.rres;
  if(e.trench&&(type=='bullet'||type=='cannon'))m*=.65;if(e.entr&&(type=='bullet'||type=='melee'))m*=.6;if(e.cor>0&&type!='acid')m*=1.2;if(e.mark>this.t&&type=='he')m*=1.25;if(e.inTr)m*=.6;
  if(type!='nuke'&&(type=='he'||type=='bomb'||type=='rocket'||type=='cannon'||type=='acid')){for(const s of this.shields||[])if(this.ally(s.o,e.o)&&s.sh>0&&hyp(s.x-e.x,s.y-e.y)<7&&(sx==null||hyp(s.x-sx,s.y-sy)>7)){s.sh-=a*.5;s.hit=this.t;this.emit('shield',{x:e.x,y:e.y,id:s.id});return}}
  if(sx!=null&&type!='nuke'&&e.kind=='u'&&e.d.cls!='air')for(const g of this.aegis||[])if(this.ally(g.o,e.o)&&!g.dead){const dx=g.x-e.x,dy=g.y-e.y,d=hyp(dx,dy);if(g===e){const a2=Math.abs(adiff(Math.atan2(sy-e.y,sx-e.x),e.ang));if(a2<1.2)m*=.4}else if(d<2.6&&(dx*(sx-e.x)+dy*(sy-e.y))>0){m*=.6;break}}
  if(e.d.el&&EVOT[type]==e.d.el||e.evo&&EVOT[type]==e.evo)m*=.4;
  const v=a*m;e.hp-=v;e.hit=this.t;const own=e.o>=0?this.players[e.o]:null;
  if(own&&src&&!this.ally(src.o,e.o)){if(e.kind=='b'||e.d.harv){if(this.t-own.lastHit>25)this.emit('alert',{x:e.x,y:e.y,o:e.o,b:e.kind=='b'});own.lastHit=this.t;own.hitAt=[e.x,e.y]}
   if(e.kind=='u'&&!e.ord&&!e.tid&&e.d.w&&!src.inside&&src.kind=='u')e.prov=src.id;if(e.kind=='u'&&e.d.harv)e.flee=this.t+3}
  if(src?.id&&e.kind=='u'){e.by=src.id;e.byT=this.t}
  if(e.hp<=0){if(e.k=='ouvrage')this.breakPont(e,src);else this.kill(e,src)}}
 splash(x,y,r,a,type,src,o,air){for(const e of this.nearby(x,y,r+2.5)){if(e.inside||e.under&&type!='nuke'||o!=null&&type!='nuke'&&this.ally(o,e.o))continue;const isA=e.d.cls=='air'&&e.alt>.3;if(isA!=!!air&&type!='nuke')continue;if(e.k=='ouvrage')continue;const d=e.kind=='u'?Math.max(0,hyp(e.x-x,e.y-y)-(e.d.rad||1)):this.dist({x,y},e);if(d<r)this.dmg(e,a*(1-.65*d/r),type,src,src?.x,src?.y)}if(!air)for(const e of this.ponts)if(!e.broken){const d=this.dist({x,y},e);if(d<r)this.dmg(e,a*(1-.65*d/r),type,src)}}
 nearby(x,y,r){const o=[];for(const e of this.ents)if(!e.dead&&!e.inside&&Math.abs(e.x-x)<r&&Math.abs(e.y-y)<r)o.push(e);return o}
 kill(e,src,quiet){if(e.dead)return;e.dead=true;e.hp=0;const N=this.N;const p=e.o>=0?this.players[e.o]:null;
  if(src&&src.o>=0&&!this.ally(src.o,e.o)){this.players[src.o].st.k++;src.kills=(src.kills||0)+1}if(p&&!quiet)p.st.l++;
  if(e.kind!='u'){for(let a=0;a<(e.lx||e.s);a++)for(let b=0;b<(e.ly||e.s);b++){const c=(e.j+b)*N+e.i+a;if(this.occ[c]==e.id){this.occ[c]=0;this.gate[c]=0}}if(e.k=='porte')this.gates();this.ver.land++;this.ver.naval++}
  if(e.cargo?.length){if(e.kind=='b'){this.unload(e)}for(const c of e.cargo)c.dead=true}
  if(!quiet){this.emit(e.kind=='u'?(e.d.cls=='inf'?'die':'boom'):'collapse',{x:e.x,y:e.y,k:e.k,s:e.s||e.d.rad*2,o:e.o,alt:e.alt||0,f:p?.f});if(e.kind=='u'&&e.d.cls=='veh'&&this.cell[(e.y|0)*N+(e.x|0)]!=1)this.zones.push({k:'wreck',x:e.x,y:e.y,r:.5,v:e.d.cost*.2,end:this.t+70,ang:e.ang})}
  if(e.kind=='b')this.updPlayers()}
 kami(u){if(u.dead)return;this.emit('blast',{x:u.x,y:u.y,r:1.6});this.kill(u,null,false);this.splash(u.x,u.y,u.d.kami.s,u.d.kami.d,'cannon',u,u.o);this.splash(u.x,u.y,u.d.kami.s,120,'bullet',u,u.o)}
 seen(e,o){ // e visible pour le joueur o ?
  if(this.ally(e.o,o))return true;if(e.under||e.camo)return e.det&&e.det[this.players[o].team]>this.t;return true}
 visH(e){if(this.reveal)return true;if(e.o>=0&&this.human>=0&&this.ally(e.o,this.human))return true;const c=(e.y|0)*this.N+(e.x|0);if(!this.vis[c])return false;return this.seen(e,this.human)}
 // ---------- armes
 canHit(e,w,t){if(t.kind=='g')return!!w.g&&!w.shipOnly&&!w.only;const air=t.d.cls=='air'&&t.alt>.3;if(air?!w.a:!w.g)return false;if(w.only&&t.d.cls!=w.only)return false;if(w.shipOnly&&!(t.d.cls=='nav'||t.k=='naval'))return false;return true}
 dist(e,t){if(t.kind!='u')return hyp(Math.max(0,Math.abs(e.x-t.x)-(t.lx||t.s)/2),Math.max(0,Math.abs(e.y-t.y)-(t.ly||t.s)/2));return Math.max(0,hyp(e.x-t.x,e.y-t.y)-Math.min(1.2,t.d.rad||0)*.7)}
 range(e){let r=0;for(const w of e.d.w||[])r=Math.max(r,w.r);if(e.d.kami)r=.9;if(e.d.c4)r=Math.max(r,1);return r}
 // hors mode « Attaquer », on ne vise que les unités et les défenses armées, jamais les bâtiments
 acquire(e,R){let best=null,bs=1e9;const rz=!!e.agr;const ws=e.d.w||[];const kam=e.d.kami;for(const t of this.ents){if(t.dead||t.inside||t.o<0||t.inv||t===e||this.ally(e.o,t.o)||t.cib&&t.o!=e.o&&!this.players[e.o]?.ai&&this.players[e.o]?.ctrl!='garde'||!rz&&t.kind=='b'&&!t.d.w&&!t.cargo?.length)continue;const dx=t.x-e.x,dy=t.y-e.y;if(Math.abs(dx)>R+3||Math.abs(dy)>R+3)continue;const d=this.dist(e,t);if(d>R||!this.seen(t,e.o))continue;let mu=0;if(kam)mu=t.d.cls=='air'?0:1;else for(const w of ws)if(this.canHit(e,w,t)&&(d>=(w.min||0)))mu=Math.max(mu,(MULT[w.t][t.d.arm]||0)*(w.vinf&&t.d.arm=='inf'?w.vinf:1));if(e.d.c4&&t.kind=='b'&&d<R)mu=Math.max(mu,.5);if(mu<=.03)continue;
   let s=d+(1.2-Math.min(1.2,mu))*5;if(t.kind=='b')s+=t.d.w&&t.tid?1:t.d.w?2:t.d.wall?22:9;else if(!t.d.w&&!t.d.kami)s+=2.5;if(t.hp<t.mhp*.35)s-=1;if(t.id==e.tid)s-=1.5;if(s<bs){bs=s;best=t}}return best}
 fire(e,w,i,t){const own=this.players[e.o];let x=e.x,y=e.y;const n=w.n||1;e.last=this.t;const base={o:e.o,sid:e.id,w,x,y,tx:t.x,ty:t.y,tid:t.id,alt:(e.alt||0),t:0,f:t.kind=='g'||e.frc?1:0};
  let dg=w.d;if(w.vinf&&t.d.arm=='inf')dg*=w.vinf;if(e.d.rough&&this.roughAt(e.x,e.y))dg*=e.d.rough;if(w.t=='sam'&&this.jam?.some(j=>!this.ally(j.o,e.o)&&hyp(j.x-t.x,j.y-t.y)<4))dg*=.55;
  this.emit('fire',{x,y,k:e.k,p:w.p||w.t,wt:w.t,tx:t.x,ty:t.y,id:e.id,i,alt:e.alt||0,talt:t.alt||0,o:e.o,tid:t.id,big:dg>150});
  if(w.mark&&t.kind=='u')t.mark=this.t+10;
  if(w.t=='melee'||w.t=='crush'||w.t=='drill'){if(w.swallow&&t.kind=='u'&&t.d.cls!='nav'&&t.mhp<2300){this.emit('swallow',{x:t.x,y:t.y});this.kill(t,e);return}if(w.slow)t.slow=Math.max(t.slow||0,1.2);if(w.root)t.root=w.root;this.dmg(t,dg*(t.d.cls=='air'?0:1),w.t,e,e.x,e.y);return}
  if(w.t=='laser'){this.dmg(t,dg,'laser',e,e.x,e.y);return}
  if(w.t=='feu'||w.t=='gel'){const L=t.kind=='g'?[]:this.nearby(t.x,t.y,w.s2+2).filter(z=>z!==t&&z.o>=0&&!z.under&&!this.ally(z.o,e.o)&&(z.d.cls=='air'&&z.alt>.3)==(t.d.cls=='air'&&t.alt>.3)&&this.dist(t,z)<w.s2);this.dmg(t,dg,w.t,e,e.x,e.y);this.statut(t,w);for(const z of L){this.dmg(z,dg*.5,w.t,e,e.x,e.y);this.statut(z,w,.5)}return}
  if(w.t=='bullet'||w.t=='snipe'){this.dmg(t,dg,w.t,e,e.x,e.y);return}
  if(w.t=='tesla'){let cur=t,seen=new Set([t.id]),px=e.x,py=e.y;const pts=[[e.x,e.y,.6]];for(let c=0;c<=(w.chain||0)&&cur;c++){pts.push([cur.x,cur.y,.2]);const q=cur;this.dmg(q,dg*Math.pow(.65,c),'tesla',e,e.x,e.y);if(w.stun&&q.kind=='u'&&q.d.cls=='veh')q.stun=Math.max(q.stun||0,w.stun);px=q.x;py=q.y;cur=null;let bd=2.8;for(const z of this.nearby(px,py,2.8))if(!seen.has(z.id)&&z.o>=0&&!this.ally(z.o,e.o)&&z.d.cls!='air'&&!z.under){const d=hyp(z.x-px,z.y-py);if(d<bd){bd=d;cur=z}}if(cur)seen.add(cur.id)}this.emit('arc',{pts});return}
  for(let k=0;k<n;k++){const p={...base,d:dg,delay:k*(w.p=='arcr'?.16:w.p=='drone'?.35:.13)};const sc=(w.sc||0)+(w.p=='arc'||w.p=='arca'?.5:0);if(sc){const a=this.rnd()*PI2,r=Math.sqrt(this.rnd())*sc;p.tx+=Math.cos(a)*r;p.ty+=Math.sin(a)*r;p.tid=0}
   const D=hyp(p.tx-x,p.ty-y);const sp={shell:17,rocket:10,missile:14,plasma:15,acid:9,arc:9,arca:8,arcr:9.5,torp:4.5,bomb:0,cocoon:0,flak:20,drone:5.5,harpoon:15,tent:20}[w.p]||14;p.T=w.p=='bomb'||w.p=='cocoon'?.55:Math.max(.12,D/sp);p.arc=/^arc/.test(w.p);p.hom=!p.arc&&w.p!='bomb'&&w.p!='cocoon';if(!p.hom&&!p.arc){p.tx=e.x+(this.rnd()-.5)*.8;p.ty=e.y+(this.rnd()-.5)*.8;p.tid=0}p.id=this.nid++;this.proj.push(p)}}
 // brûlure et gel
 statut(t,w,k=1){if(!t||t.dead||t.kind!='u')return;const el=EVOT[w.t];if(t.d.el==el)return;if(w.burn){t.burn=3;t.brn=Math.max(t.brn||0,w.burn*k)}if(w.gel&&!(t.fz>this.t)){t.gel=(t.gel||0)+w.gel*k*(t.d.arm=='heavy'||t.d.big||t.d.arm=='ship'?.45:t.d.cls=='inf'?1.25:.8);if(t.gel>=1){t.gel=0;t.stun=Math.max(t.stun||0,2.6);t.fz=this.t+4.5;this.emit('gele',{x:t.x,y:t.y,alt:t.alt||0})}}}
 roughAt(x,y){const N=this.N;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const t=this.cell[((y|0)+j)*N+(x|0)+i];if(t==2)return true}return false}
 updProj(dt){const L=this.proj;let n=0;for(const p of L){if(p.delay>0){p.delay-=dt;const s=this.byId.get(p.sid);if(s&&!s.dead){p.x=s.x;p.y=s.y}L[n++]=p;continue}const T=p.tid?this.byId.get(p.tid):null;if(p.hom&&T&&!T.dead&&!T.inside){p.tx=T.x;p.ty=T.y;p.talt=T.alt||0}p.t+=dt;if(p.t<p.T){L[n++]=p;continue}
   const src=this.byId.get(p.sid),w=p.w;const S={o:p.o,x:p.x,y:p.y,kills:0,id:p.sid,d:src?.d,kind:'u',inside:src?.dead?1:0};const shot=src&&!src.dead?src:S;this.emit('hit',{x:p.tx,y:p.ty,p:w.p,alt:w.a&&T?.d?.cls=='air'?T.alt:0,r:w.s||0,wt:w.t,water:this.cell[(p.ty|0)*this.N+(p.tx|0)]==1});
   if(w.s){const air=w.t=='sam'||(T&&T.d.cls=='air');if(p.hom&&T&&!T.dead){this.dmg(T,p.d,w.t,shot,p.x,p.y);for(const e of this.nearby(p.tx,p.ty,w.s+2))if(e!==T&&!e.under&&e.o!=null&&e.k!='ouvrage'&&!this.ally(p.o,e.o)&&(e.d.cls=='air'&&e.alt>.3)==!!air&&hyp(e.x-p.tx,e.y-p.ty)<w.s+(e.kind=='b'?e.s/2:0))this.dmg(e,p.d*.5,w.t,shot,p.x,p.y)}else this.splash(p.tx,p.ty,w.s,p.d,w.t,shot,p.f?null:p.o,air)}
   else if(T&&!T.dead)this.dmg(T,p.d,w.t,shot,p.x,p.y);else if(!T&&p.f)this.dmg({kind:'g',x:p.tx,y:p.ty,d:{}},p.d,w.t,shot,p.x,p.y);
   if(T&&!T.dead){if(w.cor)T.cor=6;if(w.root)T.root=w.root;if(w.slow)T.slow=1.5}
   if(w.pool)this.zones.push({k:'acid',x:p.tx,y:p.ty,r:w.pr||1.7,o:p.o,end:this.t+(w.pt||9)});
   if(w.spawn&&this.ents.length<900){const c=this.near('land',p.tx,p.ty,-1,3);if(c>=0&&this.rnd()<.7){const u=this.addU(w.spawn,p.o,c%this.N+.5,(c/this.N|0)+.5,0);u.life=this.t+35;this.setOrd(u,{t:'amove',x:u.x,y:u.y,cx:u.x,cy:u.y})}}}
  L.length=n}
 // ---------- déplacement
 mvc(u){return u.dig||(u.d.auto&&u.under)?'burrow':this.gT&&u.d.mv=='land'&&this.gT[this.players[u.o].team]?'land:'+this.players[u.o].team:u.d.mv}
 speed(u){let s=u.d.sp;if(u.gel>0)s*=1-.6*u.gel;if(u.slow>0)s*=.6;if(u.root>0||u.stun>0)return 0;if(u.boost>this.t)s*=1.8;if(u.d.sand&&this.map.theme==1)s*=u.d.sand;if(u.under)s*=1.1;if(u.zs)s*=.5;return s}
 go(u,x,y,dt,close=.3){ // renvoie true si arrivé
  const sp=this.speed(u);u.want=1;if(u.d.mv=='air')return this.fly(u,x,y,dt,close);
  const dx=x-u.x,dy=y-u.y,d=hyp(dx,dy);if(d<close){u.want=0;return true}if(!sp){u.want=0;return false}
  const mv=this.mvc(u),N=this.N;let tx=x,ty=y;const uc=(u.y|0)*N+(u.x|0);
  if(d>6||!this.clear(mv,u.x,u.y,x,y,.3)){
   const gk=u.gc;if(!gk||gk.x!=x||gk.y!=y||gk.v!=this.ver[mv=='naval'?'naval':'land']||gk.mv!=mv){const L=this.lab(mv);let lb=L[uc];if(!lb){const q=this.near(mv,u.x,u.y,-1,8);if(q>=0){lb=L[q];if(!this.pass(mv,uc)){u.x+=(q%N+.5-u.x)*.3;u.y+=((q/N|0)+.5-u.y)*.3}}}const ox=u.ord?.cx!=null&&hyp(u.ord.cx-x,u.ord.cy-y)<9?u.ord.cx:x,oy=ox===x?y:u.ord.cy;const c=this.near(mv,ox,oy,lb||-1);u.gc={x,y,mv,v:this.ver[mv=='naval'?'naval':'land'],c}}
   const c=u.gc.c;if(c<0){u.want=0;return true}const f=this.field(mv,c);if(f){let q=uc;if(f[q]==65535){const z=this.near(mv,u.x,u.y,this.lab(mv)[c],8);if(z>=0){q=z;tx=z%N+.5;ty=(z/N|0)+.5}}
     if(q==uc){if(f[q]<=14){const gx=c%N+.5,gy=(c/N|0)+.5;if(d<9&&this.clear(mv,u.x,u.y,x,y,.2)){}else if(hyp(gx-u.x,gy-u.y)<.9){u.want=0;return true}else{tx=gx;ty=gy}}else{let lx=q%N+.5,ly=(q/N|0)+.5;let ok=0;for(let k=0;k<5;k++){let b=q,bv=f[q];const xx=q%N,yy=q/N|0;if(xx<1||yy<1||xx>N-2||yy>N-2)break;for(let a=-1;a<=1;a++)for(let e=-1;e<=1;e++){const r=q+e*N+a;if(f[r]<bv){if(a&&e&&(f[q+a]==65535||f[q+e*N]==65535))continue;bv=f[r];b=r}}if(b==q)break;const nx=b%N+.5,ny=(b/N|0)+.5;if(k&&!this.clear(mv,u.x,u.y,nx,ny,.32))break;q=b;lx=nx;ly=ny;ok=1}tx=lx;ty=ly;}}
   }else{u.want=0;return false}}
  const ax=tx-u.x,ay=ty-u.y,a=hyp(ax,ay);if(a<.01)return false;const want=Math.atan2(ay,ax);const veh=u.d.cls!='inf';let v=sp;
  if(veh){const df=adiff(want,u.ang),tr=(u.d.cls=='nav'?1.7:4.2)*(sp>2.8?1.4:1)*dt;u.ang+=Math.max(-tr,Math.min(tr,df));const ad=Math.abs(df);v*=ad>1.1?.05:ad>.5?.55:1;if(u.d.cls=='nav')v*=1;}else u.ang=want;
  u.spd+=(v-u.spd)*Math.min(1,dt*(veh?4:12));const st=Math.min(u.spd*dt,a);const mx=u.x+ax/a*st,my=u.y+ay/a*st;this.shift(u,mx,my,mv);
  // coincé
  if((u.ct=(u.ct||0)+dt)>1){const m=hyp(u.x-(u.lx??1e9),u.y-(u.ly??1e9));u.lx=u.x;u.ly=u.y;u.ct=0;if(m<sp*.2){u.stuck=(u.stuck||0)+1;if(u.stuck>=2&&d<3.2||u.stuck>9&&d<9){u.want=0;u.stuck=0;return true}if(u.stuck>3){const g=this.rnd()*PI2;this.shift(u,u.x+Math.cos(g)*.35,u.y+Math.sin(g)*.35,mv)}}else u.stuck=0}
  return false}
 shift(u,x,y,mv){const N=this.N,p=(a,b)=>this.pass(mv,(b|0)*N+(a|0));if(p(x,y)){u.x=x;u.y=y}else if(!p(u.x,u.y)){const c=this.near(mv,u.x,u.y,-1,8);if(c>=0){u.x+=(c%N+.5-u.x)*.25;u.y+=((c/N|0)+.5-u.y)*.25}}else if(p(x,u.y))u.x=x;else if(p(u.x,y))u.y=y}
 fly(u,x,y,dt,close){const sp=this.speed(u),dx=x-u.x,dy=y-u.y,d=hyp(dx,dy);u.alt=Math.min(1,u.alt+dt*.8);u.landed=0;const want=Math.atan2(dy,dx);
  if(u.d.hoverfly){if(d<close){u.spd*=.8;return true}const tr=3.2*dt,df=adiff(want,u.ang);u.ang+=Math.max(-tr,Math.min(tr,df));u.spd+=(sp-u.spd)*dt*2.5;const s=Math.min(d,Math.min(u.spd,d*2.5+.3)*dt);u.x+=dx/d*s;u.y+=dy/d*s;return false}
  const df=adiff(want,u.ang),tr=(u.d.rad>1?1.4:2.3)*dt;u.ang+=Math.max(-tr,Math.min(tr,df));u.bank=df;u.spd+=(sp-u.spd)*dt*2;u.x+=Math.cos(u.ang)*u.spd*dt;u.y+=Math.sin(u.ang)*u.spd*dt;return d<Math.max(close,.8)}
 base(u,dt){ // retour à l'aérodrome
  let b=null,bd=1e9;for(const e of this.ents)if(e.kind=='b'&&!e.dead&&e.k=='aerodrome'&&this.ally(e.o,u.o)){const d=hyp(e.x-u.x,e.y-u.y);if(d<bd){bd=d;b=e}}
  if(!b){if(!u.circ)u.circ=[u.x,u.y];const a=this.t*.8+u.id;if(u.d.hoverfly)return;this.fly(u,u.circ[0]+Math.cos(a)*3,u.circ[1]+Math.sin(a)*3,dt,.1);return}
  const s=u.id%6,px=b.x+((s%3)-1)*1.15,py=b.y+(s<3?.55:1.5);const d=hyp(px-u.x,py-u.y);if(u.landed){u.x=px;u.y=py;u.alt=Math.max(0,u.alt-dt);u.spd=0;if(u.alt<=0){if(u.d.ammo&&u.ammo<u.d.ammo){u.rl=(u.rl||0)+dt*this.players[b.o].ratio;const T=u.d.ammo>9?.35:.8;if(u.rl>T){u.rl=0;u.ammo++}}if(u.hp<u.mhp)u.hp=Math.min(u.mhp,u.hp+u.mhp*.05*dt)}return}
  if(d<1.1){u.landed=1;return}const sv=u.alt;this.fly(u,px,py,dt,.5);if(d<5&&!u.d.hoverfly)u.spd=Math.min(u.spd,u.d.sp*Math.max(.35,d/5));if(d<4)u.alt=Math.max(.25,sv-dt*.4)}
 // ---------- unité
 updU(u,dt){const d=u.d,p=this.players[u.o];u.px=u.x;u.py=u.y;u.want=0;if(u.inside){return}
  for(const k of['slow','stun','root','cor','abcd'])if(u[k]>0)u[k]-=dt;for(let i=0;i<u.cd.length;i++)if(u.cd[i]>0)u.cd[i]-=dt;
  if(u.gel>0)u.gel-=dt*.09;if(u.burn>0){u.burn-=dt;this.dmg(u,u.brn*dt,'feu',null);if(u.burn<=0)u.brn=0}if(u.dead)return;if(u.cor>0)this.dmg(u,(d.arm=='inf'?3:9)*dt,'acid',null);if(u.dead)return;if(u.life&&this.t>u.life){this.kill(u,null,false);return}
  if(u.mis){this.mission(u,dt);return}if(u.chute){if(this.t<u.chute)return;u.chute=0;this.emit('drop',{x:u.x,y:u.y})}
  if(d.regen&&u.hp<u.mhp)u.hp=Math.min(u.mhp,u.hp+d.regen*dt);if(u.stun>0)return;
  const o=u.ord;const moving=!!o||u.chase;
  // furtivité
  u.under=d.sub?1:d.burrow?((u.dig||(d.auto&&(o?.t=='move'||o?.t=='amove'&&!u.tid)))?1:0):0;u.camo=(d.camo&&!u.want&&u.idle>2&&this.t-u.last>4)||(d.stealthair&&u.alt>.5&&this.t-u.last>2.5)||(d.camoair)?1:0;if(d.sub&&this.t-u.last<2.5)u.under=0;
  if(d.harv){this.harvest(u,dt);return}
  if(d.heal&&(this.tick+u.id)%10==0){let h=null,w=1;for(const e of this.nearby(u.x,u.y,d.heal.r))if(e.kind=='u'&&e!==u&&this.ally(e.o,u.o)&&e.hp<e.mhp&&(d.heal.inf?e.d.cls=='inf'&&!e.d.robot:(e.d.cls=='veh'||d.heal.robot&&e.d.robot||e.d.robot))){const q=e.hp/e.mhp;e.hp=Math.min(e.mhp,e.hp+d.heal.n*.5);if(q<w){w=q;h=e}}if(h)this.emit('heal',{x:h.x,y:h.y,fx:u.x,fy:u.y,v:d.cls=='veh'})
   if(!o&&!h&&(this.tick+u.id)%40==0){let b=null,bd=9;for(const e of this.nearby(u.x,u.y,9))if(e.kind=='u'&&e!==u&&e.o==u.o&&e.hp<e.mhp*.95&&(d.heal.inf?e.d.cls=='inf'&&!e.d.robot:e.d.cls=='veh'||e.d.robot)){const q=hyp(e.x-u.x,e.y-u.y);if(q<bd){bd=q;b=e}}if(b&&bd>3)this.setOrd(u,{t:'move',x:b.x,y:b.y})}}
  if(d.scav&&(this.tick+u.id)%10==0)for(const z of this.zones)if(z.k=='wreck'&&hyp(z.x-u.x,z.y-u.y)<3.5){p.credits+=Math.round(z.v);z.end=0;this.emit('cash',{x:z.x,y:z.y,v:Math.round(z.v),o:u.o})}
  if(d.defuse&&(this.tick+u.id)%10==0)for(const m of this.mines)if(!this.ally(m.o,u.o)&&hyp(m.x-u.x,m.y-u.y)<d.defuse)m.gone=1;
  if(d.ammo&&u.ammo<=0&&!u.landed){if(o?.t=='attack')u.back=o;u.rtb=1}
  if(u.rtb){if(u.landed&&u.alt<=0&&u.ammo>=d.ammo){u.rtb=0;if(u.back){const t=this.get(u.back.id);if(t)this.setOrd(u,u.back);u.back=null}}else{this.base(u,dt);return}}
  // cible
  const armed=(d.w||d.kami||d.c4)&&!u.dig;let tgt=null;const R=this.range(u);
  if(o?.t=='attack'&&o.id==null)tgt={kind:'g',id:0,x:o.x,y:o.y,s:0,o:-1,alt:0,hp:1,mhp:1,d:{cls:'sol',arm:'build',rad:0}};else if(o?.t=='attack'){tgt=this.get(o.id);if(!tgt||tgt.broken||tgt.inside||!o.force&&this.ally(tgt.o,u.o)||!o.force&&!this.seen(tgt,u.o)&&this.dist(u,tgt)<8){this.setOrd(u,u.q.shift()||null);tgt=null}else if(u.dig&&this.dist(u,tgt)<R+.6){u.dig=0;this.surface(u);this.emit('dust',{x:u.x,y:u.y})}}
  const gd=o?.t=='guard'?this.get(o.id):null,far=gd&&hyp(gd.x-u.x,gd.y-u.y)>7;
  if(gd&&armed&&!far&&gd.byT>this.t-4){const a=this.get(gd.by);if(a&&!this.ally(a.o,u.o)&&!a.inside&&this.seen(a,u.o)&&this.dist(u,a)<R+4&&(d.kami||(d.w||[]).some(w=>this.canHit(u,w,a))))u.prov=a.id}
  if(armed&&!tgt){tgt=u.tid?this.get(u.tid):null;const lim=R+(o?.t=='move'?0:2.5);if(tgt&&(this.dist(u,tgt)>lim+1.5||!this.seen(tgt,u.o)||tgt.inside||this.ally(tgt.o,u.o)))tgt=null;
   if((this.tick+u.id)%8==0){const scan=o?.t=='move'?R:Math.max(R+(d.w&&R>9?0:2.5),6);const n=(o?.t=='move'&&d.cls=='air')||far?null:this.acquire(u,scan);if(far)u.prov=0;tgt=n||null;if(!tgt&&u.prov){const a=this.get(u.prov);if(a&&this.dist(u,a)<14&&this.seen(a,u.o)&&(d.w||[]).some(w=>this.canHit(u,w,a)))tgt=a}u.prov=0}
   u.tid=tgt?tgt.id:0}
  let hold=false;
  if(tgt){const D=this.dist(u,tgt);const free=!far&&(!o||o.t=='amove'||o.t=='attack'||o.t=='patrol'||o.t=='guard');
   if(d.kami){if(D<.7){this.kami(u);return}if(free){this.go(u,tgt.x,tgt.y,dt,.1);hold=true}}
   else{let inR=false;const face=Math.atan2(tgt.y-u.y,tgt.x-u.x);const tur=u.hasT??(u.hasT=!!this.turrets?.[u.k]);const spin=dt*5;
    if(tur){const q=adiff(face,u.tang);u.tang+=Math.max(-spin,Math.min(spin,q))}
    const c4=d.c4&&tgt.kind!='g'&&(tgt.kind!='u'||tgt.d.cls!='inf'&&tgt.d.cls!='air');
    if(c4){if(D<1){hold=true;if(!(u.c4t>this.t)){u.c4t=this.t+5;this.emit('blast',{x:tgt.x,y:tgt.y,r:1.4});u.last=this.t;this.dmg(tgt,d.c4,'nuke',u)}}else if(free&&o?.t=='attack'){this.go(u,tgt.x,tgt.y,dt,.2);hold=true}}
    else for(let i=0;i<(d.w?.length||0);i++){const w=d.w[i];if(!this.canHit(u,w,tgt))continue;if(D>w.r||D<(w.min||0))continue;if(d.ammo&&u.ammo<=0)continue;inR=true;const bomb=w.t=='bomb';const al=bomb?0:Math.abs(adiff(face,tur?u.tang:u.ang));if(al<(d.cls=='air'?.5:.25)||d.cls=='inf'&&!u.want||w.t=='sam'&&!tur){if(u.cd[i]<=0){u.cd[i]=w.c*(.95+this.rnd()*.1);this.fire(u,w,i,tgt);if(d.ammo)u.ammo--;if(tgt.dead)break}}}
    if(!c4){if(d.cls=='air'&&!d.hoverfly){if(free){const D2=hyp(tgt.x-u.x,tgt.y-u.y);if(u.away>0){u.away-=dt;this.fly(u,u.x+Math.cos(u.ang)*6,u.y+Math.sin(u.ang)*6,dt,.1)}else{this.fly(u,tgt.x,tgt.y,dt,.1);if(D2<1.2)u.away=d.w[0].t=='bomb'?1.1:.8}hold=true}}
     else if(inR){if(free){const w0=d.w[0];if(d.cls=='air'&&w0.t=='bomb'){this.go(u,tgt.x,tgt.y,dt,.3);hold=true}else{hold=true;u.want=0;if(!tur){if(d.cls=='inf')u.ang=face;else{const q=adiff(face,u.ang),tr=dt*(d.cls=='nav'?1.6:4);u.ang+=Math.max(-tr,Math.min(tr,q))}}}}}
     else if(free&&(o?.t=='attack'||o||D<R+4&&!(d.w[0].min&&D<d.w[0].min))){const mn=d.w[0].min;if(mn&&D<mn&&o?.t!='attack'){}else if(mn&&D<mn){this.go(u,u.x*2-tgt.x,u.y*2-tgt.y,dt,.2);hold=true}else{this.go(u,tgt.x,tgt.y,dt,.2);hold=true}}}}
  }else if(u.hasT){const q=adiff(u.ang,u.tang);u.tang+=Math.max(-dt*2.5,Math.min(dt*2.5,q))}
  if(!hold&&o){const N=this.N;const done=()=>this.setOrd(u,u.q.shift()||null);
   if(o.t=='move'||o.t=='amove'){if(this.go(u,o.x,o.y,dt,d.cls=='air'?.4:.18))done()}
   else if(o.t=='patrol'){if(this.go(u,o.x,o.y,dt,d.cls=='air'?.6:.3)){const q=[o.x,o.y];o.x=o.bx;o.y=o.by;[o.bx,o.by]=q;o.cx=null;u.gc=null}}
   else if(o.t=='guard'){if(!gd)done();else{const T=gd.inside?this.get(gd.inside)||gd:gd,D=hyp(T.x-u.x,T.y-u.y),k=(T.kind=='b'?T.s/2:T.d.hl)+d.hl+.5;if(D>k+(u.idle>.3?1.3:.35)){const a=o.a;this.go(u,T.x+Math.cos(a)*k,T.y+Math.sin(a)*k,dt,.3);if(u.spd>T.spd+.2&&D<k+1.6&&T.spd>.3)u.spd=T.spd+.2}else u.idle+=dt}}
   else if(o.t=='repont'){const b=this.get(o.id);if(!b||!b.broken&&b.hp>=b.mhp)done();else if(this.dist(u,b)<.6){u.want=0;b.rp+=dt/8;if((this.tick+u.id)%8==0)this.emit('heal',{x:u.x,y:u.y,v:1});if(b.rp>=1){this.fixPont(b,u.o);done()}}else this.go(u,b.x,b.y,dt,.2)}
   else if(o.t=='enter'){const t=this.get(o.id);if(!t||!t.cargo||!this.ally(t.o,u.o))done();else if(this.dist(u,t)<(t.kind=='b'?.9:1.1)&&(t.alt||0)<=1){if(!this.board(u,t))done()}else this.go(u,t.x,t.y,dt,.3)}
   else if(o.t=='unload'){if(this.go(u,o.x,o.y,dt,.6)||(u.stuck>2)){this.unload(u);done()}}
   else if(o.t=='bridge'){const W=this.near('land',u.x,u.y,-1);if((this.tick+u.id)%6==0&&this.doBridge(u,o)){u.abcd=12;done()}else if(this.go(u,o.x,o.y,dt,.5)){this.doBridge(u,o);done()}}
   else if(o.t=='repair'){const b=this.get(o.id);if(!b||u.hp>=u.mhp)done();else this.go(u,b.x,b.y,dt,b.s/2+1.2)}
   else if(o.t=='capture'){const b=this.get(o.id);if(!b||this.ally(b.o,u.o)||b.kind=='b'&&!(d.eng&&canCap(b)))done();else if(this.dist(u,b)<1.1){if(b.capo!=u.o&&this.t-(b.capt??-9)>.5||this.t-(b.capt??-9)>3){b.cap=0;b.capo=u.o;if(b.kind=='b')this.emit('capt0',{x:b.x,y:b.y,o:b.o,by:u.o,k:b.k,f:b.f})}if(b.capo==u.o){b.capt=this.t;b.cap+=dt/(d.capx?4:14);if(b.cap>=1&&b.kind=='b'){this.steal(b,u);return}if(b.cap>=1){b.o=u.o;b.cap=0;this.emit('capture',{x:b.x,y:b.y,o:u.o,k:b.k});done()}}}else this.go(u,b.x,b.y,dt,.2)}
   else if(o.t=='attack'&&u.dig){const t=this.get(o.id);if(t)this.go(u,t.x,t.y,dt,.2)}
   else if(o.t=='attack'&&!tgt)done();
  }else if(!o&&!hold){u.idle+=dt;if(d.cls=='air'&&!tgt){if(!d.hoverfly||d.ammo&&u.ammo<d.ammo||u.landed)this.base(u,dt);else{u.spd*=.9}}}
  if(o||hold)u.circ=null;
  u.entr=d.entrench&&!o&&u.idle>3&&!u.want?1:0;if(u.want&&d.mv!='air')u.idle=0;if(!u.want)u.spd*=.7;
  if(u.boost>this.t&&0)u.x+=0;
 }
 harvest(u,dt){const N=this.N,p=this.players[u.o],o=u.ord;if(o&&o.t!='harvest'){if(o.t=='move'||o.t=='amove'){if(this.go(u,o.x,o.y,dt,.3)){this.setOrd(u,null);u.hs='wait'}}else if(o.t=='enter'){const t=this.get(o.id);if(!t)this.setOrd(u,null);else if(this.dist(u,t)<1.1){if(!this.board(u,t))this.setOrd(u,null)}else this.go(u,t.x,t.y,dt)}else if(o.t=='repair'){const b=this.get(o.id);if(!b||u.hp>=u.mhp)this.setOrd(u,null);else this.go(u,b.x,b.y,dt,b.s/2+1.2)}else this.setOrd(u,null);return}
  if(u.hs=='wait'){u.idle+=dt;return}const CAP=800;
  if(o?.t=='harvest'){u.hc=this.findOre(o.x,o.y,u);u.hs='go';u.ord=null}
  if(!u.hs)u.hs=u.load>=CAP?'ret':'find';
  if(u.hs=='find'){if((this.tick+u.id)%10)return;const h=u.hc>=0&&u.hc!=null?[u.hc%N,u.hc/N|0]:(()=>{const b=this.ref(u);return b?[b.x,b.y]:[u.x,u.y]})();u.hc=this.findOre(h[0]+.5,h[1]+.5,u);u.hs=u.hc<0?(u.load?'ret':'find'):'go'}
  else if(u.hs=='go'){if(!(this.oreA[u.hc]>0)){u.hs='find';return}if(this.go(u,u.hc%N+.5,(u.hc/N|0)+.5,dt,.55)){if(hyp(u.hc%N+.5-u.x,(u.hc/N|0)+.5-u.y)<1.6)u.hs='dig2';else{u.hc=-1;u.hs='find'}}}
  else if(u.hs=='dig2'){const k=this.oreK[u.hc],q=Math.min(this.oreA[u.hc],75*dt,(CAP-u.load));this.oreA[u.hc]-=q;u.load+=q*(k==0?1.25:1);u.dg=this.t;if(u.load>=CAP-1)u.hs='ret';else if(this.oreA[u.hc]<=0)u.hs='find'}
  else if(u.hs=='ret'){const b=this.ref(u);if(!b){u.idle+=dt;return}const ex=[b.x,b.j+b.s+.6];if(this.dist(u,b)<1.0||this.go(u,ex[0],ex[1],dt,.6)){if(this.dist(u,b)<2.2){const q=Math.min(u.load,300*dt),room=Math.max(0,p.cap-p.credits);const g=Math.min(q,room);p.credits+=g*(p.eco||1);p.st.m+=g;u.load-=g;u.dg=this.t;if(room<=0&&this.t-(p.fullT||-99)>30){p.fullT=this.t;this.emit('full',{o:u.o})}if(u.load<=0.5){u.load=0;u.hs='find'}}}}}
 ref(u){let b=null,bd=1e9;for(const e of this.ents)if(e.kind=='b'&&!e.dead&&e.k=='raffinerie'&&e.o==u.o){const d=hyp(e.x-u.x,e.y-u.y)-(e.id==u.home?3:0);if(d<bd){bd=d;b=e}}return b}
 findOre(x,y,u){const N=this.N,mv=this.mvc(u),L=this.lab(mv),uc=(u.y|0)*N+(u.x|0),lb=L[uc]||L[Math.max(0,this.near(mv,u.x,u.y,-1))];let b=-1,bs=1e9;const tk=new Set();for(const e of this.ents)if(e!==u&&e.kind=='u'&&!e.dead&&e.d.harv&&e.hc>=0)tk.add(e.hc);for(const c of this.oreList){if(this.oreA[c]<40||L[c]!=lb||this.occ[c])continue;const d=hyp(c%N+.5-x,(c/N|0)+.5-y)+hyp(c%N+.5-u.x,(c/N|0)+.5-u.y)*.25+(tk.has(c)?2.5:0)-(this.oreK[c]==0?1.5:0);if(d<bs){bs=d;b=c}}return b}
 updB(b,dt){const d=b.d;if(b.kind=='n'){if(b.o>=0&&b.k=='derrick'){const p=this.players[b.o];if(p.credits<p.cap)p.credits+=9*dt}return}
  if(b.o<0)return;const p=this.players[b.o];const on=p.ratio>=1;
  if(b.todo){const T=b.todo;if(T.w>0){T.w-=dt;return}const r=Math.min(1-T.p,dt/T.T),c=T.c*r;if(p.credits<c)return;p.credits-=c;p.out=(p.out||0)+c;T.p+=r;b.hp=Math.min(b.mhp,b.hp+b.mhp*.9*r);if(T.p>=.9999)b.todo=null;return}
  if((b.k=='fil'||b.k=='pilier')&&on&&(this.tick+b.id)%10==0){let z=0;for(const q of this.nearby(b.x,b.y,2))if(q.kind=='u'&&q.d.cls!='air'&&!q.under&&!this.ally(q.o,b.o)&&this.dist(q,b)<(q.d.cls=='inf'?.4:.75)){this.dmg(q,60,'tesla',b);z=q}if(z)this.emit('elec',{x:z.x,y:z.y,fx:b.x,fy:b.y})}
  if(b.fz>this.t)return;if(this.t-b.born<1.2)return;
  if(b.evp){const E=EVOB[b.k],V=b.evp;if(!p.has[EVO[V.el].lab]){p.credits+=V.c;b.evp=null}else{const r=Math.min(1-V.p,dt/E.t*(on?1:.5)),c=E.c*r;if(p.credits>=c){p.credits-=c;V.c+=c;p.out=(p.out||0)+c;V.p+=r;if(V.p>=.9999){b.evo=V.el;b.evp=null;b.d=defB(b.k,b.evo);b.tid=0;b.cd=[0];this.updPlayers();this.emit('evolue',{x:b.x,y:b.y,o:b.o,k:b.k,f:b.f,el:b.evo,id:b.id})}}}}
  if(b.rep){if(b.hp>=b.mhp){b.rep=false;this.emit('rep',{o:b.o,s:'fin',k:b.k,f:b.f})}else{const c=d.cost*.35/22*dt;if(p.credits>c){p.credits-=c;p.out=(p.out||0)+c;b.hp=Math.min(b.mhp,b.hp+b.mhp/22*dt)}}}
  if(b.k=='bouclier'){if(on)b.sh=Math.min(b.msh,b.sh+(this.t-(b.hit||-9)>5?90:18)*dt);else b.sh=0}
  if(CHT[b.k]&&on&&!(b.charge>=1)){b.charge=(b.charge||0)+dt/CHT[b.k];if(b.charge>=1){b.charge=1;if(b.k=='superarme')this.emit('superready',{o:b.o});else this.emit('spready',{o:b.o,k:Object.keys(SP).find(k=>SP[k].b==b.k)})}}
  if(b.k=='aerodrome'&&on)for(const k of['recon','para']){const z=SP[k];if(!(b[z.c]>=1)&&this.spTech(p,k)){b[z.c]=(b[z.c]||0)+dt/z.T;if(b[z.c]>=1){b[z.c]=1;this.emit('spready',{o:b.o,k})}}}
  if(b.k=='reparation'&&on&&(this.tick+b.id)%10==0)for(const e of this.nearby(b.x,b.y,3.6))if(e.kind=='u'&&this.ally(e.o,b.o)&&e.hp<e.mhp&&(e.d.cls=='veh'||e.d.robot)){const c=e.d.cost*.012;if(p.credits>c){p.credits-=c;e.hp=Math.min(e.mhp,e.hp+e.mhp*.035);this.emit('heal',{x:e.x,y:e.y,fx:b.x,fy:b.y,v:1})}}
  if(b.cargo?.length){for(const c of b.cargo){for(let i=0;i<c.cd.length;i++)if(c.cd[i]>0)c.cd[i]-=dt}if((this.tick+b.id)%6==0){const f=b.cargo.find(c=>c.d.w);if(f){const w0=f.d.w[0];b.tid=this.acquire({...f,x:b.x,y:b.y,id:b.id,tid:b.tid,o:b.o,d:f.d},w0.r+1.5)?.id||0}}const t=this.get(b.tid);if(t)for(const c of b.cargo){const w=c.d.w?.[0];if(w&&c.cd[0]<=0&&this.canHit(c,w,t)&&this.dist(b,t)<w.r+1.5){c.cd[0]=w.c*.8;c.x=b.x;c.y=b.y;this.fire(c,w,0,t);c.x=b.x}}}
  if(d.w){if(!on)return;const w=d.w[0];if(b.cd[0]>0)b.cd[0]-=dt;let t=b.force?(b.force.x!=null?{kind:'g',id:0,x:b.force.x,y:b.force.y,s:0,o:-1,alt:0,hp:1,d:{cls:'sol',arm:'build',rad:0}}:this.get(b.force)):null;if(b.force&&(!t||t.broken))b.force=0;b.frc=b.force?1:0;if(t&&(this.dist(b,t)>w.r||!this.canHit(b,w,t))){t=null}if(!t){t=this.get(b.tid);if(t&&(this.dist(b,t)>w.r||!this.seen(t,b.o)||t.inside))t=null;if((this.tick+b.id)%6==0)t=this.acquire(b,w.r)||null}b.tid=t?.id||0;
   if(t){const f=Math.atan2(t.y-b.y,t.x-b.x),q=adiff(f,b.ang);b.ang+=Math.max(-dt*4,Math.min(dt*4,q));if(b.cd[0]<=0&&(Math.abs(q)<.25||b.k=='tesla')){b.cd[0]=w.c;this.fire(b,w,0,t)}}}}
 // ---------- production
 tf(p,k,isB){const n=isB?p.has.qg||0:p.fac[U[k].f][FACT[U[k].cls]]||0;return Math.max(.5,1-.1*Math.max(0,n-1))}
 prod(p,dt){const pay=(q,cost,T,f)=>{if(q.hold)return false;const r=dt/T*f;const c=Math.min(cost-q.paid,cost*r);if(p.credits<c||p.credits<=0){if(c>0)return false}p.credits-=c;q.paid+=c;p.out=(p.out||0)+c;q.pr=Math.min(1,q.pr+r);return q.pr>=.9999};
  const lp=p.ratio<1?.5:1;for(const k of['bat','def']){const q=p.q[k];if(!q)continue;if(!this.reqOk(p,q.k,true)){p.credits+=q.paid;p.q[k]=null;continue}if(pay(q,B[q.k].cost,B[q.k].time*this.tf(p,q.k,true),lp*(p.boost||1))){p.credits-=Math.max(0,B[q.k].cost-q.paid);p.ready[k]=q.k;(p.rf??={})[k]=q.f;p.q[k]=null;this.emit('ready',{o:p.i,k:q.k})}}
  for(const[k,f]of[['inf','caserne'],['veh','usine'],['air','aerodrome'],['nav','naval']]){const Q=p.q[k];if(!Q.length)continue;const q=Q[0],n=p.fac[U[q.k].f][f]||0;if(!this.reqOk(p,q.k)){p.credits+=q.paid;Q.shift();continue}
   if(pay(q,U[q.k].cost,U[q.k].time*this.tf(p,q.k),lp*(p.boost||1))){let best=null;const L=this.ents.filter(e=>e.kind=='b'&&!e.dead&&e.o==p.i&&e.k==f&&e.f==U[q.k].f&&(!U[q.k].el||e.evo==U[q.k].el));best=L.find(b=>b.prim)||L[(p.rr=(p.rr||0)+1)%L.length];const d=U[q.k];let x=best.x,y=best.y+.6;if(k!='air')[x,y]=this.exit(best,d.mv);const u=this.addU(q.k,p.i,x,y,Math.PI/2);if(k=='air'){u.alt=.1}if(best.rally&&!d.harv){const j=()=>(this.rnd()-.5)*2;this.setOrd(u,{t:'move',x:best.rally[0]+j(),y:best.rally[1]+j(),cx:best.rally[0],cy:best.rally[1]})}else if(!d.harv&&k!='air'){this.setOrd(u,{t:'move',x:x+(this.rnd()-.5)*3,y:y+1+this.rnd()*2})}
    p.st.b++;p.cnt[q.k]=(p.cnt[q.k]||0)+1;this.emit('unit',{o:p.i,k:q.k,id:u.id});q.paid=0;q.pr=0;if(--q.n<=0)Q.shift()}}}
 defeat(p){if(!p.alive)return;p.alive=false;for(const e of this.ents)if(!e.dead&&e.o==p.i){if(e.kind=='n')e.o=-1;else this.kill(e,null)}this.emit('defeat',{o:p.i});this.checkEnd()}
 checkEnd(){if(this.mi)return;const T=new Set(this.players.filter(p=>p.alive).map(p=>p.team));if(this.over)return;if(T.size<=1)this.over={team:[...T][0]};else if(this.human>=0&&!this.players[this.human].alive&&!T.has(this.players[this.human].team))this.over={team:-1};if(this.over)this.emit('over',{})}
 updVis(){if(this.human<0||this.reveal){return}const N=this.N,v=this.vis,x=this.expl;if(this.sat=this.ents.some(e=>e.k=='satellite'&&!e.dead&&e.charge>=1&&this.ally(e.o,this.human)&&this.players[e.o].ratio>=1)){v.fill(1);x.fill(1);return}v.fill(0);for(const e of this.ents){if(e.dead||e.inside||e.o<0||!this.ally(e.o,this.human))continue;const r=e.d.sight||6,r2=r*r,cx=e.x|0,cy=e.y|0;for(let j=Math.max(0,cy-r);j<=Math.min(N-1,cy+r);j++){const dy=j-cy,w=Math.sqrt(r2-dy*dy)|0;const a=j*N+Math.max(0,cx-w),b=j*N+Math.min(N-1,cx+w);for(let c=a;c<=b;c++){v[c]=1;x[c]=1}}}}
 // ---------- pas
 step(){const dt=DT;this.t+=dt;this.tick++;this.newFields=0;const N=this.N;
  if(this.tick%10==0){this.updPlayers();for(const p of this.players)if(p.alive&&p.i>=0){let a=0;for(const e of this.ents)if(e.o==p.i&&!e.dead&&(e.kind=='b'&&!e.d.wall||e.d.mcv||p.sb&&e.kind=='u'&&!e.mis)){a=1;break}if(!a)this.defeat(p)}
   this.shields=this.ents.filter(e=>e.k=='bouclier'&&!e.dead&&e.kind=='b'&&e.sh>0);this.aegis=this.ents.filter(e=>e.d.aegis&&!e.dead&&!e.inside);this.jam=this.ents.filter(e=>e.d.aajam&&!e.dead&&e.alt>.5);
   const dets=this.ents.filter(e=>e.d.det&&!e.dead&&!e.inside&&(e.kind!='b'||e.o>=0&&this.players[e.o].ratio>=1));for(const e of this.ents)if(!e.dead&&(e.under||e.camo||e.d.camo||e.d.sub)&&e.o>=0){for(const q of dets)if(!this.ally(q.o,e.o)&&hyp(q.x-e.x,q.y-e.y)<q.d.det)(e.det??={})[this.players[q.o].team]=this.t+1;if(e.camo||e.under)for(const q of this.nearby(e.x,e.y,1.6))if(q.kind=='u'&&q.o>=0&&!e.under&&!this.ally(q.o,e.o)&&e.d.cls!='air'&&hyp(q.x-e.x,q.y-e.y)<1.5)(e.det??={})[this.players[q.o].team]=this.t+1}
   for(const m of this.mines){if(this.t<m.arm)continue;for(const e of this.nearby(m.x,m.y,1))if(e.kind=='u'&&e.d.cls=='veh'&&!this.ally(e.o,m.o)&&!e.d.hover&&!e.under){m.gone=1;this.emit('blast',{x:m.x,y:m.y,r:1.2});this.splash(m.x,m.y,1.3,520,'cannon',{o:m.o,x:m.x,y:m.y},m.o);break}}this.mines=this.mines.filter(m=>!m.gone);
   for(const e of this.ents)if(e.kind=='u'){e.zs=0;e.inTr=0}for(const z of this.zones)if(z.k!='wreck')for(const e of this.nearby(z.x,z.y,z.r))if(e.kind=='u'&&e.d.cls!='air'&&hyp(e.x-z.x,e.y-z.y)<z.r){if(z.k=='trench'){if(this.ally(e.o,z.o)){if(e.d.cls=='inf')e.inTr=1}else if(e.d.cls=='veh'&&!e.d.hover)e.zs=1}else if(!this.ally(e.o,z.o)){if(z.k=='feu'){if(e.d.el!='feu'){e.burn=2;e.brn=Math.max(e.brn||0,14)}this.dmg(e,14*(z.m||1),'feu',null)}else{if(e.d.el!='chim')e.cor=Math.max(e.cor,1.5);this.dmg(e,14*(z.m||1),'acid',null)}}}this.zones=this.zones.filter(z=>z.end>this.t)}
  if(this.cfg.coffres)this.coffres();if(this.mi&&this.tick%10==5)this.mi.pas();
  if(this.tick%100==0)for(const c of this.oreList)if(this.oreA[c]>0&&this.oreA[c]<this.oreM[c])this.oreA[c]+=4;
  for(const p of this.players)if(p.alive){this.prod(p,dt);if(p.ai)p.ai.think(this,dt)}
  for(let i=0,n=this.ents.length;i<n;i++){const e=this.ents[i];if(e.dead)continue;if(e.kind=='u')this.updU(e,dt);else this.updB(e,dt)}
  this.collide();this.updProj(dt);
  for(const n of this.nukes){n.t+=dt;if(n.k=='laser'){const t=this.get(n.id);if(t&&t.o!=n.o&&this.ally(t.o,n.o))n.done=1;else if(n.t>=n.T&&!n.done){n.done=1;this.emit('laser1',{x:n.x,y:n.y,s:t?.s||2,o:n.o});if(t&&!this.ally(t.o,n.o)){this.kill(t,{o:n.o,x:n.x,y:n.y});const V=this.players[t.o];if(V){V.lastHit=this.t;V.hitAt=[n.x,n.y]}}}continue}if(n.t>=n.T&&!n.done){n.done=1;const src={o:n.o,x:n.x,y:n.y};const el=n.el,R=(n.f=='P'?4.2:5.5)*(el=='expl'?1.35:el=='laser'?.85:1),D=(n.f=='C'?3000:n.f=='P'?4500:1700)*({chim:.6,laser:1.5,feu:.8,glace:.3,expl:1.2}[el]||1);if(el=='chim')this.zones.push({k:'acid',x:n.x,y:n.y,r:6,o:n.o,end:this.t+40,m:3});if(el=='feu')this.zones.push({k:'feu',x:n.x,y:n.y,r:5.5,o:n.o,end:this.t+22,m:3});if(el=='glace')for(const e of this.nearby(n.x,n.y,8))if(!this.ally(e.o,n.o)&&e.k!='ouvrage'&&hyp(e.x-n.x,e.y-n.y)<7.5){if(e.kind=='u'){e.stun=Math.max(e.stun||0,14);e.fz=this.t+14}else if(e.kind=='b')e.fz=this.t+16}this.splash(n.x,n.y,R,D,'nuke',src,null);this.emit('nuke',{x:n.x,y:n.y,f:n.f,el:n.el});if(n.f=='L'){for(let i=0;i<16;i++){const c=this.near('land',n.x+(this.rnd()-.5)*6,n.y+(this.rnd()-.5)*6,-1,8);if(c>=0){const u=this.addU(i%4?'larve':'cracheur',n.o,c%N+.5,(c/N|0)+.5);u.life=this.t+60;this.setOrd(u,{t:'amove',x:n.x,y:n.y,cx:n.x,cy:n.y})}}this.zones.push({k:'acid',x:n.x,y:n.y,r:4,o:n.o,end:this.t+15})}}}this.nukes=this.nukes.filter(n=>!n.done);
  if(this.tick%20==0){this.ents=this.ents.filter(e=>{if(e.dead){this.byId.delete(e.id);return false}return true})}
  if(this.tick%5==0)this.updVis();if(this.tick%(this.hi.dt*20)==1)this.releve()}
 // courbes de fin de partie : [argent, récolte cumulée, infanterie, véhicules, avions, navires, technologie] par joueur
 releve(){const H=this.hi,n=this.players.map(()=>[0,0,0,0]),I={inf:0,veh:1,air:2,nav:3};for(const e of this.ents)if(!e.dead&&e.o>=0){if(e.kind=='u'){if(!e.mis)n[e.o][I[e.d.cls]]++}else if(e.kind=='b'&&!e.todo){const p=this.players[e.o];(p.tk??={})[e.k]=1;if(e.evo)p.tk[e.k+'~'+e.evo]=1}}
  for(const p of this.players)H.p[p.i].push([Math.round(p.credits),Math.round(p.st.m),...n[p.i],Object.keys(p.tk||{}).filter(k=>k!='mur'&&k!='fil').length]);if(H.p[0].length>360){H.dt*=2;H.p=H.p.map(L=>L.filter((_,i)=>i%2==0))}}
 // ---------- coffres au trésor
 coffres(){const N=this.N,q=[0,95,50,24][this.cfg.coffres]||50,mx=[0,3,6,12][this.cfg.coffres]||6;
  if(this.t>=this.boxT){this.boxT=this.t+q*(.6+this.rnd()*.8);if(this.boxes.length<mx)for(let k=0;k<40;k++){const c=this.rnd()*N*N|0,x=c%N+.5,y=(c/N|0)+.5;if(this.cell[c]!=0||this.occ[c]||this.oreA[c]>0||this.players.some(p=>hyp(p.home[0]-x,p.home[1]-y)<11))continue;const L=this.lab('land');const h=this.players[0].home,l0=L[Math.max(0,this.near('land',h[0]+4,h[1]+4,-1))];if(L[c]!=l0)continue;this.boxes.push({id:this.nid++,x,y,t:this.t});this.emit('coffre',{x,y});break}}
  if(this.tick%4==0&&this.boxes.length)this.boxes=this.boxes.filter(b=>{for(const u of this.nearby(b.x,b.y,1.4))if(u.kind=='u'&&u.d.cls!='air'&&!u.under&&hyp(u.x-b.x,u.y-b.y)<.5+u.d.hl*.8){this.ouvre(b,u);return false}return true})}
 ouvre(b,u){const p=this.players[u.o],r=this.rnd();let s,n=0,k=null;const pose=(k,a)=>{const c=this.near('land',b.x+Math.cos(a)*1.2,b.y+Math.sin(a)*1.2,-1,6);if(c>=0)this.addU(k,p.i,c%this.N+.5,(c/this.N|0)+.5,a)};
  if(r<.45){s='or';n=(4+(this.rnd()*17|0))*100;p.credits+=n}
  else if(r<.67){s='soldats';k={C:'fusilier',P:'droide',L:'larve'}[p.f];n=3+(this.rnd()*3|0);for(let i=0;i<n;i++)pose(k,i*PI2/n)}
  else if(r<.86){const L=unitsOf(p.f,'veh').filter(k=>!U[k].harv&&!U[k].mcv&&!U[k].max&&!U[k].el&&this.techOk(p,k));if(!L.length){p.credits+=800;s='or';n=800}else{k=L[this.rnd()*L.length|0];s='vehicule';n=1;pose(k,this.rnd()*PI2)}}
  else{s='soin';for(const e of this.ents)if(!e.dead&&e.o==p.i&&!e.todo&&e.hp<e.mhp){e.hp=e.mhp;n++}}
  this.emit('tresor',{x:b.x,y:b.y,o:p.i,s,n,k})}
 er(u,dx,dy,d){const h=u.d.hl,w=u.d.hw,c=(dx*Math.cos(u.ang)+dy*Math.sin(u.ang))/d,q=c*c;return h*w/Math.sqrt(w*w*q+h*h*(1-q))}
 collide(){const N=this.N,H=this.head;const L=this.ents;const cells=[];for(let i=0;i<L.length;i++){const e=L[i];e.nx=-1;if(e.kind!='u'||e.dead||e.inside||e.d.cls=='air'&&e.landed)continue;const c=(e.y|0)*N+(e.x|0);e.nx=H[c];if(H[c]<0)cells.push(c);H[c]=i}
  for(const c of cells){for(let i=H[c];i>=0;i=L[i].nx){const a=L[i],R=Math.ceil(a.d.hl*2),air=a.d.cls=='air';for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){const q=c+dy*N+dx;if(q<0||q>=N*N)continue;for(let j=H[q];j>=0;j=L[j].nx){if(j==i)continue;const b=L[j];if(b.d.hl>a.d.hl||b.d.hl==a.d.hl&&j<i)continue;if((b.d.cls=='air')!=air||!!a.under!=!!b.under||b.dead||a.dead)continue;const x=b.x-a.x,y=b.y-a.y,d2=x*x+y*y,mx=a.d.hl+b.d.hl+.12;if(d2>=mx*mx)continue;const am=this.ally(a.o,b.o);if(am&&(a.ord?.t=='enter'&&a.ord.id==b.id||b.ord?.t=='enter'&&b.ord.id==a.id))continue;const d0=Math.sqrt(d2)||.01,rr=(this.er(a,x,y,d0)+this.er(b,x,y,d0))*(air?.75:am?a.hs&&b.hs?.8:1.03:.72)+(am&&!air?.08:0);if(d2>=rr*rr)continue;
      if(!am){const cr=(u,v)=>{if(u.d.crush&&v.d.cls=='inf'&&!v.d.big&&u.want){if(v.d.kami)this.kami(v);else this.kill(v,u);return true}};if(cr(a,b)||cr(b,a))continue}
      const d=Math.sqrt(d2)||.01,ov=(rr-d)*.5;const nx=x/d||.7,ny=y/d||.7;let wa=.5,wb=.5;const ma=a.d.rad*(a.want?1:1.0),mb=b.d.rad;if(a.want&&!b.want){wa=.35;wb=.65}else if(!a.want&&b.want){wa=.65;wb=.35}if(a.hs=='dig2'||a.tid&&!a.want){wa*=.4}if(b.hs=='dig2'||b.tid&&!b.want){wb*=.4}if(ma>mb*1.6){wa*=.15}else if(mb>ma*1.6){wb*=.15}
      const sd=a.want&&b.want?.25:0;if(air){a.x-=nx*ov*wa*.5;a.y-=ny*ov*wa*.5;b.x+=nx*ov*wb*.5;b.y+=ny*ov*wb*.5}else{this.shift(a,a.x-(nx-ny*sd)*ov*wa*1.4,a.y-(ny+nx*sd)*ov*wa*1.4,this.mvc(a));this.shift(b,b.x+(nx-ny*sd)*ov*wb*1.4,b.y+(ny+nx*sd)*ov*wb*1.4,this.mvc(b))}}}}}
  for(const c of cells)H[c]=-1}
 // ---------- sauvegarde / restauration
 save(){const B64=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
  const O={v:1,map:this.map.id,carte:this.map.perso?enTexte(this.map.doc):undefined,cfg:this.cfg,arr:{},ents:[],pl:[]};for(const k of ARR)O.arr[k]=B64(this[k]);for(const k of['t','tick','nid','sd','over','human','reveal','zones','mines','nukes','boxes','boxT','ver','hi'])O[k]=this[k];O.proj=this.proj;if(this.mi)O.mi=this.mi.st;
  O.ents=this.ents.filter(e=>!e.dead||e.kind=='u').map(e=>{const q={...e};if(e.kind!='n')delete q.d;if(e.cargo)q.cargo=e.cargo.map(c=>c.id);delete q.at;delete q.fl;delete q.src;return q});
  O.pl=this.players.map(p=>{const q={...p};if(p.ai){const{p:_,c,...r}=p.ai;q.ai=r}return q});return O}
 static load(map,O){const S=Object.create(Sim.prototype),un=(b,T)=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new T(u.buffer)};
  Object.assign(S,{map,ev:[],labels:{},fields:new Map(),newFields:0,byId:new Map(),cfg:O.cfg,shields:[],aegis:[],jam:[]});for(const k of['t','tick','nid','sd','over','human','reveal','zones','mines','nukes','boxes','boxT','ver','proj','hi'])S[k]=O[k];S.hi??={dt:10,p:O.pl.map(()=>[])};
  const N=S.N=map.W+map.H,T={cell:Uint8Array,occ:Int32Array,oreA:Float32Array,oreM:Float32Array,oreK:Uint8Array,brg:Int32Array,gate:Uint8Array,vis:Uint8Array,expl:Uint8Array};for(const k of ARR)S[k]=un(O.arr[k],T[k]);S.head=new Int32Array(N*N).fill(-1);S.oreList=map.ore.map(o=>o[1]*N+o[0]);
  S.ents=O.ents;for(const e of S.ents){if(e.kind=='b')e.d=defB(e.k,e.evo);else if(e.kind=='u')e.d=U[e.k];S.byId.set(e.id,e)}for(const e of S.ents)if(e.cargo)e.cargo=e.cargo.map(i=>S.byId.get(i)).filter(Boolean);S.ponts=S.ents.filter(e=>e.k=='ouvrage'&&!e.dead);
  S.players=O.pl;for(const p of S.players)if(p.ai){const a=p.ai,sd=S.sd,bo=p.boost;p.ai=new AI(S,p,a.lvl);S.sd=sd;p.boost=bo;Object.assign(p.ai,a)}
  S.gT=null;S.gates();if(map.mi)S.mi=new Mission(S,map.mi,O.mi);S.shields=S.ents.filter(e=>e.k=='bouclier'&&!e.dead&&e.sh>0);S.aegis=S.ents.filter(e=>e.d.aegis&&!e.dead&&!e.inside);S.jam=S.ents.filter(e=>e.d.aajam&&!e.dead&&e.alt>.5);S.updVis();return S}
}
const ARR=['cell','occ','oreA','oreM','oreK','brg','gate','vis','expl'];
