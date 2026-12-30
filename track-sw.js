/* Unity Run Tracker service worker (azfix36): separate app,
   scope /track only. Caches ONLY tracker assets — never the
   website (no index, no hero/jersey/shop/news images).
   - /track navigation: network first, cached tracker offline.
   - Tracker statics + Supabase JS library: stale-while-revalidate.
   - Everything else (API, database, map tiles): network only. */
var CACHE='urc-track-v61';
var SHELL=['/track','/manifest-track.json','/assets/track-icon-192.png',
  '/assets/track-icon-512.png','/assets/track-apple-touch-icon.png'];
var TRACK_PATHS={'/track':1,'/track/':1,'/manifest-track.json':1,
  '/assets/track-icon-192.png':1,'/assets/track-icon-512.png':1,
  '/assets/track-icon-maskable-512.png':1,
  '/assets/track-apple-touch-icon.png':1};
self.addEventListener('install',function(event){
  event.waitUntil(caches.open(CACHE).then(function(cache){
    return Promise.all(SHELL.map(function(url){
      return cache.add(url).catch(function(){/* one missing file must not block install */});
    }));
  }).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(event){
  event.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){
      /* only this app's old caches; never touch the website cache */
      return k.indexOf('urc-track-')===0&&k!==CACHE;
    }).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(event){
  var req=event.request;
  if(req.method!=='GET')return;
  var url;
  try{url=new URL(req.url);}catch(e){return;}
  /* Supabase JS library only (needed to log in offline-first);
     database/API calls and map tiles stay network-only. */
  var isLib=url.origin==='https://cdn.jsdelivr.net'&&
    url.pathname.indexOf('/npm/@supabase/supabase-js@')===0;
  if(url.origin!==self.location.origin&&!isLib)return;
  if(url.pathname.indexOf('/api/')===0)return;
  if(req.mode==='navigate'){
    if(url.pathname.indexOf('/track')!==0)return; /* not our app */
    event.respondWith(fetch(req).then(function(res){
      var copy=res.clone();
      caches.open(CACHE).then(function(cache){cache.put('/track',copy);});
      return res;
    }).catch(function(){
      return caches.match('/track').then(function(hit){
        return hit||new Response('Unity Run Tracker — you are offline. Please reconnect and try again.',
          {headers:{'content-type':'text/plain; charset=utf-8'}});
      });
    }));
    return;
  }
  if(!isLib&&!TRACK_PATHS[url.pathname])return; /* tracker assets only */
  event.respondWith(caches.match(req).then(function(hit){
    var network=fetch(req).then(function(res){
      if(res&&(res.ok||res.type==='opaque')){
        var copy=res.clone();
        caches.open(CACHE).then(function(cache){cache.put(req,copy);});
      }
      return res;
    }).catch(function(){return hit;});
    return hit||network;
  }));
});
