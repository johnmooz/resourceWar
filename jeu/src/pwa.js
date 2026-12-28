// Page web : application installée et jeu hors connexion (sw.js garde les fichiers)
const $=s=>document.querySelector(s),mo=o=>Math.max(1,Math.round(o/1e6));
export const installe=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches&&!document.fullscreenElement;
const lit=k=>{try{return localStorage.getItem(k)}catch{return null}},ecrit=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
export async function lance({menu,tactile}){
 const app=installe(),b=document.createElement('button');b.id='hors';b.className='sm';b.type='button';b.hidden=true;$('#mute').after(b);
 if(app)$('#plein')?.remove();
 else if(tactile){const i=document.createElement('a');i.id='inst';i.className='sm';i.href='installer.html';i.textContent='Installer';$('#mute').after(i)}
 if(!('serviceWorker'in navigator))return;
 let r;try{r=await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'})}catch(e){console.warn('hors connexion',e);return}
 if(!r)return;
 // nouvelle version : appliquée tout de suite si on est au menu principal, sinon au prochain lancement
 const avant=!!navigator.serviceWorker.controller;let relance=0;
 const nouvelle=w=>{if(avant&&w&&menu()&&!cours){relance=1;w.postMessage({t:'applique'})}};let cours=0;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(relance&&menu())location.reload()});
 if(r.waiting)nouvelle(r.waiting);r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state=='installed')nouvelle(w)})});
 await navigator.serviceWorker.ready;
 if(!navigator.serviceWorker.controller)await new Promise(f=>{navigator.serviceWorker.addEventListener('controllerchange',f,{once:true});setTimeout(f,4000)});
 const etat=()=>new Promise((f,j)=>{const c=new MessageChannel,t=setTimeout(()=>j(Error('pas de réponse')),20000);c.port1.onmessage=e=>{clearTimeout(t);f(e.data)};const w=navigator.serviceWorker.controller;if(!w)return j(Error('service absent'));w.postMessage({t:'etat',leger:tactile},[c.port2])});
 let E;const montre=t=>{b.textContent=t;b.hidden=false};
 const maj=async()=>{E=await etat();if(E.manque.length)montre(`Hors connexion (${mo(E.reste)} Mo)`);else{montre('✓ Hors connexion');b.disabled=true}return E};
 const telecharge=async()=>{
  if(cours)return;cours=1;b.disabled=true;$('#pack')?.remove();let fait=0,rate=0,veille=null;
  try{navigator.storage?.persist?.().catch(()=>{});navigator.wakeLock?.request('screen').then(v=>veille=v).catch(()=>{});await maj();b.disabled=true;const total=E.reste||1,L=E.manque.slice();montre('0 %');
   await Promise.all(Array.from({length:6},async()=>{while(L.length&&rate<12){const[u,n]=L.shift();try{const q=await fetch(u);if(!q.ok)throw 0;await q.arrayBuffer()}catch{rate++}fait+=n;montre(`Téléchargement ${Math.min(99,Math.floor(fait/total*100))} %`)}}));
   await new Promise(f=>setTimeout(f,600));await maj();if(E.manque.length){b.disabled=false;montre(`Reprendre (${mo(E.reste)} Mo)`)}
  }catch(e){console.warn(e);b.disabled=false;montre('Reprendre le téléchargement')}
  veille?.release?.();cours=0};
 b.onclick=telecharge;
 try{await maj()}catch{return}
 if(app&&E.manque.length&&!lit('rw_pack')){
  const p=document.createElement('div');p.id='pack';p.className='clip';p.innerHTML=`<b>Jouer sans internet ?</b><p>Télécharge tout le jeu maintenant (${mo(E.reste)} Mo, de préférence en Wi-Fi). Garde le jeu ouvert pendant le téléchargement ; tu peux jouer en attendant.</p><button class="sm" data-o>Télécharger</button> <button class="sm" data-n>Plus tard</button>`;
  $('#v-main').append(p);p.querySelector('[data-o]').onclick=()=>{ecrit('rw_pack','1');telecharge()};p.querySelector('[data-n]').onclick=()=>{ecrit('rw_pack','1');p.remove()}}
}
