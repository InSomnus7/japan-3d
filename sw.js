/* keeps the trip app working without internet */
const C='japan-1',V='__v',B=self.registration.scope,own=u=>u.startsWith(B)?u.slice(B.length).split(/[?#]/)[0]:null;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('japan-')&&k!=C)await caches.delete(k);await self.clients.claim()})()));
const page=p=>p==''||p.endsWith('.html'),kept=p=>/^(img|map|cm|w)\//.test(p)||/^(icon-|app\.web)/.test(p),lib=u=>/^https:\/\/(cdn\.jsdelivr\.net\/npm\/three@|cdnjs\.cloudflare\.com\/)/.test(u);
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!='GET')return;const p=own(q.url);
if(p!=null&&page(p)&&q.mode=='navigate'){const k=B+(p=='index.html'?'':p);e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(k),net=fetch(k,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(k,r.clone());return r});e.waitUntil(net.catch(()=>{}));if(!old)return net;return Promise.race([net.then(r=>r.ok?r:old),new Promise(y=>setTimeout(()=>y(old),5000))]).catch(()=>old)})())}
else if(p!=null?kept(p):lib(q.url)){const k=p!=null?B+p:q.url;e.respondWith((async()=>{const c=await caches.open(C),o=await c.match(k);if(o)return o;const r=await fetch(q);if(r.ok)c.put(k,r.clone()).catch(()=>{});return r})())}});
self.addEventListener('message',e=>{const m=e.data;if(!m||m.t!='all'||!Array.isArray(m.f))return;e.waitUntil((async()=>{const c=await caches.open(C),mv=await c.match(B+V),have=mv?await mv.json():{},todo=[],say=async(n,bad)=>{for(const w of await self.clients.matchAll({includeUncontrolled:true}))w.postMessage({t:'off',n,all:m.f.length,bad})};
for(const[p,h]of m.f)if(have[p]!=h||!await c.match(p.startsWith('https:')?p:B+p))todo.push([p,h]);
let done=m.f.length-todo.length,bad=0,i=0;const save=()=>c.put(B+V,new Response(JSON.stringify(have)));await say(done,0);
await Promise.all([0,1,2].map(async()=>{while(i<todo.length){const[p,h]=todo[i++],lib=p.startsWith('https:');try{const r=await fetch(lib?p:B+p+(page(p)?'':'?v='+h),{cache:'no-cache'});if(!r.ok)throw 0;await c.put(lib?p:B+p,r);have[p]=h;done++}catch(x){bad++}if((done+bad)%6==0){await save();await say(done,0)}}}));
for(const p in have)if(!m.f.some(f=>f[0]==p)){delete have[p];await c.delete(p.startsWith('https:')?p:B+p)}await save();await say(done,bad)})())});
