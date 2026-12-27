// Cartes personnalisées : document (grilles de sol et de relief + objets), conversion en carte jouable, enregistrement
import {B,U,dims} from './data.js';
export const SOLS=[['sable','Sable','#c4a470'],['herbe','Herbe','#5f7a35'],['neige','Neige','#e4ebf4'],['glace','Glace','#a6cadd'],['rouge','Terre rouge','#a8623c'],['piste','Piste','#c9a676'],['roche','Roche plate','#7f766c']];
export const TAILLES=[[72,88,'Petite','72 × 88'],[96,112,'Moyenne','96 × 112'],[120,136,'Grande','120 × 136'],[136,152,'Très grande','136 × 152']];
// sol par défaut : [code, nom, sol, relief, thème du rendu]
export const FONDS=[['herbe','Herbe',1,0,0],['sable','Sable du désert',0,0,1],['neige','Neige',2,0,3],['rouge','Terre rouge',4,0,2],['roche','Roche plate',6,0,2],['eau','Eau (îles)',1,1,0],['eaufroide','Eau froide (îles enneigées)',2,1,3]];
export const LPONT=[7,9,11,13,15,17,19,21,23,25,27,29,31,33];
const hyp=Math.hypot;
export const toG=(m,wx,wy)=>[wx/64+wy/32,wy/32-wx/64+m.W];
export const toW=(m,x,y)=>[(x-y+m.W)*32,(x+y-m.W)*16];
export function dedans(m,i,j,mg=0){const[x,y]=toW(m,i+.5,j+.5);return x>=40+mg*64&&x<m.W*64-40-mg*64&&y>=24+mg*32&&y<m.H*32-24-mg*32}
export const nid=()=>'c'+Date.now().toString(36)+(Math.random()*1e6|0).toString(36);
export function vierge(o){const N=o.W+o.H,F=FONDS.find(f=>f[0]==o.fond)||FONDS[0];return{v:1,id:nid(),name:o.name||'Nouvelle carte',W:o.W,H:o.H,theme:F[4],fond:F[0],sol:new Uint8Array(N*N).fill(F[2]),rel:new Uint8Array(N*N).fill(F[3]),starts:[],ore:[],neutral:[],decor:[],ponts:[],objs:[],date:Date.now()}}
// --- texte compact (réseau, sauvegardes)
const rle=a=>{let s='';for(let i=0;i<a.length;){let n=1;while(i+n<a.length&&a[i+n]==a[i])n++;s+=String.fromCharCode(97+a[i])+(n>1?n:'');i+=n}return s};
const unrle=(s,n)=>{const a=new Uint8Array(n);let i=0;for(const m of String(s).matchAll(/([a-z])(\d*)/g)){const k=+(m[2]||1),v=m[1].charCodeAt(0)-97;for(let q=0;q<k&&i<n;q++)a[i++]=v}return a};
export const enTexte=d=>JSON.stringify({v:1,id:d.id,name:d.name,W:d.W,H:d.H,theme:d.theme,fond:d.fond,sol:rle(d.sol),rel:rle(d.rel),date:d.date,starts:d.starts,ore:d.ore,neutral:d.neutral,decor:d.decor,ponts:d.ponts,objs:d.objs.map(q=>q.t=='b'?{t:'b',k:q.k,o:q.o,i:q.i,j:q.j,...(q.r?{r:1}:{}),...(q.ax!=null?{ax:q.ax?1:0}:{})}:{t:'u',k:q.k,o:q.o,x:q.x,y:q.y,a:q.a??.785})});
// lecture avec contrôle : une carte peut venir d'un autre joueur
export function deTexte(t){const o=typeof t=='string'?JSON.parse(t):t;const T=TAILLES.find(q=>q[0]==o.W&&q[1]==o.H);if(!T)throw Error('taille de carte inconnue');const N=o.W+o.H,n=v=>Number.isFinite(v),I=v=>Number.isInteger(v)&&v>=0&&v<N,A=(L,f,mx)=>(Array.isArray(L)?L:[]).filter(f).slice(0,mx);
 const d={v:1,id:String(o.id).replace(/[^\w-]/g,'').slice(0,40),name:String(o.name||'Carte').slice(0,40),W:o.W,H:o.H,theme:[0,1,2,3].includes(o.theme)?o.theme:0,fond:String(o.fond||'herbe').slice(0,12),sol:unrle(o.sol,N*N).map(v=>v>6?0:v),rel:unrle(o.rel,N*N).map(v=>v>2?0:v),date:+o.date||0};
 d.starts=A(o.starts,s=>Array.isArray(s)&&n(s[0])&&n(s[1])&&I(s[0]|0)&&I(s[1]|0),8).map(s=>[s[0],s[1]]);d.ore=A(o.ore,q=>I(q[0])&&I(q[1])&&n(q[3]),20000).map(q=>[q[0],q[1],q[2]?1:0,Math.max(1,Math.min(5000,q[3]|0))]);d.neutral=A(o.neutral,q=>I(q[0])&&I(q[1])&&['derrick','antenne','ruine'].includes(q[2]),200).map(q=>[q[0],q[1],q[2]]);
 d.decor=A(o.decor,q=>n(q[0])&&n(q[1])&&I(q[0]|0)&&I(q[1]|0)&&['arbre','pin','palmier','cactus','roche'].includes(q[2]),20000).map(q=>[q[0],q[1],q[2],(q[3]|0)&3]);d.ponts=A(o.ponts,q=>I(q[0])&&I(q[1])&&LPONT.includes(q[3])&&I(q[q[2]?1:0]+q[3])&&I(q[q[2]?0:1]+3),60).map(q=>[q[0],q[1],q[2]?1:0,q[3]]);
 d.objs=A(o.objs,q=>q&&(q.t=='b'?Object.hasOwn(B,q.k)&&q.k!='qg'&&I(q.i)&&I(q.j)&&(q.o>=0||neutreOk(q.k)):Object.hasOwn(U,q.k)&&n(q.x)&&n(q.y)&&I(q.x|0)&&I(q.y|0)&&q.o>=0)&&Number.isInteger(q.o)&&q.o>=-1&&q.o<8,1500).map(q=>q.t=='b'?{t:'b',k:q.k,o:q.o,i:q.i,j:q.j,...(q.r?{r:1}:{}),...(q.ax!=null?{ax:q.ax?1:0}:{})}:{t:'u',k:q.k,o:q.o,x:q.x,y:q.y,a:n(q.a)?q.a:.785});return d}
export function empreinte(d){let h=2166136261;const t=enTexte({...d,date:0,name:''});for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return(h>>>0).toString(36)}
// empreinte du seul terrain : les images restent valables si on ne déplace que des objets
export function empreinteSol(d){let h=2166136261^d.theme;for(const a of[d.sol,d.rel])for(let i=0;i<a.length;i++)h=Math.imul(h^a[i],16777619);return d.W+'_'+(h>>>0).toString(36)}
export const neutreOk=k=>k=='mur'||!B[k].def&&!B[k].wall&&k!='qg';
// --- cases : 0 libre, 1 eau, 2 montagne, 5 objet, 9 hors carte
export function cases(d,decor=true){const N=d.W+d.H,c=new Uint8Array(N*N).fill(9);for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(dedans(d,i,j)){const r=d.rel[j*N+i];c[j*N+i]=r}
 for(let j=N-1;j>0;j--)for(let i=N-1;i>0;i--)if(d.rel[j*N+i]==2)for(const q of[j*N+i-1,j*N-N+i,j*N-N+i-1])if(c[q]==0)c[q]=2; // une montagne cache les cases juste derrière elle
 if(decor){for(const[x,y]of d.decor){const q=(y|0)*N+(x|0);if(c[q]==0)c[q]=5}for(const p of d.ponts)talus(c,N,p)}return c}
function talus(c,N,[i0,j0,ax,L]){for(let t=1;t<L-1;t++)if(Math.min(t,L-1-t)<3)for(const w of[-1,3]){const i=ax?i0+w:i0+t,j=ax?j0+t:j0+w;if(c[j*N+i]==0)c[j*N+i]=5}}
// pont le plus court passant près de la case visée ; ax : 0, 1 ou null (les deux)
export function pontEn(c,N,gx,gy,ax=null){let best=null;const RA=3;for(let da=-3;da<=3;da++)for(let db=-3;db<=3;db++){const ci=(gx|0)+da,cj=(gy|0)+db;if(ci<2||cj<2||ci>N-3||cj>N-3||c[cj*N+ci]!=1)continue;for(const x of ax==null?[0,1]:[ax]){const at=(t,w)=>{const i=x?ci+w:ci+t,j=x?cj+t:cj+w;return i<0||j<0||i>=N||j>=N?9:c[j*N+i]},sec=t=>at(t,-1)==0&&at(t,0)==0&&at(t,1)==0,E=[];
  for(const s of[1,-1]){let t=0;while(Math.abs(t)<28&&!sec(t)){if([-1,0,1].some(w=>at(t,w)==9||at(t,w)==2)){t=99;break}t+=s}let ok=Math.abs(t)<28;for(let k=0;ok&&k<=RA;k++)ok=sec(t+s*k);E.push(ok?t:null)}if(E.includes(null))continue;let L=E[0]-E[1]-1;L+=1-L%2;const T=L+6,sc=L+.6*(Math.abs(da)+Math.abs(db));if(!LPONT.includes(T))continue;const t0=E[1]+1-RA;let ok=true;for(let t=0;t<T&&ok;t++)for(let w=-1;w<=1;w++)if(at(t0+t,w)==9||at(t0+t,w)==2||at(t0+t,w)==5)ok=false;if(!ok)continue;if(!best||sc<best[0])best=[sc,x?ci-1:ci+t0,x?cj+t0:cj-1,x,T]}}return best&&best.slice(1)}
export const casesPont=([i,j,ax,L])=>{const o=[];for(let t=0;t<L;t++)for(let w=0;w<3;w++)o.push(ax?[i+w,j+t]:[i+t,j+w]);return o};
// --- carte jouable
export function compile(d){const N=d.W+d.H,c=cases(d);let s='';for(let i=0;i<c.length;i+=32768)s+=String.fromCharCode.apply(null,c.subarray(i,i+32768));const h=empreinte(d),nb=d.starts.length;let eau=0,sol=0;for(const v of c){if(v==1)eau++;if(v<9)sol++}
 return{id:d.id+'@'+h,perso:true,doc:d,tuiles:empreinteSol(d),name:d.name,W:d.W,H:d.H,theme:d.theme,cells:btoa(s),starts:d.starts,ore:d.ore,neutral:d.neutral,decor:d.decor.map(q=>{const n=d.sol[(q[1]|0)*N+(q[0]|0)];return n==2||n==3?[...q,1]:q}),ponts:d.ponts,objs:d.objs,desc:`${nb} joueurs • Carte personnalisée`+(d.ponts.length?` • ${d.ponts.length} pont${d.ponts.length>1?'s':''}`:''),info:TAILLES.find(t=>t[0]==d.W)[2]+(eau>sol*.08?', terre et mer':', terrestre')}}
// --- enregistrement (IndexedDB)
let P=null;const db=()=>P??=new Promise((r,j)=>{const q=indexedDB.open('rw_cartes',1);q.onupgradeneeded=()=>{q.result.createObjectStore('cartes',{keyPath:'id'});q.result.createObjectStore('tuiles')};q.onsuccess=()=>r(q.result);q.onerror=()=>{P=null;j(q.error)}});
const tx=async(s,m,f)=>{const d=await db();return new Promise((r,j)=>{const t=d.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>r(q?.result);t.onerror=t.onabort=()=>j(t.error||Error('écriture refusée'))})};
export const listeCartes=async()=>{try{return(await tx('cartes','readonly',s=>s.getAll())).sort((a,b)=>b.date-a.date)}catch(e){console.error(e);return[]}};
export const garde=(d,mini)=>tx('cartes','readwrite',s=>s.put({id:d.id,date:d.date,texte:enTexte(d),mini}));
export const retire=id=>tx('cartes','readwrite',s=>s.delete(id));
export const tuileLue=k=>tx('tuiles','readonly',s=>s.get(k)).catch(()=>null);
export const tuileEcrite=(k,b)=>tx('tuiles','readwrite',s=>s.put(b,k)).catch(()=>{});
// ne garde que les images des terrains encore utilisés
export async function menage(garder){try{const K=await tx('tuiles','readonly',s=>s.getAllKeys()),G=new Set(garder);const V=K.filter(k=>!String(k).startsWith('h_')&&!G.has(String(k).split('/')[0]));if(V.length)await tx('tuiles','readwrite',s=>{for(const k of V)s.delete(k)})}catch{}}
