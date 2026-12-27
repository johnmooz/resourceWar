// Sauvegardes : IndexedDB, contenu compressé (gzip). Une fiche (nom, carte, vignette) et un contenu par partie.
let P=null;const db=()=>P??=new Promise((r,j)=>{const q=indexedDB.open('rw_saves',1);q.onupgradeneeded=()=>{q.result.createObjectStore('meta',{keyPath:'id'});q.result.createObjectStore('data')};q.onsuccess=()=>r(q.result);q.onerror=()=>{P=null;j(q.error)}});
const tx=async(m,f)=>{const d=await db();return new Promise((r,j)=>{const t=d.transaction(['meta','data'],m);const q=f(t);t.oncomplete=()=>r(q?.result);t.onerror=t.onabort=()=>j(t.error||Error('écriture refusée'))})};
const pipe=(b,T)=>new Response(new Blob([b]).stream().pipeThrough(T));
export async function put(meta,data){const b=await pipe(JSON.stringify(data),new CompressionStream('gzip')).arrayBuffer();await tx('readwrite',t=>{t.objectStore('meta').put({...meta,taille:b.byteLength});t.objectStore('data').put(b,meta.id)})}
export async function get(id){const b=await tx('readonly',t=>t.objectStore('data').get(id));return b?JSON.parse(await pipe(b,new DecompressionStream('gzip')).text()):null}
export async function list(){try{return await tx('readonly',t=>t.objectStore('meta').getAll())||[]}catch{return[]}}
export async function del(id){await tx('readwrite',t=>{t.objectStore('meta').delete(id);t.objectStore('data').delete(id)})}
