// Missions du mode histoire : objectifs, échecs, événements. Tourne dans la simulation ; « st » est sauvegardé avec la partie.
import {U} from './data.js';
const hyp=Math.hypot;
export class Mission{
 constructor(S,D,st){Object.assign(this,{S,D,st:st||{ok:{},vu:{},ev:{},ten:{},fin:0,t0:{}}});if(!st){let n=0;for(const e of S.ents)if(e.kind=='n'&&e.k!='ouvrage'){const t=D.neu?.[n++];if(t)e.tag=t}for(const e of S.ents){const q=e.src;if(q?.pa&&e.kind=='u')S.setOrd(e,{t:'patrol',x:q.pa[0],y:q.pa[1],cx:q.pa[0],cy:q.pa[1],bx:e.x,by:e.y});if(q?.hp)e.hp=e.mhp*q.hp}for(const p of S.players)if(p.cr0!=null)p.credits=p.cr0}for(const o of D.obj)if(o.t=='capturer')for(const e of S.ents)if(e.kind=='b'&&e.tag==o.tag)e.cib=1;for(const o of D.obj)if(o.t=='capturer'||o.t=='tenir')for(const e of S.ents)if(e.kind=='n'&&e.tag==o.tag)e.inv=1}
 get me(){return this.S.players[this.S.human>=0?this.S.human:0]}
 tag(t){return this.S.ents.filter(e=>!e.dead&&e.tag==t)}
 // avancement d'un objectif : [fait, total]
 etat(o){const S=this.S,p=this.me,me=p.i,E=S.ents;switch(o.t){
  case'construire':return[Math.min(o.n||1,p.cnt?.[o.k]||0),o.n||1];
  case'evoluer':return[Math.min(o.n||1,E.filter(e=>!e.dead&&e.o==me&&e.kind=='b'&&(!o.k||e.k==o.k)&&e.evo&&(!o.el||e.evo==o.el)).length),o.n||1];
  case'produire':return[Math.min(o.n,E.filter(e=>!e.dead&&e.kind=='u'&&e.o==me&&(o.k?e.k==o.k:o.el?e.d.el==o.el:e.d.cls==o.cls&&!e.d.harv)).length),o.n];
  case'recolter':return[Math.min(o.n,Math.floor(p.st.m)),o.n];
  case'detruire':{const n=this.tag(o.tag).filter(e=>e.o!=me).length;this.st.t0[o.id]??=n;const T=o.n||this.st.t0[o.id];return[Math.max(0,Math.min(T,this.st.t0[o.id]-n)),T]}
  case'raser':return[o.p.filter(i=>!S.players[i].alive).length,o.p.length];
  case'capturer':return[Math.min(o.n,this.tag(o.tag).filter(e=>e.o==me).length),o.n];
  case'amener':return[Math.min(o.n,E.filter(e=>!e.dead&&e.kind=='u'&&e.o==me&&(!o.tag||e.tag==o.tag)&&hyp(e.x-o.z[0],e.y-o.z[1])<o.z[2]).length),o.n];
  case'survivre':return[Math.min(o.s,Math.floor(S.t-(this.st.vu[o.id]||0))),o.s];
  case'tenir':return[Math.min(o.s,Math.floor(this.st.ten[o.id]||0)),o.s]}return[0,1]}
 visible(o){return!o.ap||o.ap.every(i=>this.st.ok[i])}
 // chaque demi-seconde
 pas(){const S=this.S,D=this.D,st=this.st;if(st.fin)return;const me=this.me;S.updPlayers();
  for(const o of D.obj){if(st.ok[o.id]||!this.visible(o))continue;if(st.vu[o.id]==null){st.vu[o.id]=S.t;if(S.t>1)S.emit('objectif',{s:'neuf',txt:o.txt})}
   if(o.t=='tenir'&&this.tag(o.tag).filter(e=>e.o==me.i).length>=o.n)st.ten[o.id]=(st.ten[o.id]||0)+.5;
   const[a,b]=this.etat(o);if(a>=b){st.ok[o.id]=1;S.emit('objectif',{s:'ok',txt:o.txt})}
   else if(o.t=='capturer'&&this.tag(o.tag).length<o.n)return this.fin(false,'Il ne reste plus assez de bâtiments à capturer.');
   else if(o.t=='amener'&&(o.tag||me.sb)&&S.ents.filter(e=>!e.dead&&e.kind=='u'&&e.o==me.i&&(!o.tag||e.tag==o.tag)).length<o.n)return this.fin(false,'Trop de pertes : l’objectif ne peut plus être atteint.')}
  for(const f of D.echec||[]){if(f.t=='garder'&&this.tag(f.tag).filter(e=>e.o==me.i).length<(f.n||1))return this.fin(false,f.txt);if(f.t=='temps'&&S.t>f.s&&!(f.id&&st.ok[f.id]))return this.fin(false,f.txt);if(f.t=='ingenieurs'){const o=D.obj.find(o=>o.t=='capturer'&&!st.ok[o.id]);if(o){const[a,b]=this.etat(o),n=S.ents.filter(e=>!e.dead&&e.o==me.i&&e.d.eng).length;if(n<b-a&&!me.fac[me.f]?.caserne)return this.fin(false,'Plus assez d’ingénieurs pour capturer les objectifs.')}}}
  if(!me.alive)return this.fin(false,'Toutes vos forces ont été détruites.');
  (D.ev||[]).forEach((e,i)=>{const s=st.ev[i]??={n:0,t:null};if(e.n&&s.n>=e.n||s.n&&!e.rep)return;if(s.t==null){if(e.ap&&!e.ap.every(k=>st.ok[k]))return;s.t=S.t+(e.t||0)}if(S.t<s.t)return;if(e.si&&st.ok[e.si])return;s.n++;s.t=e.rep?S.t+e.rep:null;this.joue(e,s.n)});
  if(D.obj.every(o=>st.ok[o.id]))this.fin(true)}
 joue(e,n){const S=this.S;if(e.msg)S.emit('ordre',{txt:e.msg,x:e.a?.[0],y:e.a?.[1]});if(e.cr){this.me.credits+=e.cr}if(e.u){const p=S.players[e.o];if(!p.alive&&!p.sb)return;let k0=0;for(const[k,c]of e.u){const q=Math.round(c+(e.plus||0)*(n-1)*c);for(let i=0;i<q;i++){const a=k0*2.4,r=.5+Math.sqrt(k0)*.8,x=e.a[0]+Math.cos(a)*r,y=e.a[1]+Math.sin(a)*r;k0++;let u;if(U[k].mv=='air'){u=S.addU(k,e.o,x,y,0);u.alt=1}else{const c=S.near(U[k].mv,x,y,-1,12);if(c<0)continue;u=S.addU(k,e.o,c%S.N+.5,(c/S.N|0)+.5,0)}if(e.tag)u.tag=e.tag;if(e.v){S.setOrd(u,{t:'amove',x:e.v[0],y:e.v[1],cx:e.v[0],cy:e.v[1]})}}}if(e.tag)for(const o of this.D.obj)if(o.tag==e.tag)this.st.t0[o.id]=null}}
 fin(v,txt){this.st.fin=v?1:-1;this.st.why=txt||'';this.S.over={team:v?this.me.team:-1};this.S.emit('over',{})}
}
