// Dessin du terrain des cartes personnalisées, par petits carrés, dans des tâches de fond (lib/terrain.wasm)
import {tuileLue,tuileEcrite} from './carte.js';
export const TS=512;
const SRC=`let X,M,G=null;onmessage=async e=>{const m=e.data;if(m.w){const r=await WebAssembly.instantiate(m.w,{});X=r.instance.exports;return postMessage({pret:1})}
if(m.g){G=m.g;return}try{const g=G,N=g.W+g.H,n=N*N,sz=m.w0*m.h0*4,b=X.heap(2*n+sz+64);const u=new Uint8Array(X.memory.buffer);u.set(g.sol,b);u.set(g.rel,b+n);const o=(b+2*n+15)&~15;X.bake(g.W,g.H,b,b+n,g.theme,m.k,m.x,m.y,m.w0,m.h0,.32,o);
const d=new ImageData(new Uint8ClampedArray(X.memory.buffer.slice(o,o+sz)),m.w0,m.h0);let bl=null;if(m.enc){const c=new OffscreenCanvas(m.w0,m.h0);c.getContext('2d').putImageData(d,0,0);bl=await c.convertToBlob({type:'image/webp',quality:m.enc})}const i=await createImageBitmap(d);postMessage({n:m.n,i,bl},[i])}catch(x){postMessage({n:m.n,err:String(x)})}}`;
let pool=null;
async function demarre(){const w=await(await fetch('lib/terrain.wasm')).arrayBuffer(),u=URL.createObjectURL(new Blob([SRC],{type:'text/javascript'})),hc=navigator.hardwareConcurrency||4,n=Math.max(1,Math.min(6,hc-(hc>5?2:1)));const L=[];for(let i=0;i<n;i++){const k={w:new Worker(u),job:null,g:null};k.w.onmessage=e=>{const m=e.data;if(m.pret){k.pret=1;return suite()}const j=k.job;k.job=null;if(m.err)j.non(Error(m.err));else j.oui(m);suite()};k.w.onerror=e=>{const j=k.job;k.job=null;j?.non(Error(e.message))};k.w.postMessage({w});L.push(k)}return L}
let W=[],Q=[],nj=0;
function suite(){Q=Q.filter(j=>!j.mort?.()||(j.non(Error('annulé')),false));for(const k of W){if(!k.pret||k.job||!Q.length)continue;let b=0;for(let i=1;i<Q.length;i++)if(Q[i].p<Q[b].p||Q[i].p==Q[b].p&&Q[i].n>Q[b].n&&Q[b].p>0)b=i;const j=Q.splice(b,1)[0];k.job=j;if(k.g!==j.g){k.g=j.g;k.w.postMessage({g:j.g})}k.w.postMessage({n:j.n,...j.m})}}
// g : {W,H,theme,sol,rel} (copie figée) ; p : priorité (0 = d'abord)
export async function cuire(g,m,p=1,mort){W=await(pool??=demarre());return new Promise((oui,non)=>{Q.push({g,m,p,mort,n:++nj,oui,non});suite()})}
export const fige=d=>({W:d.W,H:d.H,theme:d.theme,sol:d.sol.slice(),rel:d.rel.slice()});
export async function tuile(g,cle,lv,x,y,p,mort){const w=Math.min(TS,(g.W*64)*lv-x*TS),h=Math.min(TS,(g.H*32)*lv-y*TS),k=cle&&`${cle}/${lv}/${x}_${y}`;if(k){const b=await tuileLue(k);if(b)return createImageBitmap(b)}const r=await cuire(g,{k:lv,x:x*TS,y:y*TS,w0:w,h0:h,enc:k?.86:0},p,mort);if(k&&r.bl)tuileEcrite(k,r.bl);return r.i}
export const nbTuiles=(g,lv)=>[Math.ceil(g.W*64*lv/TS),Math.ceil(g.H*32*lv/TS)];
// vue d'ensemble au quart de la taille
export async function vignette(g,p=0){const w=g.W*16,h=g.H*8,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),n=6;await Promise.all(Array.from({length:n},async(_,i)=>{const y0=Math.round(h*i/n),y1=Math.round(h*(i+1)/n);const r=await cuire(g,{k:.25,x:0,y:y0,w0:w,h0:y1-y0},p);x.drawImage(r.i,0,y0);r.i.close()}));return c}
