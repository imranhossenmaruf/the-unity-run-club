/* The Unity Run Club WEBSITE service worker: PWA app shell, offline
   fallback and web-push display. The separate Unity Run Tracker
   app has its OWN service worker (/track-sw.js, scope /track)
   caching only tracker assets — this worker never caches /track,
   so installing the tracker does not download the whole website.
   - Pages: network first, cached home page when offline.
   - Static assets: stale-while-revalidate.
   - API / database calls are never cached. */
var CACHE='urc-shell-v94';
var SHELL=['/','/manifest.json','/assets/icon-192.png','/assets/icon-512.png',
  '/assets/apple-touch-icon.png','/assets/hero.webp',
  '/assets/jersey-front.webp'];
function isTrackerPath(p){
  return p.indexOf('/track')===0||p==='/manifest-track.json'||
    p.indexOf('/assets/track-')===0;
}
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
      /* keep the tracker app's cache; drop only old website caches */
      return k!==CACHE&&k.indexOf('urc-track-')!==0;
    }).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(event){
  var req=event.request;
  if(req.method!=='GET')return;
  var url;
  try{url=new URL(req.url);}catch(e){return;}
  if(url.origin!==self.location.origin)return; /* Supabase etc.: network only */
  if(url.pathname.indexOf('/api/')===0)return;
  if(isTrackerPath(url.pathname))return; /* tracker app: its own SW */
  if(req.mode==='navigate'){
    event.respondWith(fetch(req).then(function(res){
      var copy=res.clone();
      caches.open(CACHE).then(function(cache){cache.put('/',copy);});
      return res;
    }).catch(function(){
      return caches.match('/').then(function(hit){
        return hit||new Response('The Unity Run Club — you are offline. Please reconnect and try again.',
          {headers:{'content-type':'text/plain; charset=utf-8'}});
      });
    }));
    return;
  }
  event.respondWith(caches.match(req).then(function(hit){
    var network=fetch(req).then(function(res){
      if(res&&res.ok){
        var copy=res.clone();
        caches.open(CACHE).then(function(cache){cache.put(req,copy);});
      }
      return res;
    }).catch(function(){return hit;});
    return hit||network;
  }));
});
self.addEventListener('push',function(event){
  var data={title:'The Unity Run Club',body:'Club news from The Unity Run Club, Cumilla.',url:'/'};
  try{if(event.data){var j=event.data.json();data.title=j.title||data.title;data.body=j.body||data.body;data.url=j.url||data.url;}}catch(e){
    try{data.body=event.data.text()||data.body;}catch(e2){}
  }
  event.waitUntil(self.registration.showNotification(data.title,{
    body:data.body,icon:'/assets/icon-192.png',badge:'/assets/icon-192.png',
    data:{url:data.url}
  }));
});
self.addEventListener('notificationclick',function(event){
  event.notification.close();
  var url=(event.notification.data&&event.notification.data.url)||'/';
  event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(function(list){
    for(var i=0;i<list.length;i++){if('focus' in list[i]){list[i].navigate(url);return list[i].focus();}}
    return clients.openWindow(url);
  }));
});
