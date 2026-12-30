let SB_CACHE={at:0,events:[]};
async function sportsBanglaEvents(){
 if(Date.now()-SB_CACHE.at<3600000&&SB_CACHE.events.length)return Response.json({events:SB_CACHE.events,cached:true,source:'https://sports-bangla.com/event'});
 try{
  const r=await fetch('https://sports-bangla.com/event',{headers:{'user-agent':'UnityRunClub/1.0 (+https://theunityrunclub.com)'}});
  const html=await r.text();const events=[];const seen=new Set();
  const re=/href=["'](https:\/\/(?:www\.)?sports-bangla\.com\/event\/([a-z0-9-]+))["'][^>]*>([\s\S]{0,3000}?)(?=href=["']https:\/\/(?:www\.)?sports-bangla\.com\/event\/|$)/gi;let m;
  const strip=s=>String(s||'').replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
  while((m=re.exec(html))&&events.length<30){
   const slug=m[2];if(seen.has(slug)||slug==='event')continue;seen.add(slug);
   const chunk=strip(m[3]);
   const title=(chunk.match(/^(.{4,120}?)(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s*20\d{2}/)||[])[1]||slug.replace(/-/g,' ');
   const date=(chunk.match(/(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s*20\d{2}[^A-Z]{0,20}(\d{1,2}:\d{2}\s*[AP]M)?/)||[])[0]||'';
   const status=/\bClosed\b/i.test(chunk)?'Closed':(/Book Now/i.test(chunk)?'Registration open':'See Sports Bangla');
   const host=(chunk.match(/(?:Organized by|Organised by|Host)[:\s]+([^.]{3,80})/i)||[])[1]||'';
   const deadline=(chunk.match(/(?:deadline|last date)[^A-Za-z0-9]{0,10}([A-Za-z]+\s+\d{1,2},\s*20\d{2})/i)||[])[1]||'';
   events.push({title:title.trim(),date,place:'',host,status,deadline,url:m[1]});
  }
  const upcoming=events.filter(e=>{const t=Date.parse(e.date);return !t||t>=Date.now()-86400000;});
  if(upcoming.length){SB_CACHE={at:Date.now(),events:upcoming};return Response.json({events:upcoming,cached:false,source:'https://sports-bangla.com/event'});}
  throw new Error('no events parsed');
 }catch(e){
  if(SB_CACHE.events.length)return Response.json({events:SB_CACHE.events,cached:true,source:'https://sports-bangla.com/event'});
  return Response.json({events:[],error:'sports_bangla_unavailable',source:'https://sports-bangla.com/event'});
 }
}
async function aiChat(request,env){
 const body=await request.json().catch(()=>({}));const msg=String(body.message||'').slice(0,2000);
 if(!msg)return Response.json({error:'no_message'},{status:400});
 if(!env.GEMINI_API_KEY){const q=msg.toLowerCase();let reply='I can help with joining, the jersey, payment, leaderboard, QR scanner and events. For anything else, send your question to the club and we will reply by email.';
  if(/jersey|t-?shirt|price|pay|bkash|nagad|card|paypal|google pay|satispay/.test(q))reply='Jersey: pay directly on the website — 550 BDT by card/Google Pay/Apple Pay, or 4.30 euro in Italy/Europe by card, PayPal, Google Pay, Apple Pay or Satispay. Your location price shows automatically in the Shop.';
  else if(/join|member|register|account|id/.test(q))reply='Joining is free: create an account, verify your email, and your URC member number and QR are assigned automatically — no approval wait and no membership fee decided.';
  else if(/leaderboard|strava|km|champion/.test(q))reply='Connect Strava from your profile; synced runs count on the leaderboard and Monthly Champion automatically. No points system.';
  else if(/qr|scanner|attendance|check/.test(q))reply='Your attendance QR is in your profile. Authorized members get a Scanner option in their account and can scan directly — one check-in per day.';
  else if(/event|run|race|weekly/.test(q))reply='Run and event dates are announced on the Events page. There is no fixed weekly run decided yet, so please check Events for the next announced run.';
  else if(/wallet/.test(q))reply='The Google Wallet member card will switch on after issuer approval. Your profile QR works now.';
  return Response.json({configured:false,grounded:true,reply});}
 const prompt='You are The Unity Run Club (Cumilla, Bangladesh) website help. Answer only from these facts: free account, auto member ID, no membership fee decided, no fixed weekly run, jersey 550 BDT card/Google Pay/Apple Pay or 4.30 euro Italy/Europe card/PayPal/Google Pay/Apple Pay/Satispay, paid directly on the website, location price automatic, scanner/QR in profile, Google Wallet after issuer approval. If unsure, say club will check. Visitor: '+msg;
 const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':env.GEMINI_API_KEY},body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})});
 const d=await r.json().catch(()=>({}));
 const reply=d?.candidates?.[0]?.content?.parts?.map(p=>p.text).join(' ')||'Club will check and reply.';
 return Response.json({configured:true,reply});
}
const SB='https://YOUR_PROJECT_REF.supabase.co';
const KEY='YOUR_SUPABASE_PUBLISHABLE_KEY';
const SITE='https://theunityrunclub.com';
const DEF={title:'The Unity Run Club (URC) — Cumilla Running Club, Bangladesh',desc:'The Unity Run Club (URC) is the Cumilla running club for runners of every level in Bangladesh — group runs, 5K and 10K events, Gomti river runs, a Strava leaderboard and member badges. Beginners welcome; first time, just show up.',img:SITE+'/assets/og-share.jpg'};
/* Clean-URL pages: server-side title/description/canonical so
   search engines and AI answer engines see each page properly,
   even though the site itself is a single-page app. */
const PAGES={
 '/':DEF,
 '/signup':{title:'Join Our Club — The Unity Run Club',desc:'Join The Unity Run Club, the Cumilla running club — create a free account with name, date of birth, email, mobile and password, verify your email, or continue with Google. Beginners welcome.'},
 '/join':{title:'Join / Log in — The Unity Run Club',desc:'Create a The Unity Run Club account or log in with email + password, or continue with Google.'},
 '/news':{title:'Club News & Member Stories — The Unity Run Club Cumilla',desc:'The Unity Run Club news, training tips and real member stories from Cumilla runners in Bangladesh — every article with author and date.'},
 '/leaderboard':{title:'Cumilla Runners Leaderboard — The Unity Run Club',desc:'The Unity Run Club Strava leaderboard for Cumilla runners — this week and this month, ranked by real synced kilometres.'},
 '/club':{title:'Club Life — The Unity Run Club',desc:'Monthly Champion, km challenge, jersey notify list, volunteering and contact.'},
 '/profile':{title:'My Profile — The Unity Run Club',desc:'Your The Unity Run Club profile, badges, Strava connection and event RSVPs.'},
 '/calendar':{title:'Bangladesh Race Calendar — Marathon, Half Marathon & 10K | The Unity Run Club',desc:'Bangladesh race calendar by The Unity Run Club Cumilla — AIMS-listed marathons, half marathons and 10K races with dates and official links.'},
 '/about':{title:'About The Unity Run Club — Cumilla Running Club, Bangladesh',desc:'About The Unity Run Club (URC), the community running club in Cumilla, Bangladesh, started in 2025 for runners of every level. Run together, grow together.'},
 '/runs':{title:'Group Runs in Cumilla — 5K & 10K | The Unity Run Club',desc:'The Unity Run Club group runs for Cumilla runners — upcoming 5K and 10K run dates, times, meeting places and RSVP. First time, just show up.'},
 '/events':{title:'Running Events in Cumilla, Bangladesh — The Unity Run Club',desc:'The Unity Run Club running events in Cumilla, Bangladesh — 5K community runs, 10K challenges, fun runs and registration.'},
 '/races':{title:'Bangladesh Race Calendar — The Unity Run Club',desc:'Bangladesh race calendar by The Unity Run Club — upcoming marathons, half marathons and 10Ks with dates and registration links.'},
 '/champion':{title:'Monthly Champion — The Unity Run Club',desc:'The Unity Run Club Monthly Champion — the URC runner with the most synced kilometres this month.'},
 '/gallery':{title:'Gallery — The Unity Run Club',desc:'The Unity Run Club gallery — run moments and photos from Cumilla, Bangladesh.'},
 '/blog':{title:'URC Blog — Cumilla Runners Stories & Training Tips',desc:'URC Blog — running experiences, training tips and member stories from The Unity Run Club runners in Cumilla, Bangladesh.'},
 '/t-shirt':{title:'Official URC Jersey — The Unity Run Club',desc:'Official The Unity Run Club jersey — join the notify list and be first to know when ordering opens.'},
 '/jersey':{title:'Official URC Jersey — The Unity Run Club',desc:'Official The Unity Run Club jersey — join the notify list and be first to know when ordering opens.'},
 '/shop':{title:'Shop — Official URC Jersey | The Unity Run Club',desc:'The Unity Run Club shop — the official URC jersey. Price and ordering open from the club admin; join the notify list until then.'},
 '/sponsors':{title:'Become a Sponsor — The Unity Run Club',desc:'Sponsor The Unity Run Club, Cumilla — support community running in Bangladesh.'},
 '/volunteer':{title:'Apply for Volunteer — The Unity Run Club',desc:'Volunteer with The Unity Run Club in Cumilla, Bangladesh — help at group runs and events.'},
 '/members':{title:'Cumilla Runners — The Unity Run Club Members',desc:'Meet the Cumilla runners of The Unity Run Club — official member profiles of the Bangladesh running club.'},
 '/privacy':{title:'Privacy Policy — The Unity Run Club',desc:'The Unity Run Club Privacy Policy — what we collect, cookies and consent, session recording, location and notifications.'},
 '/routes':{title:'Find a Run Near You — 3K, 5K & 10K Loop Routes | The Unity Run Club Cumilla',desc:'Free route finder for Cumilla runners: pick 3, 5 or 10 km and get suggested loop running routes near your location on real roads, with map and Google Maps directions.'},
 '/terms':{title:'Terms of Use — The Unity Run Club',desc:'The Unity Run Club Terms of Use for the website and club account.'}
};
const ROBOTS=`User-agent: *
Allow: /
Disallow: /admin
Disallow: /settings
Disallow: /dashboard
Disallow: /scanner
Disallow: /orders
Disallow: /track

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

Sitemap: ${SITE}/sitemap.xml
`;
const LLMS=`# The Unity Run Club (URC)

> The Unity Run Club (URC) is a community running club in Cumilla, Bangladesh, started in 2025. Its motto is "Run together, grow together." Runners of every level, including complete beginners, are welcome.

## Facts

- Name: The Unity Run Club (URC)
- Location: Cumilla, Bangladesh
- Started: 2025
- What it does: community group runs, running events, a Bangladesh race calendar, a member blog, and a Strava-based leaderboard and Monthly Champion.
- Joining: create a free account on the website with name, date of birth, M/F, email, mobile number and password, verify the email from noreply@theunityrunclub.com, then log in with email + password — or continue with Google. Strava is optional; connecting it from your profile syncs your latest 30 activities to the public leaderboard (name and total kilometres only). Tap Sync now after new runs.
- Members are auto-approved and receive an official member ID automatically.
- Jersey / Shop: official URC jersey pre-order 550 BDT or 4.30 euro Italy/Europe, paid directly on the website by card, PayPal, Google Pay, Apple Pay or Satispay via Stripe. Medal earned only, not for sale.
- Group run and event dates, times and meeting places are announced on the Runs and Events pages and in the Facebook group. No fixed weekly time is published, so check those pages for the next run.

## Pages

- [Home](${SITE}/): Cumilla running club home, first-time runners, how to join, FAQ
- [About](${SITE}/about): about the club
- [Runs](${SITE}/runs): upcoming group runs and RSVP
- [Events](${SITE}/events): club events and registration
- [Race Calendar](${SITE}/races): upcoming races in Bangladesh
- [Leaderboard](${SITE}/leaderboard): Strava-synced member totals
- [Monthly Champion](${SITE}/champion): most synced kilometres this month
- [Gallery](${SITE}/gallery): run moments and photos
- [Blog](${SITE}/blog): member stories and training tips
- [Jersey](${SITE}/t-shirt): official jersey notify list
- [Shop](${SITE}/shop): official jersey shop / order page
- [Join](${SITE}/signup): create a free account

## Social

- Facebook: https://www.facebook.com/share/14z5LkBTt7X/
- Facebook group: https://www.facebook.com/share/g/18GFdb2TZD/
- Instagram: https://www.instagram.com/unityrunclub.urc

## Contact

- Admin: admin@theunityrunclub.com
- Events: events@theunityrunclub.com
- Sponsor: sponsor@theunityrunclub.com
`;
const SW=`/* The Unity Run Club WEBSITE service worker: PWA app shell, offline
   fallback and web-push display. The separate Unity Run Tracker
   app has its OWN service worker (/track-sw.js, scope /track)
   caching only tracker assets — this worker never caches /track,
   so installing the tracker does not download the whole website.
   - Pages: network first, cached home page when offline.
   - Static assets: stale-while-revalidate.
   - API / database calls are never cached. */
var CACHE='urc-shell-v93';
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
`;
const TRACK_SW=`/* Unity Run Tracker service worker (azfix36): separate app,
   scope /track only. Caches ONLY tracker assets — never the
   website (no index, no hero/jersey/shop/news images).
   - /track navigation: network first, cached tracker offline.
   - Tracker statics + Supabase JS library: stale-while-revalidate.
   - Everything else (API, database, map tiles): network only. */
var CACHE='urc-track-v49';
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
`;
async function sb(path){try{const r=await fetch(SB+'/rest/v1/'+path,{headers:{apikey:KEY,Authorization:'Bearer '+KEY}});return r.ok?await r.json():null}catch(e){return null}}
function esc(s){return String(s||'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}
function slugify(t){return String(t||'news').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,70)||'news'}
/* Live blog_posts has slug + cover_image_url + excerpt, but NO
   image_url column: selecting it made PostgREST 400 and sb()
   returned null, so article/home SSR silently rendered empty.
   Canonical URL = stored slug when present. */
const BLOG_COLS='id,title,slug,body,excerpt,cover_image_url,author_name,status,created_at';
function notFuturePost(p){const t=p&&p.created_at?Date.parse(p.created_at):NaN;return !isFinite(t)||t<=Date.now()+5*60e3} /* azfix60 scheduled posts hidden */
function postSlug(p){return (p&&p.slug)?String(p.slug):slugify(p&&p.title)+'-'+String((p&&p.id)||'').slice(0,6)}
function postMatchesSlug(p,slug){
  if(!p||!slug)return false;
  const full=String(p.title||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
  return slug===String(p.slug||'')||slug===postSlug(p)||slug===full
    ||slug===slugify(p.title)||slug===slugify(p.title)+'-'+String(p.id||'').slice(0,6)
    ||(slug.length>=20&&full.indexOf(slug)===0);
}

/* Article honesty (azfix37): Northern Marathon has no real event
   photo — suppress its artificial cover everywhere (article, cards,
   OG/JSON-LD image falls back to the branded default). Strip the
   stored footer lines Imran removed; template adds back only
   "Source: Northern Marathon 2026" + "By The Unity Run Club". */
function isNorthernPost(p){return /northern[-\s]marathon/i.test(String((p&&p.title)||'')+' '+String((p&&p.slug)||''))}
function postCardMedia(p){
  if(isNorthernPost(p))return '<span class="no-photo" aria-hidden="true"><span>THE UNITY RUN CLUB</span><small>Club news</small></span>';
  return '<img loading="lazy" decoding="async" src="'+esc(p.cover_image_url||'/assets/group.webp')+'" alt="">';
}
function cleanArticleParas(body,post){
  return String(body||'').replace(/<br\s*\/?>/gi,'\n')
    .replace(/<\/(p|div|h2|h3|li|blockquote)>/gi,'\n\n').replace(/<[^>]+>/g,'')
    .split(/\n\s*\n/).map(t=>t.trim()).filter(Boolean)
    .filter(t=>!/^We will update this story/i.test(t)
      &&!/saidpurrunners\.run/i.test(t)
      &&!/Jamuna Television,?\s+official media partner announcement/i.test(t)
      &&!(isNorthernPost(post)&&/^By The Unity Run Club$/i.test(t)));
}
function xmlEsc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
/* Fetch the full index.html from static assets.
   Cloudflare Pages pretty-URLs answer /index.html with a 308
   redirect to / and an EMPTY body, so reading that response
   directly produced a blank 200 homepage (deploy 2246).
   Fetch / first with a clean request (no copied Range /
   If-None-Match headers, which can also yield an empty 304),
   follow one redirect if needed, and only accept a body that
   really looks like the full page. */
async function fetchIndexHtml(env,origin){
  for(const path of ['/','/index.html']){
    try{
      let res=await env.ASSETS.fetch(new Request(origin+path,{method:'GET',headers:{accept:'text/html'}}));
      if(res.status>=300&&res.status<400){
        const loc=res.headers.get('location');
        if(!loc)continue;
        res=await env.ASSETS.fetch(new Request(new URL(loc,origin).toString(),{method:'GET',headers:{accept:'text/html'}}));
      }
      if(!res.ok)continue;
      const html=await res.text();
      if(html&&html.length>1000&&html.indexOf('</html>')>-1)return html;
    }catch(e){/* try next candidate */}
  }
  return '';
}
/* Built-in club articles (same slugs/titles as index NEWS fallback).
   Each gets its own crawlable /news/<slug> URL, meta and sitemap
   entry so Google can index every headline separately. */
const FALLBACK_NEWS=[
 {slug:'your-first-5k-4-week-plan',title:'Your first 5K: a simple 4-week plan',cat:'Training',img:'/assets/sunrise.webp',desc:'Run-walk intervals that take any beginner from the sofa to a full 5 kilometres.'},
 {slug:'what-to-eat-before-morning-run',title:'What to eat before a morning run',cat:'Nutrition',img:'/assets/group.webp',desc:'Light, familiar, and timed right — fuel without the heavy stomach.'},
 {slug:'announcements-land-here-first',title:'Announcements land here first',cat:'Club news',img:'/assets/group.webp',desc:'New runs, results and club updates — posted here before anywhere else.'},
 {slug:'easy-pace-secret',title:'Easy pace: the secret of fast runners',cat:'Training',img:'/assets/hero.webp',desc:'Most training should feel easy enough to talk. Here is why slow makes you fast.'},
 {slug:'water-salt-cumilla-heat',title:'Water, salt and Cumilla heat',cat:'Health',img:'/assets/sunrise.webp',desc:'How to drink before, during and after a run in hot, humid weather.'},
 {slug:'choosing-first-running-shoes',title:'Choosing your first running shoes',cat:'Gear',img:'/assets/group.webp',desc:'Comfort first, brand second. What actually matters for a new runner.'}
];
function newsLd(title,desc,url,img,date,author){
  return {'@context':'https://schema.org','@graph':[
    {'@type':'NewsArticle',headline:title,description:desc,url:url,mainEntityOfPage:url,image:img,
     datePublished:date||undefined,dateModified:date||undefined,
     author:{'@type':'Person',name:author||'The Unity Run Club'},
     publisher:{'@type':'SportsOrganization',name:'The Unity Run Club',alternateName:['The Unity Run Club','The Unity Run Club Bangladesh','URC'],url:SITE+'/'}},
    {'@type':'BreadcrumbList',itemListElement:[
      {'@type':'ListItem',position:1,name:'The Unity Run Club',item:SITE+'/'},
      {'@type':'ListItem',position:2,name:'News',item:SITE+'/news'},
      {'@type':'ListItem',position:3,name:title,item:url}]}]};
}
function readMins(text){
  const words=String(text||'').replace(/<[^>]+>/g,' ').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1,Math.round(words/200));
}
const DISCLAIMER='General information only: this article shares general training and nutrition information for healthy adults. It is not medical advice and does not replace advice from your doctor or another qualified professional. Start gradually, listen to your body, and stop and seek medical help if you feel pain, dizziness or chest discomfort.';
function needsDisclaimer(cat,title,text){
  if(/training|nutrition|health/i.test(cat||''))return true;
  return /\b(training|nutrition|diet|hydration|injury|injuries|recovery|workout|exercise|stretching|protein|supplement|medical|doctor)\b/i
    .test((title||'')+' '+String(text||'').replace(/<[^>]+>/g,' '));
}
function disclaimerHtml(cat,title,text){
  return needsDisclaimer(cat,title,text)
    ?'<div class="disclaimer"><b>Please note \u2014 </b>'+esc(DISCLAIMER)+'</div>':'';
}
function shareRowHtml(title,url){
  return '<div class="share-row"><b>Share this article</b>'
    +'<a class="btn small" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url)+'">Facebook</a>'
    +'<a class="btn small" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(title+' '+url)+'">WhatsApp</a></div>';
}
function relatedSsrHtml(posts,currentId){
  const rel=(posts||[]).filter(p=>p&&p.title&&p.status==='approved'&&notFuturePost(p)&&String(p.id)!==String(currentId)).slice(0,3);
  if(!rel.length)return '';
  const cards=rel.map(p=>{
    const slug=postSlug(p);
    const plain=cleanArticleParas(p.body,p).join(' ');
    const dateTxt=p.created_at?new Date(p.created_at).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Dhaka'}):'';
    return '<a class="post reveal in" href="/news/'+slug+'">'+postCardMedia(p)
      +'<span class="bd"><span class="cat">Club news</span><h3>'+esc(p.title)+'</h3><p>'+esc(plain.slice(0,140))+'</p>'
      +'<span class="byline" style="display:block;color:var(--mut);font-size:13px;font-weight:700;margin:8px 0">By '+esc(p.author_name==='Unity Run Club'?'The Unity Run Club':(p.author_name||'The Unity Run Club'))
      +(dateTxt?' \u00b7 '+esc(dateTxt):'')+' \u00b7 '+readMins(plain)+' min read</span>'
      +'<span class="more">Read full article \u2192</span></span></a>';
  }).join('');
  return '<div class="related-wrap"><h2>Related articles</h2><div class="news">'+cards+'</div></div>';
}
function ldScript(ld){return '<script type="application/ld+json">'+JSON.stringify(ld).replace(/</g,'\\u003c')+'</'+'script>'}
async function sitemapXml(){
  const paths=['/','/about','/runs','/events','/races','/calendar','/leaderboard','/champion','/members','/gallery','/news','/blog','/club','/t-shirt','/jersey','/shop','/sponsors','/volunteer','/signup','/join','/routes','/privacy','/terms'];
  let urls=paths.map(p=>'  <url><loc>'+SITE+p+'</loc><changefreq>'+(p==='/'?'weekly':'monthly')+'</changefreq><priority>'+(p==='/'?'1.0':(p==='/events'||p==='/runs'||p==='/news'?'0.9':'0.7'))+'</priority></url>');
  const rows=await sb('events?select=slug,starts_at&is_published=eq.true&order=starts_at.desc&limit=200');
  if(rows)for(const ev of rows){
    if(ev&&ev.slug)urls.push('  <url><loc>'+SITE+'/event/'+xmlEsc(encodeURIComponent(ev.slug))+'</loc></url>');
  }
  const posts=await sb('blog_posts?select=id,title,slug,status,created_at&status=eq.approved&order=created_at.desc&limit=200');
  if(posts)for(const post of posts){
    if(post&&post.title&&post.status==='approved'&&notFuturePost(post))
      urls.push('  <url><loc>'+SITE+'/news/'+xmlEsc(postSlug(post))+'</loc>'+(post.created_at?'<lastmod>'+xmlEsc(String(post.created_at).slice(0,10))+'</lastmod>':'')+'<changefreq>monthly</changefreq><priority>0.8</priority></url>');
  }
  for(const n of FALLBACK_NEWS)
    urls.push('  <url><loc>'+SITE+'/news/'+n.slug+'</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>');
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.join('\n')+'\n</urlset>\n';
}

/* PWA manifest, served by the worker too so it can never 404
   (a static manifest.json also ships in the deploy zip). */
const MANIFEST={
  name:'The Unity Run Club',short_name:'URC',
  description:'The Unity Run Club (URC), Cumilla, Bangladesh — run together, grow together. Group runs, events, leaderboard and the official jersey.',
  lang:'en',id:'/',start_url:'/',scope:'/',prefer_related_applications:false,display:'standalone',orientation:'portrait',
  background_color:'#063d24',theme_color:'#063d24',
  categories:['sports','health','social'],
  icons:[
    {src:'/assets/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},
    {src:'/assets/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'},
    {src:'/assets/icon-maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}],
  shortcuts:[
    {name:'Runs & Events',short_name:'Runs',url:'/runs'},
    {name:'Leaderboard',short_name:'Leaderboard',url:'/leaderboard'},
    {name:'Shop — Official Jersey',short_name:'Shop',url:'/shop'}]
};

/* Unity Run Tracker PWA manifest (dedicated tracker app, no Play
   Store; start_url opens the Track tab, same account/session). */
const MANIFEST_TRACK={
  name:'Unity Run Tracker',short_name:'URC Track',
  description:'The Unity Run Club run tracker — GPS distance, pace, voice km splits. Same The Unity Run Club account as theunityrunclub.com; saved runs count on the club leaderboard.',
  lang:'en',id:'/track',start_url:'/track',scope:'/track',prefer_related_applications:false,display:'standalone',orientation:'portrait',
  background_color:'#063d24',theme_color:'#063d24',
  categories:['sports','health','fitness'],
  icons:[
    {src:'/assets/track-icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},
    {src:'/assets/track-icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'},
    {src:'/assets/track-icon-maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}],
  shortcuts:[
    {name:'Track your run',short_name:'Track',url:'/track'}]
};

/* ---- Web push sender (VAPID) ----
   Keys live ONLY in Cloudflare environment variables, never in
   code: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY (secret),
   SUPABASE_SERVICE_ROLE_KEY (secret). Optional: VAPID_SUBJECT
   (mailto:...), PUSH_ADMIN_EMAILS (comma separated).
   The same public key must be saved in admin
   "SEO, Recording & Updates" so browsers can subscribe.
   Only the signed-in club admin may call /api/send-push. */
function b64uToBytes(s){
  s=String(s||'').replace(/-/g,'+').replace(/_/g,'/');
  while(s.length%4)s+='=';
  const bin=atob(s);const out=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);
  return out;
}
function bytesToB64u(bytes){
  let bin='';const arr=new Uint8Array(bytes);
  for(let i=0;i<arr.length;i++)bin+=String.fromCharCode(arr[i]);
  return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
async function hmac(keyBytes,dataBytes){
  const key=await crypto.subtle.importKey('raw',keyBytes,{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC',key,dataBytes));
}
async function hkdfExpand(prk,info,length){
  const out=[];let prev=new Uint8Array(0);let counter=1;
  while(out.length<length){
    const data=new Uint8Array(prev.length+info.length+1);
    data.set(prev,0);data.set(info,prev.length);data[data.length-1]=counter++;
    prev=await hmac(prk,data);
    for(const b of prev)out.push(b);
  }
  return new Uint8Array(out.slice(0,length));
}
async function vapidJwt(env,endpoint){
  const pub=b64uToBytes(env.VAPID_PUBLIC_KEY);
  if(pub.length!==65||pub[0]!==4)throw new Error('bad_vapid_public_key');
  const jwk={kty:'EC',crv:'P-256',
    x:bytesToB64u(pub.slice(1,33)),y:bytesToB64u(pub.slice(33,65)),
    d:String(env.VAPID_PRIVATE_KEY).trim()};
  const key=await crypto.subtle.importKey('jwk',jwk,
    {name:'ECDSA',namedCurve:'P-256'},false,['sign']);
  const enc=new TextEncoder();
  const header=bytesToB64u(enc.encode(JSON.stringify({typ:'JWT',alg:'ES256'})));
  const payload=bytesToB64u(enc.encode(JSON.stringify({
    aud:new URL(endpoint).origin,
    exp:Math.floor(Date.now()/1000)+12*3600,
    sub:env.VAPID_SUBJECT||SITE})));
  const unsigned=header+'.'+payload;
  const sig=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,enc.encode(unsigned));
  return unsigned+'.'+bytesToB64u(sig);
}
/* RFC 8291 aes128gcm payload encryption for one subscription. */
async function encryptPush(sub,payloadText){
  const uaPublic=b64uToBytes(sub.p256dh);
  const authSecret=b64uToBytes(sub.auth);
  const asKeys=await crypto.subtle.generateKey(
    {name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
  const asPublic=new Uint8Array(await crypto.subtle.exportKey('raw',asKeys.publicKey));
  const uaKey=await crypto.subtle.importKey('raw',uaPublic,
    {name:'ECDH',namedCurve:'P-256'},false,[]);
  const secret=new Uint8Array(await crypto.subtle.deriveBits(
    {name:'ECDH',public:uaKey},asKeys.privateKey,256));
  const enc=new TextEncoder();
  const prkKey=await hmac(authSecret,secret);
  const infoPrefix=enc.encode('WebPush: info\0');
  const keyInfo=new Uint8Array(infoPrefix.length+uaPublic.length+asPublic.length);
  keyInfo.set(infoPrefix,0);keyInfo.set(uaPublic,infoPrefix.length);
  keyInfo.set(asPublic,infoPrefix.length+uaPublic.length);
  const ikm=await hkdfExpand(prkKey,keyInfo,32);
  const salt=crypto.getRandomValues(new Uint8Array(16));
  const prk=await hmac(salt,ikm);
  const cek=await hkdfExpand(prk,enc.encode('Content-Encoding: aes128gcm\0'),16);
  const nonce=await hkdfExpand(prk,enc.encode('Content-Encoding: nonce\0'),12);
  const plain=enc.encode(payloadText);
  const padded=new Uint8Array(plain.length+1);
  padded.set(plain,0);padded[plain.length]=2; /* last-record delimiter */
  const aesKey=await crypto.subtle.importKey('raw',cek,{name:'AES-GCM'},false,['encrypt']);
  const cipher=new Uint8Array(await crypto.subtle.encrypt(
    {name:'AES-GCM',iv:nonce},aesKey,padded));
  const body=new Uint8Array(16+4+1+asPublic.length+cipher.length);
  body.set(salt,0);
  new DataView(body.buffer).setUint32(16,4096);
  body[20]=asPublic.length;
  body.set(asPublic,21);
  body.set(cipher,21+asPublic.length);
  return body;
}
async function sendPushAdminOnly(request,env){
  const missing=['VAPID_PUBLIC_KEY','VAPID_PRIVATE_KEY','SUPABASE_SERVICE_ROLE_KEY']
    .filter(k=>!env[k]);
  if(missing.length)
    return Response.json({error:'not_configured',missing},{status:501});
  const token=(request.headers.get('authorization')||'').replace(/^Bearer\s+/i,'');
  if(!token)return Response.json({error:'sign_in_required'},{status:401});
  const me=await fetch(SB+'/auth/v1/user',
    {headers:{apikey:KEY,Authorization:'Bearer '+token}}).catch(()=>null);
  if(!me||!me.ok)return Response.json({error:'sign_in_required'},{status:401});
  const user=await me.json().catch(()=>({}));
  /* Admin-only: verified email must be on the server-side
     allowlist (PUSH_ADMIN_EMAILS env, else the club admin). */
  const admins=String(env.PUSH_ADMIN_EMAILS||
    'admin@example.com,admin@example.com,admin@theunityrunclub.com')
    .split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
  const verified=!!(user.email_confirmed_at||user.confirmed_at);
  const isAdmin=verified&&!!user.email&&
    admins.indexOf(String(user.email).toLowerCase())!==-1;
  if(!isAdmin)
    return Response.json({error:'admin_only'},{status:403});
  const input=await request.json().catch(()=>({}));
  const title=String(input.title||'').trim().slice(0,120);
  const bodyText=String(input.body||'').trim().slice(0,500);
  let link=String(input.url||'/').trim()||'/';
  if(link.indexOf(SITE)===0)link=link.slice(SITE.length)||'/';
  /* Old pages.dev address stays a working fallback host. */
  if(link.indexOf('https://unity-run-club.pages.dev')===0)
    link=link.slice('https://unity-run-club.pages.dev'.length)||'/';
  if(link[0]!=='/'||link.indexOf('//')===0)link='/';
  if(!title||!bodyText)
    return Response.json({error:'title_and_body_required'},{status:400});
  const svc=svcHeaders(env.SUPABASE_SERVICE_ROLE_KEY);
  const listRes=await fetch(SB+'/rest/v1/push_subscriptions?select=endpoint,p256dh,auth'
    +'&status=eq.subscribed&endpoint=not.is.null&limit=500',{headers:svc}).catch(()=>null);
  if(!listRes||!listRes.ok)
    return Response.json({error:'subscriptions_unreadable'},{status:502});
  const subs=(await listRes.json().catch(()=>[]))
    .filter(s=>s&&s.endpoint&&s.p256dh&&s.auth);
  if(!subs.length)
    return Response.json({ok:true,sent:0,failed:0,total:0,
      note:'No subscribed devices yet. Members must tap "Turn on push notifications" after the VAPID public key is saved in admin.'});
  const payload=JSON.stringify({title,body:bodyText,url:link});
  let sent=0,failed=0,gone=0;
  for(let i=0;i<subs.length;i+=10){
    await Promise.all(subs.slice(i,i+10).map(async sub=>{
      try{
        const jwt=await vapidJwt(env,sub.endpoint);
        const encrypted=await encryptPush(sub,payload);
        const r=await fetch(sub.endpoint,{method:'POST',headers:{
          Authorization:'vapid t='+jwt+', k='+String(env.VAPID_PUBLIC_KEY).trim(),
          TTL:'86400',Urgency:'normal',
          'Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream'
        },body:encrypted});
        if(r.ok||r.status===201)sent++;
        else{
          failed++;
          if(r.status===404||r.status===410){
            gone++;
            await fetch(SB+'/rest/v1/push_subscriptions?endpoint=eq.'
              +encodeURIComponent(sub.endpoint),
              {method:'DELETE',headers:svc}).catch(()=>null);
          }
        }
      }catch(e){failed++;}
    }));
  }
  return Response.json({ok:true,sent,failed,gone,total:subs.length});
}

/* Automatic confirm / thanks email for online forms + news review.
   NOT an open relay: the worker only sends when it can verify the
   triggering record itself in Supabase (service-role read), and it
   derives recipient, name, title, reason and link from that stored
   row — never from the request body. News approve/decline emails
   additionally require the signed-in club admin's token.
   Sends from noreply@theunityrunclub.com through Resend when
   RESEND_API_KEY + SUPABASE_SERVICE_ROLE_KEY are set in Cloudflare
   env (domain verified in Resend). Without them it honestly
   returns not_configured — the form itself is still saved in the
   database and the website never claims an email was sent. */
/* Supabase server key handling. Legacy service_role is a JWT
   (apikey + Authorization Bearer). New sb_secret_ keys are
   opaque, not JWTs: Supabase wants them on apikey alone, and
   a Bearer copy can be rejected / treated as anon, which made
   form-confirmation DB reads fail 403 while the admin mail
   test (which never reads the DB) worked. Also strip quotes
   a paste may have added. keyKind reports only the TYPE/role,
   never the value, so a wrong anon/publishable paste is
   visible in /api/mail-status. */
function cleanKey(v){return String(v||'').trim().replace(/^["']+|["']+$/g,'').trim()}
function svcHeaders(key,extra){
  const k=cleanKey(key);
  const h=k.indexOf('sb_')===0?{apikey:k}:{apikey:k,Authorization:'Bearer '+k};
  return Object.assign(h,extra||{});
}
function keyKind(key){
  const k=cleanKey(key);
  if(!k)return 'missing';
  if(k.indexOf('sb_secret_')===0)return 'sb_secret';
  if(k.indexOf('sb_publishable_')===0)return 'YOUR_SUPABASE_PUBLISHABLE_KEY';
  const parts=k.split('.');
  if(parts.length===3){
    try{
      const p=JSON.parse(atob(parts[1].replace(/-/g,'+').replace(/_/g,'/')));
      return 'jwt_role_'+String(p.role||'unknown');
    }catch(e){return 'jwt_unreadable';}
  }
  return 'unknown_format';
}
/* Professional email design — one shared template for every
   automatic mail. Email-client safe: table layout, inline CSS
   only, max-width 600, system fonts, explicit colours so Gmail
   mobile and dark mode stay readable. Plain-text fallback is
   always sent alongside the HTML. */
function escHtml(v){
  return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
function emailLayout(o){
  const name=String(o.name||'').trim();
  const hello=name?('Hello '+name+','):'Hello,';
  const details=(o.details||[]).filter(d=>d&&d[1]);
  const ctaUrl=o.ctaUrl||SITE, ctaLabel=o.ctaLabel||'Visit The Unity Run Club';
  const detailRows=details.map(d=>
    '<tr><td style="padding:8px 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:18px;color:#5b6b61;vertical-align:top;width:38%;">'+escHtml(d[0])+'</td>'
    +'<td style="padding:8px 0 8px 12px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:19px;color:#14231a;font-weight:bold;vertical-align:top;">'+escHtml(d[1])+'</td></tr>'
  ).join('');
  const bodyParas=(o.lines||[]).map(l=>
    '<p style="margin:0 0 14px 0;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:23px;color:#2b3a30;">'+escHtml(l)+'</p>'
  ).join('');
  const html='<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">'
    +'<meta name="viewport" content="width=device-width,initial-scale=1">'
    +'<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">'
    +'<title>'+escHtml(o.heading)+'</title></head>'
    +'<body style="margin:0;padding:0;background-color:#edf2ee;">'
    +'<div style="display:none;max-height:0;overflow:hidden;opacity:0;">'+escHtml(o.preheader||o.heading)+'</div>'
    +'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#edf2ee" style="background-color:#edf2ee;">'
    +'<tr><td align="center" style="padding:24px 12px;">'
    +'<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background-color:#ffffff;border-radius:14px;overflow:hidden;">'
    /* Header band */
    +'<tr><td bgcolor="#063d24" style="background-color:#063d24;padding:26px 32px 22px 32px;">'
    +'<div style="font-family:Arial,Helvetica,sans-serif;font-size:24px;line-height:28px;font-weight:bold;color:#ffffff;letter-spacing:.2px;">The Unity Run Club</div>'
    +'<div style="font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:18px;color:#bfe3cf;padding-top:4px;">Cumilla, Bangladesh &middot; Run together, grow together</div>'
    +'</td></tr>'
    +'<tr><td bgcolor="#f97316" style="background-color:#f97316;height:4px;line-height:4px;font-size:0;">&nbsp;</td></tr>'
    /* Body */
    +'<tr><td style="padding:30px 32px 8px 32px;background-color:#ffffff;">'
    +'<h1 style="margin:0 0 16px 0;font-family:Arial,Helvetica,sans-serif;font-size:22px;line-height:28px;color:#063d24;">'+escHtml(o.heading)+'</h1>'
    +'<p style="margin:0 0 14px 0;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:23px;color:#2b3a30;">'+escHtml(hello)+'</p>'
    +bodyParas
    +(details.length
      ?'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f2f7f3" style="background-color:#f2f7f3;border:1px solid #dce8de;border-radius:10px;margin:6px 0 22px 0;">'
       +'<tr><td style="padding:10px 18px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">'
       +detailRows+'</table></td></tr></table>'
      :'')
    /* CTA button */
    +'<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:2px 0 26px 0;"><tr>'
    +'<td bgcolor="#0a6b3c" style="background-color:#0a6b3c;border-radius:8px;">'
    +'<a href="'+escHtml(ctaUrl)+'" target="_blank" style="display:inline-block;padding:13px 26px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:20px;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:8px;">'+escHtml(ctaLabel)+' &rarr;</a>'
    +'</td></tr></table>'
    +'<p style="margin:0 0 26px 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:19px;color:#5b6b61;">Button not working? Open this link: <a href="'+escHtml(ctaUrl)+'" target="_blank" style="color:#0a6b3c;">'+escHtml(ctaUrl)+'</a></p>'
    +'</td></tr>'
    /* Footer */
    +'<tr><td bgcolor="#063d24" style="background-color:#063d24;padding:20px 32px;">'
    +'<div style="font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:19px;color:#ffffff;font-weight:bold;">The Unity Run Club &middot; Cumilla, Bangladesh</div>'
    +'<div style="font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:18px;color:#bfe3cf;padding-top:6px;">This is an automatic email from noreply@theunityrunclub.com. Replies go to the club team at <a href="mailto:admin@theunityrunclub.com" style="color:#ffffff;">admin@theunityrunclub.com</a> &mdash; write to us there with any question.</div>'
    +'<div style="font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:18px;color:#bfe3cf;padding-top:6px;"><a href="'+SITE+'" target="_blank" style="color:#ffffff;">theunityrunclub.com</a></div>'
    +'</td></tr>'
    +'</table></td></tr></table></body></html>';
  const text=[hello,'',o.heading,''].concat(o.lines||[])
    .concat(details.length?[''].concat(details.map(d=>d[0]+': '+d[1])):[])
    .concat(['',ctaLabel+': '+ctaUrl,'','Run together, grow together.',
      'The Unity Run Club · Cumilla, Bangladesh',SITE,
      'Automatic email from noreply@theunityrunclub.com — replies go to admin@theunityrunclub.com.'])
    .join('\n');
  return {html,text};
}
async function confirmEmail(request,env){
  const input=await request.json().catch(()=>({}));
  const kind=String(input.kind||'').slice(0,40);
  const kinds=['sponsor','jersey','interest','contact','volunteer','race','updates','news-submitted','news-approved','news-declined','mail-test'];
  if(kinds.indexOf(kind)===-1)return Response.json({error:'bad_request'},{status:400});
  const RESEND_KEY=cleanKey(env.RESEND_API_KEY);
  const SERVICE_KEY=cleanKey(env.SUPABASE_SERVICE_ROLE_KEY);
  if(!RESEND_KEY||!SERVICE_KEY)
    return Response.json({error:'not_configured',sent:false},{status:501});
  const svc=svcHeaders(SERVICE_KEY);
  let dbReadStatus=0,dbReadDetail='';
  async function findRow(path){
    let r=await fetch(SB+'/rest/v1/'+path,{headers:svc}).catch(()=>null);
    if(r&&(r.status===401||r.status===403)){
      /* One retry with the other header shape (apikey-only
         <-> apikey+Bearer) in case the pasted key type and
         gateway disagree. Same key, no value exposed. */
      const alt=SERVICE_KEY.indexOf('sb_')===0
        ?{apikey:SERVICE_KEY,Authorization:'Bearer '+SERVICE_KEY}
        :{apikey:SERVICE_KEY};
      const r2=await fetch(SB+'/rest/v1/'+path,{headers:alt}).catch(()=>null);
      if(r2&&(r2.ok||r2.status!==403))r=r2;
    }
    if(!r||!r.ok){
      dbReadStatus=r?r.status:0;
      dbReadDetail=r?String(await r.text().catch(()=>'')).slice(0,200):'';
      return null;
    }
    const rows=await r.json().catch(()=>[]);
    return Array.isArray(rows)&&rows.length?rows[0]:null;
  }
  const recent=new Date(Date.now()-15*60*1000).toISOString();
  let email='',name='',title='',reason='',link='';
  if(kind==='mail-test'){
    const token=(request.headers.get('authorization')||'').replace(/^Bearer\s+/i,'');
    if(!token)return Response.json({error:'sign_in_required'},{status:401});
    const me=await fetch(SB+'/auth/v1/user',{headers:{apikey:KEY,Authorization:'Bearer '+token}}).catch(()=>null);
    if(!me||!me.ok)return Response.json({error:'sign_in_required'},{status:401});
    const user=await me.json().catch(()=>({}));
    const admins=String(env.PUSH_ADMIN_EMAILS||'admin@example.com,admin@example.com,admin@theunityrunclub.com').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
    if(!user.email||admins.indexOf(String(user.email).toLowerCase())===-1)return Response.json({error:'admin_only'},{status:403});
    email='admin@example.com';name='Imran';title='Mail test';
  }else if(kind==='news-approved'||kind==='news-declined'){
    /* Admin-only, same allowlist as push sending. */
    const token=(request.headers.get('authorization')||'').replace(/^Bearer\s+/i,'');
    if(!token)return Response.json({error:'sign_in_required'},{status:401});
    const me=await fetch(SB+'/auth/v1/user',{headers:{apikey:KEY,Authorization:'Bearer '+token}}).catch(()=>null);
    if(!me||!me.ok)return Response.json({error:'sign_in_required'},{status:401});
    const user=await me.json().catch(()=>({}));
    const admins=String(env.PUSH_ADMIN_EMAILS||
      'admin@example.com,admin@example.com,admin@theunityrunclub.com')
      .split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
    const verified=!!(user.email_confirmed_at||user.confirmed_at);
    if(!verified||!user.email||admins.indexOf(String(user.email).toLowerCase())===-1)
      return Response.json({error:'admin_only'},{status:403});
    const postId=String(input.post_id||'');
    if(!/^[0-9a-f-]{20,}$/i.test(postId))return Response.json({error:'bad_request'},{status:400});
    const post=await findRow('blog_posts?select=id,title,slug,author_name,author_email,status,decline_reason&id=eq.'+encodeURIComponent(postId)+'&limit=1');
    if(!post||!post.author_email)return Response.json({error:'record_not_found',sent:false},{status:404});
    if(kind==='news-approved'&&post.status!=='approved')
      return Response.json({error:'not_approved',sent:false},{status:409});
    if(kind==='news-declined'&&post.status!=='rejected')
      return Response.json({error:'not_declined',sent:false},{status:409});
    email=post.author_email;name=post.author_name||'';title=post.title||'';
    reason=post.decline_reason||'';
    link=SITE+'/news/'+postSlug(post);
  }else if(kind==='news-submitted'){
    const em=String(input.email||'').trim().toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))return Response.json({error:'bad_request'},{status:400});
    const post=await findRow('blog_posts?select=*&author_email=eq.'+encodeURIComponent(em)+'&created_at=gte.'+encodeURIComponent(recent)+'&order=created_at.desc&limit=1');
    if(!post)return Response.json({error:dbReadStatus?'db_read_failed':'record_not_found',sent:false,status:dbReadStatus,detail:dbReadDetail,service_key_kind:keyKind(SERVICE_KEY)},{status:dbReadStatus?502:404});
    email=post.author_email;name=post.author_name||'';title=post.title||'';
  }else if(kind==='jersey'||kind==='updates'){
    const em=String(input.email||'').trim().toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))return Response.json({error:'bad_request'},{status:400});
    const row=await findRow('jersey_notify?select=*&email=ilike.'+encodeURIComponent(em)+'&order=created_at.desc&limit=1')
      ||await findRow('update_subscribers?select=*&email=ilike.'+encodeURIComponent(em)+'&order=created_at.desc&limit=1');
    if(!row)return Response.json({error:dbReadStatus?'db_read_failed':'record_not_found',sent:false,status:dbReadStatus,detail:dbReadDetail,service_key_kind:keyKind(SERVICE_KEY)},{status:dbReadStatus?502:404});
    email=row.email;name=row.name||'';
  }else{
    /* sponsor + interest + contact + volunteer + race all save to
       sponsor_applications in the website form handler. */
    const em=String(input.email||'').trim().toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))return Response.json({error:'bad_request'},{status:400});
    const row=await findRow('sponsor_applications?select=*&email=eq.'+encodeURIComponent(em)+'&created_at=gte.'+encodeURIComponent(recent)+'&order=created_at.desc&limit=1');
    if(!row)return Response.json({error:dbReadStatus?'db_read_failed':'record_not_found',sent:false,status:dbReadStatus,detail:dbReadDetail,service_key_kind:keyKind(SERVICE_KEY)},{status:dbReadStatus?502:404});
    email=row.email;name=row.contact_name||row.contact_person||'';
  }
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email||'')))
    return Response.json({error:'record_not_found',sent:false},{status:404});
  let subject='Thank you — The Unity Run Club',heading='Thank you',lines=[],
      details=[],ctaLabel='Visit The Unity Run Club',ctaUrl=SITE;
  if(kind==='jersey'){subject='You are on the URC jersey notify list';heading='You are on the jersey notify list ✓';
    lines=['Thank you — you are on the official The Unity Run Club jersey notify list.','We will email you the moment the price and ordering open. Joining the list is not an order, and no payment was taken.'];
    details=[['You joined','Official jersey notify list'],['Email',email],['Next step','We email you when ordering opens']];
    ctaLabel='See the club shop';ctaUrl=SITE+'/shop';}
  else if(kind==='interest'){subject='Thank you for your interest — The Unity Run Club';heading='Thank you for your interest ✓';
    lines=['Thank you for showing interest in a The Unity Run Club run.','Your details reached the club online. We will email you the date, time and meeting point as soon as they are confirmed.'];
    details=[['You sent','Register interest'],['Email',email],['Next step','Date, time and meeting point by email']];
    ctaLabel='See upcoming runs';ctaUrl=SITE+'/events';}
  else if(kind==='volunteer'){subject='Volunteer application received — The Unity Run Club';heading='Volunteer application received ✓';
    lines=['Thank you for offering to volunteer with The Unity Run Club.','Your application reached the club online. The club team will reply to this email.'];
    details=[['You sent','Volunteer application'],['Email',email],['Next step','The club team replies by email']];
    ctaLabel='Volunteer with the club';ctaUrl=SITE+'/volunteer';}
  else if(kind==='sponsor'){subject='Sponsor application received — The Unity Run Club';heading='Sponsor application received ✓';
    lines=['Thank you for your sponsor application to The Unity Run Club.','It reached the club online. The club team will reply to this email.'];
    details=[['You sent','Sponsor application'],['Email',email],['Next step','The club team replies by email']];
    ctaLabel='Sponsor packages';ctaUrl=SITE+'/sponsors';}
  else if(kind==='contact'){subject='Message received — The Unity Run Club';heading='Message received ✓';
    lines=['Thank you for your message to The Unity Run Club.','It reached the club online. The club team will reply to this email.'];
    details=[['You sent','Contact message'],['Email',email],['Next step','The club team replies by email']];}
  else if(kind==='race'){subject='Race received for review — The Unity Run Club';heading='Race received for review ✓';
    lines=['Thank you for sending a race to The Unity Run Club.','The club checks every race before publishing it, so only real, confirmed races appear on the calendar.'];
    details=[['You sent','A race for the calendar'],['Email',email],['Next step','Club review before publishing']];
    ctaLabel='Bangladesh race calendar';ctaUrl=SITE+'/calendar';}
  else if(kind==='news-submitted'){subject='Your news is with the club admin — The Unity Run Club';heading='Your news is with the club admin ✓';
    lines=['Thank you — your news "'+title+'" was sent for admin review.','When it is approved it appears on the News page with its own shareable link. If it is declined, we email you the reason.'];
    details=[['Your news',title],['Status','Waiting for admin review'],['Next step','We email you the decision']];
    ctaLabel='Read club news';ctaUrl=SITE+'/news';}
  else if(kind==='news-approved'){subject='Your news is live — The Unity Run Club';heading='Your news is live 🎉';
    lines=['Good news — "'+title+'" was approved and is now live on The Unity Run Club News page.','Share it with your friends and fellow runners.'];
    details=[['Your news',title],['Status','Approved and published']];
    ctaLabel='Read your news';ctaUrl=link||SITE+'/news';}
  else if(kind==='news-declined'){subject='About your news submission — The Unity Run Club';heading='About your news submission';
    lines=['Thank you for writing "'+title+'" for The Unity Run Club.','The club admin could not publish it this time. You are welcome to fix it and send it again.'];
    details=[['Your news',title],['Status','Not published this time'],['Reason',reason||'—']];
    ctaLabel='Write news again';ctaUrl=SITE+'/news';}
  else if(kind==='mail-test'){subject='The Unity Run Club mail test ✓';heading='Automatic email is working ✓';
    lines=['This is a test of The Unity Run Club automatic email system.','It was sent from noreply@theunityrunclub.com through Resend, with the new professional design.'];
    details=[['Sender','noreply@theunityrunclub.com'],['Reply to','admin@theunityrunclub.com'],['Status','Working ✓']];}
  else{heading='You will get club updates first ✓';
    lines=['Thank you — you are subscribed to The Unity Run Club updates.','New runs, events and jersey news will reach this email first.'];
    details=[['You joined','Club updates'],['Email',email],['Next step','Run, event and jersey news by email']];
    ctaLabel='See upcoming runs';ctaUrl=SITE+'/events';}
  /* Duplicate guard: one confirmation per kind+address per 15 min. */
  try{
    const cache=await caches.open('urc-confirm-email');
    const key=new Request('https://confirm-email.internal/'+kind+'/'+encodeURIComponent(email));
    if(await cache.match(key))return Response.json({ok:true,sent:false,duplicate:true});
  }catch(e){}
  const mail=emailLayout({name,heading,preheader:subject,lines,details,ctaLabel,ctaUrl});
  const r=await fetch('https://api.resend.com/emails',{method:'POST',
    headers:{Authorization:'Bearer '+RESEND_KEY,'Content-Type':'application/json'},
    body:JSON.stringify({from:env.CONFIRM_FROM||'The Unity Run Club <noreply@theunityrunclub.com>',reply_to:'admin@theunityrunclub.com',
      to:[email],subject,html:mail.html,text:mail.text})}).catch(()=>null);
  if(!r||!r.ok){const detail=r?await r.text().catch(()=>''):'';return Response.json({error:'send_failed',sent:false,status:r?r.status:0,detail:String(detail).slice(0,200)},{status:502});}
  try{const cache=await caches.open('urc-confirm-email');await cache.put(new Request('https://confirm-email.internal/'+kind+'/'+encodeURIComponent(email)),new Response('1',{headers:{'cache-control':'max-age=900'}}));}catch(e){}
  return Response.json({ok:true,sent:true});
}


/* POST /api/payment-sms — bKash/Nagad SMS forwarded by the
   Android app on the receiver-SIM phone. Auth: Bearer token ==
   env PAYMENT_SMS_SECRET (same token generated in the app).
   Idempotent: a duplicate TrxID that is still unmatched retries
   matching instead of failing, so app retries can finish a
   half-completed match. Amount must equal order total exactly. */
function tokenEq(a,b){a=String(a||'');b=String(b||'');if(a.length!==b.length||!a)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0}
async function paymentSms(request,env){
  if(!env.PAYMENT_SMS_SECRET||!env.SUPABASE_SERVICE_ROLE_KEY)
    return Response.json({error:'not_configured',payment_sms_secret:!!env.PAYMENT_SMS_SECRET,service_role:!!env.SUPABASE_SERVICE_ROLE_KEY},{status:501});
  const auth=(request.headers.get('authorization')||'').replace(/^Bearer\s+/i,'').trim();
  if(!tokenEq(auth,env.PAYMENT_SMS_SECRET))
    return Response.json({error:'bad_token'},{status:401});
  const input=await request.json().catch(()=>({}));
  if(input.test===true)return Response.json({ok:true,test:true});
  const provider=String(input.provider||'').toLowerCase().trim();
  const amount=Number(input.amount_bdt);
  const trxId=String(input.trx_id||'').trim().toUpperCase().slice(0,32);
  let sender=String(input.sender_number||'').replace(/[^0-9]/g,'');
  if(sender.startsWith('880'))sender='0'+sender.slice(3);
  sender=sender.slice(0,15);
  if(!['bkash','nagad'].includes(provider)||!(amount>0)||amount>1000000||!/^[A-Z0-9]{6,32}$/.test(trxId))
    return Response.json({error:'bad_request'},{status:400});
  const svc=svcHeaders(env.SUPABASE_SERVICE_ROLE_KEY,{'Content-Type':'application/json'});
  const rest=(path,opts)=>fetch(SB+'/rest/v1/'+path,Object.assign({headers:svc},opts||{})).catch(()=>null);
  let smsRow=null;
  const ins=await rest('payment_sms',{method:'POST',
    headers:Object.assign({},svc,{Prefer:'return=representation'}),
    body:JSON.stringify({provider,amount_bdt:amount,trx_id:trxId,
      sender_number:sender||null,
      sms_sender:String(input.sms_sender||'').slice(0,40)||null,
      sms_body:String(input.sms_body||'').slice(0,1000)||null,
      received_at:input.received_at||new Date().toISOString(),
      device_id:String(input.device_id||request.headers.get('x-urc-device')||'').slice(0,40)||null,
      status:'unmatched'})});
  if(!ins)return Response.json({error:'db_unreachable'},{status:502});
  if(ins.status===409){
    const ex=await rest('payment_sms?select=id,status,order_id&provider=eq.'+provider+'&trx_id=eq.'+encodeURIComponent(trxId)+'&limit=1');
    const rows=ex&&ex.ok?await ex.json().catch(()=>[]):[];
    smsRow=rows[0]||null;
    if(smsRow&&smsRow.status==='matched')
      return Response.json({ok:true,matched:true,duplicate:true,order_id:smsRow.order_id});
    if(!smsRow)return Response.json({error:'duplicate_trx'},{status:409});
    /* still unmatched: fall through and retry matching */
  }else if(!ins.ok){
    return Response.json({error:'db_error',status:ins.status,hint:'Run PAYMENT_CONNECT_SQL.sql in Supabase'},{status:502});
  }else{
    smsRow=(await ins.json().catch(()=>[]))[0]||{};
  }
  const pending='status=in.(pending-payment,received,confirmed)';
  const cols='select=id,total_bdt,payable_amount_bdt,payment_reference,status,name,email,whatsapp,sender_number';
  const amtOf=r=>Number(r.payable_amount_bdt||r.total_bdt);
  let order=null;
  const byTrx=await rest('jersey_orders?'+cols+'&trx_id=eq.'+encodeURIComponent(trxId)+'&'+pending+'&limit=5');
  if(byTrx&&byTrx.ok){
    const rows=await byTrx.json().catch(()=>[]);
    order=rows.find(r=>{if(amtOf(r)!==amount)return false;const sn=String(r.sender_number||'').replace(/[^0-9]/g,'');const sl=sn.startsWith('880')?'0'+sn.slice(3):sn;return !sl||!sender||sl===sender;})||null;
  }
  if(!order&&sender){
    const since=new Date(Date.now()-7*24*3600*1000).toISOString();
    const bySender=await rest('jersey_orders?'+cols+'&'+pending
      +'&created_at=gte.'+encodeURIComponent(since)+'&order=created_at.desc&limit=20');
    if(bySender&&bySender.ok){
      const rows=await bySender.json().catch(()=>[]);
      order=rows.find(r=>{
        const w=String(r.whatsapp||'').replace(/[^0-9]/g,'');
        const wl=w.startsWith('880')?'0'+w.slice(3):w;
        const sn=String(r.sender_number||'').replace(/[^0-9]/g,'');const sl=sn.startsWith('880')?'0'+sn.slice(3):sn;return amtOf(r)===amount&&(wl===sender||sl===sender);
      })||null;
    }
  }
  if(!order)return Response.json({ok:true,matched:false});
  const now=new Date().toISOString();
  const upd=await rest('jersey_orders?id=eq.'+encodeURIComponent(order.id),{method:'PATCH',
    headers:Object.assign({},svc,{Prefer:'return=representation'}),
    body:JSON.stringify({status:'paid',trx_id:trxId,sender_number:sender||null,
      payment_method:provider,paid_at:now,updated_at:now})});
  if(!upd||!upd.ok)return Response.json({error:'order_update_failed',status:upd?upd.status:0},{status:502});
  if(smsRow&&smsRow.id)await rest('payment_sms?id=eq.'+encodeURIComponent(smsRow.id),{method:'PATCH',
    body:JSON.stringify({status:'matched',order_id:order.id})});
  /* Best-effort paid confirmation from noreply@ (never blocks payment). */
  let emailed=false;
  if(env.RESEND_API_KEY&&order.email&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(order.email)){
const mail=emailLayout({name:order.name||'',heading:'Payment received ✓',
      preheader:'Your The Unity Run Club payment was received and your order is marked paid.',
      lines:['Your payment was received and your The Unity Run Club order is marked paid. Thank you for supporting the club.','The club will contact you about delivery. Keep this email as your payment receipt.'],
      details:[['Order number',order.payment_reference||String(order.id).slice(0,8)],['Amount','৳'+amount],['Method',provider],['TrxID',trxId],['Status','Paid ✓'],['WhatsApp','01XXXXXXXXX']],
      ctaLabel:'Visit the club shop',ctaUrl:SITE+'/shop'});
    const r=await fetch('https://api.resend.com/emails',{method:'POST',
      headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},
      body:JSON.stringify({from:env.CONFIRM_FROM||'The Unity Run Club <noreply@theunityrunclub.com>',
        reply_to:'admin@theunityrunclub.com',to:[order.email],
        subject:'Payment received ✓ — The Unity Run Club',
        html:mail.html,text:mail.text})}).catch(()=>null);
    emailed=!!(r&&r.ok);
  }
  await pushToSheet(env,'Payments',[now,order.payment_reference||order.id,order.name||'',order.whatsapp||'',provider,sender||'',amount,trxId,'paid','sms-auto',trxId]);
  return Response.json({ok:true,matched:true,order_id:order.id,emailed});
}


/* POST /api/fb-import — import photos from a club Facebook PAGE
   post/album/photo via Meta Graph API (no scraping). Admin only
   (Supabase JWT, email must be the club admin). Page token lives
   only in Cloudflare secret FB_PAGE_ACCESS_TOKEN. Batched: admin
   calls repeatedly with next_cursor until empty (20 per call) so
   100-200 photos never hit one request's time limit. Each image
   is downloaded server-side, uploaded to Supabase event-photos
   bucket (service role) and inserted into event_photos with
   source='facebook' + fb_photo_id dedupe (FB_IMPORT_SQL.sql;
   falls back to caption marker if columns not added yet).
   Personal profile / group posts cannot be read by Graph API —
   honest error, photographer should post on the club Page. */
function fbParseLink(raw){
  let u;try{u=new URL(String(raw||'').trim())}catch(e){return null}
  if(!/(^|\.)facebook\.com$/.test(u.hostname)&&u.hostname!=='fb.watch')return null;
  const p=u.pathname,q=u.searchParams;
  if(/\/groups\//.test(p))return{kind:'personal_or_group'};
  let m;
  if((m=p.match(/\/media\/set\/?$/))||q.get('set')){
    const s=q.get('set')||'';const a=s.match(/a\.(\d+)/);
    if(a)return{kind:'album',id:a[1]};
  }
  if(q.get('fbid')&&/photo/.test(p))return{kind:'photo',id:q.get('fbid')};
  if((m=p.match(/\/photos\/a\.(\d+)\/(\d+)/)))return{kind:'photo',id:m[2],album:m[1]};
  if((m=p.match(/\/photos\/(\d+)/)))return{kind:'photo',id:m[1]};
  if(q.get('story_fbid'))return{kind:'post',id:q.get('story_fbid')};
  if((m=p.match(/\/(?:posts|videos)\/([A-Za-z0-9_]+)/)))return{kind:'post',id:m[1]};
  if((m=p.match(/\/permalink\/([A-Za-z0-9_]+)/)))return{kind:'post',id:m[1]};
  if((m=p.match(/\/albums?\/(\d+)/)))return{kind:'album',id:m[1]};
  return null;
}
async function fbImport(request,env){
  const token=(request.headers.get('authorization')||'').replace(/^Bearer\s+/i,'');
  if(!token)return Response.json({error:'sign_in_required'},{status:401});
  const me=await fetch(SB+'/auth/v1/user',{headers:{apikey:KEY,Authorization:'Bearer '+token}}).catch(()=>null);
  if(!me||!me.ok)return Response.json({error:'sign_in_required'},{status:401});
  const user=await me.json().catch(()=>({}));
  if(String(user.email||'').toLowerCase()!=='admin@example.com')
    return Response.json({error:'admin_only'},{status:403});
  const input=await request.json().catch(()=>({}));
  const eventId=String(input.event_id||'');
  if(!/^[0-9a-f-]{20,}$/i.test(eventId))return Response.json({error:'bad_event'},{status:400});
  const link=fbParseLink(input.url);
  if(!link)return Response.json({error:'bad_link',detail:'Facebook post/album/photo link bujha jay ni — club Page-er post link paste korun.'},{status:400});
  if(link.kind==='personal_or_group')
    return Response.json({error:'fb_personal_or_group'},{status:422});
  const fbToken=cleanKey(env.FB_PAGE_ACCESS_TOKEN);
  if(!fbToken)return Response.json({error:'fb_token_not_configured',
    detail:'Cloudflare secret FB_PAGE_ACCESS_TOKEN bosano nai. Meta app + Page token (pages_read_engagement) baniye Cloudflare Pages Settings > Variables and Secrets-e bosan.'},{status:501});
  if(!cleanKey(env.SUPABASE_SERVICE_ROLE_KEY))
    return Response.json({error:'not_configured',detail:'SUPABASE_SERVICE_ROLE_KEY nai.'},{status:501});
  const limit=Math.min(25,Math.max(1,parseInt(input.limit)||20));
  const cursor=String(input.cursor||'');
  const graph=async path=>{
    const r=await fetch('https://graph.facebook.com/v21.0/'+path,
      {headers:{Authorization:'Bearer '+fbToken}}).catch(()=>null);
    const d=r?await r.json().catch(()=>({})):null;
    return{r,d};
  };
  /* Collect this batch of {fbId, src} */
  let photos=[],nextCursor='';
  if(link.kind==='album'){
    let path=link.id+'/photos?fields=id,images,source,name&limit='+limit;
    if(cursor)path+='&after='+encodeURIComponent(cursor);
    const{r,d}=await graph(path);
    if(!r||!r.ok)return Response.json({error:'fb_graph_error',
      detail:(d&&d.error&&d.error.message)||'Graph API album porte pareni — Page token/permission check korun.'},{status:502});
    photos=(d.data||[]).map(p=>({fbId:p.id,
      src:(p.images&&p.images[0]&&p.images[0].source)||p.source||'',name:p.name||''})).filter(p=>p.src);
    nextCursor=(d.paging&&d.paging.cursors&&d.paging.next)?d.paging.cursors.after:'';
  }else if(link.kind==='photo'){
    if(cursor)return Response.json({ok:true,imported:[],skipped:0,failed:0,next_cursor:''});
    const{r,d}=await graph(link.id+'?fields=id,images,source,name');
    if(!r||!r.ok)return Response.json({error:'fb_graph_error',
      detail:(d&&d.error&&d.error.message)||'Graph API photo porte pareni — eta club Page-er photo to?'},{status:502});
    const src=(d.images&&d.images[0]&&d.images[0].source)||d.source||'';
    if(src)photos=[{fbId:d.id,src,name:d.name||''}];
  }else{ /* post */
    const{r,d}=await graph(link.id+'?fields=attachments{media,subattachments.limit(200){media,target}}');
    if(!r||!r.ok)return Response.json({error:'fb_graph_error',
      detail:(d&&d.error&&d.error.message)||'Graph API post porte pareni — pfbid link hole Page-er album link ba numeric post link try korun.'},{status:502});
    const all=[];
    ((d.attachments&&d.attachments.data)||[]).forEach(a=>{
      const subs=(a.subattachments&&a.subattachments.data)||[];
      if(subs.length)subs.forEach(s=>{
        const src=s.media&&s.media.image&&s.media.image.src;
        if(src)all.push({fbId:(s.target&&s.target.id)||'',src,name:''});
      });
      else{const src=a.media&&a.media.image&&a.media.image.src;
        if(src)all.push({fbId:'',src,name:''});}
    });
    const start=parseInt(cursor)||0;
    photos=all.slice(start,start+limit);
    nextCursor=start+limit<all.length?String(start+limit):'';
    if(!all.length)return Response.json({error:'fb_no_photos',
      detail:'Ei post-e kono photo attachment pawa jay ni.'},{status:422});
  }
  const svc=svcHeaders(env.SUPABASE_SERVICE_ROLE_KEY);
  const svcJson=svcHeaders(env.SUPABASE_SERVICE_ROLE_KEY,{'Content-Type':'application/json'});
  const imported=[];let skipped=0,failed=0;
  for(const p of photos.slice(0,200)){
    try{
      const marker=p.fbId?'facebook:'+p.fbId:'';
      if(marker){
        let dup=await fetch(SB+'/rest/v1/event_photos?select=id&fb_photo_id=eq.'
          +encodeURIComponent(p.fbId)+'&limit=1',{headers:svc}).catch(()=>null);
        if(dup&&dup.ok){const rows=await dup.json().catch(()=>[]);
          if(rows.length){skipped++;continue}}
        else{ /* fb_photo_id column nai — caption marker diye dedupe */
          dup=await fetch(SB+'/rest/v1/event_photos?select=id&caption=eq.'
            +encodeURIComponent(marker)+'&limit=1',{headers:svc}).catch(()=>null);
          if(dup&&dup.ok){const rows=await dup.json().catch(()=>[]);
            if(rows.length){skipped++;continue}}
        }
      }
      const img=await fetch(p.src).catch(()=>null);
      if(!img||!img.ok){failed++;continue}
      const buf=await img.arrayBuffer();
      if(!buf.byteLength||buf.byteLength>15*1024*1024){failed++;continue}
      const ct=img.headers.get('content-type')||'image/jpeg';
      const ext=/png/.test(ct)?'png':/webp/.test(ct)?'webp':'jpg';
      const path=eventId+'/fb-'+(p.fbId||Date.now())+'-'+Math.random().toString(36).slice(2,7)+'.'+ext;
      const up=await fetch(SB+'/storage/v1/object/event-photos/'+path,
        {method:'POST',headers:svcHeaders(env.SUPABASE_SERVICE_ROLE_KEY,
          {'Content-Type':ct,'x-upsert':'true'}),body:buf}).catch(()=>null);
      if(!up||!up.ok){failed++;continue}
      const imageUrl=SB+'/storage/v1/object/public/event-photos/'+path;
      let ins=await fetch(SB+'/rest/v1/event_photos',{method:'POST',
        headers:Object.assign({},svcJson,{Prefer:'return=representation'}),
        body:JSON.stringify({event_id:eventId,image_url:imageUrl,
          caption:p.name||null,bib_numbers:[],source:'facebook',
          fb_photo_id:p.fbId||null})}).catch(()=>null);
      if(!ins||!ins.ok){ /* source/fb_photo_id column na thakle fallback */
        ins=await fetch(SB+'/rest/v1/event_photos',{method:'POST',
          headers:Object.assign({},svcJson,{Prefer:'return=representation'}),
          body:JSON.stringify({event_id:eventId,image_url:imageUrl,
            caption:marker||p.name||null,bib_numbers:[]})}).catch(()=>null);
      }
      if(!ins||!ins.ok){failed++;continue}
      const rows=await ins.json().catch(()=>[]);
      if(rows[0])imported.push({id:rows[0].id,image_url:imageUrl,fb_photo_id:p.fbId});
      else failed++;
    }catch(e){failed++}
  }
  return Response.json({ok:true,imported,skipped,failed,next_cursor:nextCursor});
}



/* azfix57: POST /api/welcome-member — after email verification/login,
   sends ONE welcome email with auto URC ID + profile QR link.
   Auth: caller's Supabase JWT; profile read with service role.
   QR token itself is never emailed. Idempotent via welcome_email_sent_at
   column if present, else 30-day cache guard. */
async function welcomeMember(request,env){
  const token=(request.headers.get('authorization')||'').replace(/^Bearer\s+/i,'');
  if(!token)return Response.json({error:'sign_in_required'},{status:401});
  const me=await fetch(SB+'/auth/v1/user',{headers:{apikey:KEY,Authorization:'Bearer '+token}}).catch(()=>null);
  if(!me||!me.ok)return Response.json({error:'sign_in_required'},{status:401});
  const user=await me.json().catch(()=>({}));
  if(!user.id||!user.email)return Response.json({error:'no_user'},{status:400});
  if(!env.RESEND_API_KEY||!env.SUPABASE_SERVICE_ROLE_KEY)
    return Response.json({ok:true,sent:false,reason:'not_configured'});
  const svc=svcHeaders(env.SUPABASE_SERVICE_ROLE_KEY,{'Content-Type':'application/json'});
  const q=await fetch(SB+'/rest/v1/member_profiles?select=display_name,member_number,member_no,status,welcome_email_sent_at&user_id=eq.'+encodeURIComponent(user.id)+'&limit=1',{headers:svc}).catch(()=>null);
  const rows=q&&q.ok?await q.json().catch(()=>[]):[];
  const prof=rows[0]||{};
  if(prof.welcome_email_sent_at)return Response.json({ok:true,sent:false,duplicate:true,member_number:prof.member_number||prof.member_no||null});
  try{const c=await caches.open('urc-welcome');const k=new Request('https://welcome.internal/'+user.id);
    if(await c.match(k))return Response.json({ok:true,sent:false,duplicate:true});}catch(e){}
  const memberNo=prof.member_number||prof.member_no||'assigned in your profile';
  const name=prof.display_name||(user.user_metadata&&(user.user_metadata.full_name||user.user_metadata.name))||'';
  const mail=emailLayout({name,heading:'Welcome to The Unity Run Club ✓',
    preheader:'Your URC member ID and attendance QR are ready in your profile.',
    lines:['Your account is ready — no approval wait. Your official member ID and personal attendance QR are in your profile.','Show your QR at club runs for check-in. Keep it private — do not share a screenshot of it.'],
    details:[['Member ID',memberNo],['Status','Official member ✓'],['Attendance QR','In your profile'],['WhatsApp / call','01XXXXXXXXX']],
    ctaLabel:'Open my profile & QR',ctaUrl:SITE+'/#profile'});
  const r=await fetch('https://api.resend.com/emails',{method:'POST',
    headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},
    body:JSON.stringify({from:env.CONFIRM_FROM||'The Unity Run Club <noreply@theunityrunclub.com>',
      reply_to:'admin@theunityrunclub.com',to:[user.email],
      subject:'Welcome to The Unity Run Club ✓ Your member ID: '+memberNo,
      html:mail.html,text:mail.text})}).catch(()=>null);
  if(!r||!r.ok)return Response.json({ok:true,sent:false,reason:'send_failed'});
  await fetch(SB+'/rest/v1/member_profiles?user_id=eq.'+encodeURIComponent(user.id),
    {method:'PATCH',headers:svc,body:JSON.stringify({welcome_email_sent_at:new Date().toISOString()})}).catch(()=>null);
  try{const c=await caches.open('urc-welcome');await c.put(new Request('https://welcome.internal/'+user.id),new Response('1',{headers:{'cache-control':'max-age=2592000'}}));}catch(e){}
  await pushToSheet(env,'Members',[memberNo,name,user.email,'','','approved',new Date().toISOString(),user.id]);
  return Response.json({ok:true,sent:true,member_number:memberNo});
}


/* azfix61: Google Sheet auto-sync. Secrets (Cloudflare, never in code):
   SHEET_WEBHOOK_URL + SHEET_WEBHOOK_SECRET (Apps Script web app).
   Non-blocking: Sheet down/unconfigured never blocks order/payment. */
async function pushToSheet(env,tab,row){
  if(!env.SHEET_WEBHOOK_URL||!env.SHEET_WEBHOOK_SECRET)return false;
  try{
    const r=await fetch(env.SHEET_WEBHOOK_URL,{method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({secret:env.SHEET_WEBHOOK_SECRET,tab,row})});
    return !!(r&&r.ok);
  }catch(e){return false}
}
/* POST /api/sheet-sync — browser call sites (order/sponsor/notify/contact).
   Anti-spam: tab allowlist, row caps, and the Source ID (last value) must
   exist in the matching DB table (service-role check) before forwarding,
   so fake rows cannot be pushed without a real DB record. */
const SHEET_TABLES={Orders:['jersey_orders','payment_reference'],
  Sponsor:['sponsor_applications','email'],Notify:['jersey_notify','email'],
  Contact:['sponsor_applications','email'],Events:['event_registrations','email']};
async function sheetSync(request,env){
  if(!env.SHEET_WEBHOOK_URL||!env.SHEET_WEBHOOK_SECRET||!env.SUPABASE_SERVICE_ROLE_KEY)
    return Response.json({ok:true,synced:false,reason:'not_configured'});
  const input=await request.json().catch(()=>({}));
  const tab=String(input.tab||'');
  const row=Array.isArray(input.row)?input.row.slice(0,20).map(v=>String(v==null?'':v).slice(0,500)):null;
  const map=SHEET_TABLES[tab];
  if(!map||!row||!row.length)return Response.json({error:'bad_tab_row'},{status:400});
  const sourceId=row[row.length-1];
  if(!sourceId)return Response.json({error:'no_source_id'},{status:400});
  const svc=svcHeaders(env.SUPABASE_SERVICE_ROLE_KEY);
  const q=await fetch(SB+'/rest/v1/'+map[0]+'?select='+map[1]+'&'+map[1]+'=eq.'
    +encodeURIComponent(sourceId)+'&limit=1',{headers:svc}).catch(()=>null);
  const rows=q&&q.ok?await q.json().catch(()=>[]):[];
  if(!rows.length)return Response.json({ok:true,synced:false,reason:'source_not_found'});
  const synced=await pushToSheet(env,tab,row);
  return Response.json({ok:true,synced});
}

/* azfix64: Textbee SMS OTP (checkout + profile mobile verification).
   Server-side only. Secrets (Cloudflare, never in code/chat):
   TEXTBEE_API_KEY (required), TEXTBEE_DEVICE_ID (optional, else default
   device), OTP_SECRET (optional pepper; falls back to TEXTBEE_API_KEY).
   SMS goes from Imran's own SIM via Textbee — sender shows that number,
   not a masking name. Free plan: 50 SMS/day, 300/month; carrier charge
   for the SIM (Italy->BD international SMS) is extra.
   Rate limits: 60s cooldown + max 3 sends/hour per mobile,
   max 10 sends/hour per IP, code 5 min, max 5 wrong tries.
   Codes stored only as SHA-256 hash in Cache API (best-effort store). */
function otpNormMobile(v){let d=String(v||'').replace(/[^\d]/g,'');
  if(d.indexOf('880')===0)d='0'+d.slice(3);
  if(!/^01\d{9}$/.test(d))return null;
  return {local:d,intl:'+880'+d.slice(1)}}
async function sha256hex(t){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function otpCacheGet(k){try{const c=await caches.open('urc-otp');
  const r=await c.match(new Request('https://otp.internal/'+k));
  return r?await r.json().catch(()=>null):null}catch(e){return null}}
async function otpCachePut(k,v,ttl){try{const c=await caches.open('urc-otp');
  await c.put(new Request('https://otp.internal/'+k),
    new Response(JSON.stringify(v),{headers:{'cache-control':'max-age='+ttl}}))}catch(e){}}
async function otpCacheDel(k){try{const c=await caches.open('urc-otp');
  await c.delete(new Request('https://otp.internal/'+k))}catch(e){}}
function otpPepper(env){return cleanKey(env.OTP_SECRET)||cleanKey(env.TEXTBEE_API_KEY)}
async function otpSend(request,env){
  if(!cleanKey(env.TEXTBEE_API_KEY))
    return Response.json({ok:false,error:'not_configured',
      message:'SMS verification is not switched on yet.'},{status:501});
  const input=await request.json().catch(()=>({}));
  const mob=otpNormMobile(input.mobile);
  if(!mob)return Response.json({ok:false,error:'bad_mobile',
    message:'Write a valid Bangladesh mobile number — e.g. 01XXXXXXXXX.'},{status:400});
  const purpose=['checkout','profile'].includes(input.purpose)?input.purpose:'checkout';
  const now=Date.now();
  const ip=request.headers.get('cf-connecting-ip')||'unknown';
  const mKey='send-'+await sha256hex(mob.local);
  const iKey='ip-'+await sha256hex(ip);
  const mHist=(await otpCacheGet(mKey))||[];
  const iHist=(await otpCacheGet(iKey))||[];
  const mRecent=mHist.filter(t=>now-t<3600000);
  const iRecent=iHist.filter(t=>now-t<3600000);
  if(mRecent.length&&now-mRecent[mRecent.length-1]<60000)
    return Response.json({ok:false,error:'cooldown',
      message:'Wait 1 minute before asking for a new code.'},{status:429});
  if(mRecent.length>=3)
    return Response.json({ok:false,error:'rate_limited',
      message:'Too many codes for this number. Try again after 1 hour.'},{status:429});
  if(iRecent.length>=10)
    return Response.json({ok:false,error:'rate_limited',
      message:'Too many code requests. Try again after 1 hour.'},{status:429});
  const code=String(Math.floor(100000+Math.random()*900000));
  const hash=await sha256hex(code+'|'+mob.local+'|'+purpose+'|'+otpPepper(env));
  await otpCachePut('code-'+await sha256hex(mob.local+'|'+purpose),
    {hash,exp:now+300000,tries:0},300);
  const body={recipients:[mob.intl],
    message:'The Unity Run Club verification code: '+code+'. Valid 5 minutes. Do not share it.'};
  if(cleanKey(env.TEXTBEE_DEVICE_ID))body.deviceId=cleanKey(env.TEXTBEE_DEVICE_ID);
  let r=null;
  try{r=await fetch('https://api.textbee.dev/api/v1/gateway/send-sms',{
    method:'POST',headers:{'Content-Type':'application/json',
      'x-api-key':cleanKey(env.TEXTBEE_API_KEY)},
    body:JSON.stringify(body)})}catch(e){}
  if(!r||!r.ok){
    await otpCacheDel('code-'+await sha256hex(mob.local+'|'+purpose));
    return Response.json({ok:false,error:'sms_failed',
      message:'Code could not be sent just now. Check the number and try again.'},{status:502});
  }
  mRecent.push(now);iRecent.push(now);
  await otpCachePut(mKey,mRecent,3600);
  await otpCachePut(iKey,iRecent,3600);
  return Response.json({ok:true,sent:true,expires_in:300,
    message:'Code sent by SMS to '+mob.local+'.'});
}
async function otpVerify(request,env){
  if(!cleanKey(env.TEXTBEE_API_KEY))
    return Response.json({ok:false,error:'not_configured'},{status:501});
  const input=await request.json().catch(()=>({}));
  const mob=otpNormMobile(input.mobile);
  const code=String(input.code||'').replace(/[^\d]/g,'');
  const purpose=['checkout','profile'].includes(input.purpose)?input.purpose:'checkout';
  if(!mob||code.length!==6)
    return Response.json({ok:false,error:'bad_input',
      message:'Write the 6-digit code from the SMS.'},{status:400});
  const key='code-'+await sha256hex(mob.local+'|'+purpose);
  const rec=await otpCacheGet(key);
  if(!rec||Date.now()>rec.exp)
    return Response.json({ok:false,error:'expired',
      message:'Code expired — ask for a new code.'},{status:400});
  if(rec.tries>=5){await otpCacheDel(key);
    return Response.json({ok:false,error:'too_many_tries',
      message:'Too many wrong codes — ask for a new code.'},{status:429});}
  const hash=await sha256hex(code+'|'+mob.local+'|'+purpose+'|'+otpPepper(env));
  if(!tokenEq(hash,rec.hash)){
    rec.tries++;await otpCachePut(key,rec,Math.max(1,Math.floor((rec.exp-Date.now())/1000)));
    return Response.json({ok:false,error:'wrong_code',
      message:'Wrong code — check the SMS and try again.'},{status:400});
  }
  await otpCacheDel(key);
  const token=await sha256hex(mob.local+'|'+purpose+'|verified|'+otpPepper(env));
  return Response.json({ok:true,verified:true,mobile:mob.local,token});
}

/* azfix67: Stripe Checkout card payment — 550 BDT per jersey
   (bKash/Nagad Send Money stays 450 BDT; card price covers the
   international-card + currency-conversion fees, Imran 28 Dec 2026).
   Server-side only. Secrets (Cloudflare, never in code/chat):
   STRIPE_SECRET_KEY (sk_test_... = test mode, sk_live_... = live;
   test mode until live keys are set), STRIPE_WEBHOOK_SECRET
   (whsec_... from the Stripe webhook endpoint pointing at
   /api/stripe/webhook). Optional STRIPE_PRICE_BDT overrides 550.
   Flow: browser saves the order first (pending-payment,
   payment_method 'stripe', total 550 x qty), then
   POST /api/stripe/checkout {order_reference} — the amount is
   recomputed here from the DB row, never trusted from the client.
   The order is marked Paid ONLY by the signed webhook
   (checkout.session.completed, payment_status paid, amount and
   currency verified), never by the browser success redirect. */
function stripeKey(env){return cleanKey(env.STRIPE_SECRET_KEY)}
function stripePk(env){return cleanKey(env.STRIPE_PUBLISHABLE_KEY)}
function stripePkMode(env){const k=stripePk(env);if(/^pk_test_/.test(k))return 'test';if(/^pk_live_/.test(k))return 'live';return k?'unknown':'off'}
function stripeMode(env){const k=stripeKey(env);
  if(/^(sk|rk)_test_/.test(k))return 'test';
  if(/^(sk|rk)_live_/.test(k))return 'live';
  return k?'unknown':'off'}
function stripePriceBdt(env){/* azfix72: card price LOCKED 550 BDT
     (bKash/Nagad locked 450). STRIPE_PRICE_BDT env ignored on
     purpose so a stale override cannot flip the card price. */
  return 550}
/* azfix73 EUR presentment for Italy/Europe: PayPal presentment
   currencies exclude BDT and Satispay is EUR + Italy customers
   only, so those methods can only appear on a EUR Stripe
   session. EUR amount derived transparently from the club's
   earlier equivalent (450 BDT = EUR 3.50 sandbox product):
   550 BDT proportionally = EUR 4.28, rounded EUR 4.30/jersey.
   Order row still records total_bdt 550 x qty; webhook accepts
   ONLY bdt 55000 x qty or eur 430 x qty, nothing else.
   Imran decision point: change 430 here + STRIPE_PRICE_EUR in
   index.html together if he wants a different euro price. */
function stripePriceEurCents(env){return 430}
async function stripeOrder(env,ref){
  const svc=svcHeaders(env.SUPABASE_SERVICE_ROLE_KEY,{'Content-Type':'application/json'});
  const r=await fetch(SB+'/rest/v1/jersey_orders?select=id,name,email,whatsapp,size,quantity,total_bdt,payment_reference,payment_method,status,trx_id&payment_reference=eq.'
    +encodeURIComponent(ref)+'&limit=1',{headers:svc}).catch(()=>null);
  if(!r||!r.ok)return null;
  const rows=await r.json().catch(()=>[]);
  return rows[0]||null;
}

/* azfix68: Stripe order is created SERVER-SIDE with the service role.
   azfix67 saved the order from the browser (anon insert into
   jersey_orders); if the anon INSERT policy/grant is missing or a
   check rejects the row, checkout showed "order could not be saved"
   and Stripe never started (and the legacy fallback saved a row
   without payment_reference, which /api/stripe/checkout then could
   not find). Service-role insert bypasses RLS; every field is
   re-validated and the amount recomputed here. */
async function stripeCreateOrder(env,input){
  const name=String(input.name||'').trim().slice(0,80);
  let mobileRaw=String(input.mobile||'').trim();
  let mobile=mobileRaw.replace(/[^\d]/g,'');
  if(mobile.indexOf('00')===0)mobile=mobile.slice(2);
  if(/^8801\d{9}$/.test(mobile))mobile='0'+mobile.slice(3);
  else if(mobileRaw.charAt(0)==='+'||mobile.length>11)mobile='+'+mobile;
  const email=String(input.email||'').trim().slice(0,120);
  const address=String(input.address||'').trim().slice(0,300);
  const delivery=input.delivery==='courier'?'courier':'collection';
  const sizes=String(input.size||'').split(',').map(x=>x.trim().toUpperCase())
    .filter(x=>['S','M','L','XL','XXL'].includes(x));
  const qty=sizes.length;
  if(name.length<2||!(/^01\d{9}$/.test(mobile)||/^\+\d{8,15}$/.test(mobile))||address.length<8||!qty||qty>10
     ||(email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)))
    return {error:'bad_order_fields',
      message:'Name, valid mobile, size and full address are mandatory.'};
  const ref=String(input.order_reference||'').trim().toUpperCase();
  if(!/^URC-[A-Z0-9]{4,20}$/.test(ref))
    return {error:'bad_order'};
  const existing=await stripeOrder(env,ref);
  if(existing)return {order:existing,reused:true};
  const unit=stripePriceBdt(env),total=unit*qty;
  const row={name:name,whatsapp:mobile,email:email||null,
    size:sizes.join(','),quantity:qty,
    address:(delivery==='courier'
      ?'[Courier — charge paid by customer; delivery date confirmed before dispatch] '
      :'[Pickup Laksam/Mohorgonj — no charge; collection date/place/time confirmed after payment] ')+address,
    unit_price_bdt:unit,total_bdt:total,payable_amount_bdt:total,
    payment_reference:ref,payment_method:'stripe',trx_id:null,
    sender_number:null,consent:true,status:'pending-payment',
    source:'website-shop'};
  const svc=svcHeaders(env.SUPABASE_SERVICE_ROLE_KEY,{'Content-Type':'application/json'});
  const r=await fetch(SB+'/rest/v1/jersey_orders',{method:'POST',
    headers:Object.assign({},svc,{Prefer:'return=representation'}),
    body:JSON.stringify(row)}).catch(()=>null);
  if(!r||!r.ok){
    const d=r?await r.json().catch(()=>({})):{};
    /* Duplicate payment_reference (double submit): reuse that order. */
    if(r&&r.status===409){const again=await stripeOrder(env,ref);
      if(again)return {order:again,reused:true};}
    return {error:'order_save_failed',
      message:'Your order could not be saved just now — please try again, or contact the club on WhatsApp 01XXXXXXXXX. No payment was taken.',
      detail:String(d.code||d.message||'').slice(0,120)};
  }
  const rows=await r.json().catch(()=>[]);
  return {order:rows[0]||Object.assign({id:null},row)};
}

async function stripeCheckout(request,env){
  if(!stripeKey(env)||!env.SUPABASE_SERVICE_ROLE_KEY)
    return Response.json({ok:false,error:'not_configured',
      message:'Card payment is not switched on yet — contact the club on WhatsApp 01XXXXXXXXX.'},{status:501});
  const input=await request.json().catch(()=>({}));
  const ref=String(input.order_reference||'').trim().slice(0,40);
  if(!/^URC-[A-Z0-9]{4,20}$/.test(ref))
    return Response.json({ok:false,error:'bad_order'},{status:400});
  /* Reuse a still-valid session for this order (double-click /
     retry must not create a second payable session). */
  const currency=String(input.currency||'bdt').toLowerCase()==='eur'?'eur':'bdt';
  const cacheKey='stripe-session-'+currency+'-'+await sha256hex(ref);
  const cached=await otpCacheGet(cacheKey);
  if(cached&&cached.url&&cached.exp>Date.now())
    return Response.json({ok:true,url:cached.url,mode:stripeMode(env),reused:true});
  const ip=request.headers.get('cf-connecting-ip')||'unknown';
  const iKey='stripe-ip-'+await sha256hex(ip);
  const iHist=((await otpCacheGet(iKey))||[]).filter(t=>Date.now()-t<3600000);
  if(iHist.length>=10)
    return Response.json({ok:false,error:'rate_limited',
      message:'Too many card payment attempts — try again after 1 hour.'},{status:429});
  let order=await stripeOrder(env,ref);
  if(!order&&input.name){ /* azfix68: create the order server-side */
    const made=await stripeCreateOrder(env,input);
    if(made.error)return Response.json({ok:false,error:made.error,
      message:made.message||'Order could not be saved.',detail:made.detail||''},
      {status:made.error==='bad_order_fields'?400:502});
    order=made.order;
  }
  if(!order)return Response.json({ok:false,error:'order_not_found'},{status:404});
  if(order.status==='paid')
    return Response.json({ok:false,error:'already_paid',
      message:'This order is already paid.'},{status:409});
  if(order.payment_method!=='stripe'||order.status!=='pending-payment')
    return Response.json({ok:false,error:'order_not_card_pending'},{status:409});
  const qty=Math.max(1,Math.min(20,Number(order.quantity)||1));
  const unit=stripePriceBdt(env);
  const unitAmount=currency==='eur'?stripePriceEurCents(env):unit*100;
  if(Number(order.total_bdt)!==unit*qty)
    return Response.json({ok:false,error:'amount_mismatch',
      message:'Order total does not match the card price — contact the club.'},{status:409});
  const origin=new URL(request.url).origin;
  const form=new URLSearchParams();
  form.set('mode','payment');
  /* azfix72: NO payment_method_types = Stripe dynamic payment
     methods. Dashboard-enabled methods show when eligible for the
     customer/currency: card + Apple Pay/Google Pay wallets (no
     extra code), PayPal, Satispay, Link etc. Forcing paypal/
     satispay here would break session creation for this BDT
     checkout: PayPal presentment currencies exclude BDT and
     Satispay is EUR + Italy customers only, so Stripe filters
     them out for 550 BDT and shows card/wallets. azfix73 adds a
     separate EUR presentment option (Italy/Europe button) where
     PayPal/Satispay/Google Pay can appear if turned on in the
     Dashboard. Webhook already accepts
     checkout.session.async_payment_succeeded + paid only. */
  form.set('phone_number_collection[enabled]','true');
  form.set('locale','auto');
  form.set('success_url',origin+'/shop?stripe=success&order='+encodeURIComponent(ref));
  form.set('cancel_url',origin+'/shop?stripe=cancel&order='+encodeURIComponent(ref));
  form.set('client_reference_id',ref);
  form.set('metadata[order_reference]',ref);
  form.set('metadata[presentment_currency]',currency);
  form.set('payment_intent_data[metadata][order_reference]',ref);
  form.set('line_items[0][quantity]',String(qty));
  form.set('line_items[0][price_data][currency]',currency);
  form.set('line_items[0][price_data][unit_amount]',String(unitAmount));
  form.set('line_items[0][price_data][product_data][name]',
    'URC Official Jersey'+(order.size?' — size '+String(order.size).slice(0,30):''));
  form.set('line_items[0][price_data][product_data][description]',
    'The Unity Run Club official jersey pre-order '+ref);
  if(order.email&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(order.email))
    form.set('customer_email',order.email);
  form.set('expires_at',String(Math.floor(Date.now()/1000)+1800));
  const r=await fetch('https://api.stripe.com/v1/checkout/sessions',{
    method:'POST',
    headers:{Authorization:'Bearer '+stripeKey(env),
      'Content-Type':'application/x-www-form-urlencoded',
      'Idempotency-Key':'urc-'+currency+'-'+ref},
    body:form.toString()}).catch(()=>null);
  const d=r?await r.json().catch(()=>({})):{}; 
  if(!r||!r.ok||!d.url)
    return Response.json({ok:false,error:'stripe_error',
      message:'Payment could not start just now — try again or contact the club on WhatsApp 01XXXXXXXXX.',
      detail:String((d.error&&d.error.message)||'').slice(0,160)},{status:502});
  iHist.push(Date.now());await otpCachePut(iKey,iHist,3600);
  await otpCachePut(cacheKey,{url:d.url,id:d.id,exp:Date.now()+25*60000},1500);
  return Response.json({ok:true,url:d.url,mode:stripeMode(env),
    amount_bdt:unit*qty,currency:currency,
    amount_minor:unitAmount*qty,order_reference:ref});
}

/* azfix78: embedded Payment Element. POST /api/stripe/payment-intent
   creates order server-side + PaymentIntent with automatic payment
   methods (card, PayPal, Google/Apple Pay wallets, Satispay when
   eligible for currency/country + enabled in Dashboard). Browser
   confirms on the SAME page; Paid only via signed webhook
   payment_intent.succeeded. Needs STRIPE_PUBLISHABLE_KEY env
   (pk_live_... from Dashboard, public) + STRIPE_SECRET_KEY. */
async function stripePaymentIntent(request,env){
  if(!stripeKey(env)||!env.SUPABASE_SERVICE_ROLE_KEY)
    return Response.json({ok:false,error:'not_configured',
      message:'Payment is not switched on yet — contact the club on WhatsApp 01XXXXXXXXX.'},{status:501});
  if(!stripePk(env)){
    /* azfix86: Imran order — payment stays on THIS page, never a
       redirect to hosted Stripe Checkout. STRIPE_PUBLISHABLE_KEY
       (Cloudflare env, public pk_... value) is required for the
       embedded Payment Element; without it, say so honestly. */
    return Response.json({ok:false,error:'publishable_key_missing',
      message:'Payment is being set up on this page — please try again shortly, or contact the club on WhatsApp 01XXXXXXXXX.'},{status:501});
  }
  const pkMode=/^pk_live_/.test(stripePk(env))?'live':(/^pk_test_/.test(stripePk(env))?'test':'');
  if(!pkMode||pkMode!==stripeMode(env))
    return Response.json({ok:false,error:'key_mode_mismatch',
      message:'Payment setup is incomplete — please try again shortly, or contact the club on WhatsApp 01XXXXXXXXX.'},{status:501});
  const input=await request.json().catch(()=>({}));
  const ref=String(input.order_reference||'').trim().slice(0,40);
  if(!/^URC-[A-Z0-9]{4,20}$/.test(ref))
    return Response.json({ok:false,error:'bad_order'},{status:400});
  const currency=String(input.currency||'bdt').toLowerCase()==='eur'?'eur':'bdt';
  const ip=request.headers.get('cf-connecting-ip')||'unknown';
  const iKey='stripe-pi-ip-'+await sha256hex(ip);
  const iHist=((await otpCacheGet(iKey))||[]).filter(t=>Date.now()-t<3600000);
  if(iHist.length>=20)
    return Response.json({ok:false,error:'rate_limited',
      message:'Too many payment attempts — try again after 1 hour.'},{status:429});
  let order=await stripeOrder(env,ref);
  if(!order&&input.name){
    const made=await stripeCreateOrder(env,input);
    if(made.error)return Response.json({ok:false,error:made.error,
      message:made.message||'Order could not be saved.',detail:made.detail||''},
      {status:made.error==='bad_order_fields'?400:502});
    order=made.order;
  }
  if(!order)return Response.json({ok:false,error:'order_not_found'},{status:404});
  if(order.status==='paid')
    return Response.json({ok:false,error:'already_paid',message:'This order is already paid.'},{status:409});
  if(order.payment_method!=='stripe'||order.status!=='pending-payment')
    return Response.json({ok:false,error:'order_not_card_pending'},{status:409});
  const qty=Math.max(1,Math.min(20,Number(order.quantity)||1));
  const unit=stripePriceBdt(env);
  const amount=currency==='eur'?stripePriceEurCents(env)*qty:unit*100*qty;
  if(Number(order.total_bdt)!==unit*qty)
    return Response.json({ok:false,error:'amount_mismatch',
      message:'Order total does not match the jersey price — contact the club.'},{status:409});
  const form=new URLSearchParams();
  form.set('amount',String(amount));
  form.set('currency',currency);
  /* azfix86: explicit methods only — Imran order: card, PayPal,
     Google Pay, Apple Pay, Satispay. Google/Apple Pay are wallets
     on card + Express Checkout, not separate types. Automatic
     methods also surfaced Klarna/Link/Revolut/Amazon/SEPA etc.
     BDT: card only (PayPal excludes BDT, Satispay is EUR/Italy). */
  const methodTypes=currency==='eur'?['card','paypal','satispay']:['card'];
  methodTypes.forEach((t,i)=>form.set('payment_method_types['+i+']',t));
  form.set('description','URC Official Jersey'+(order.size?' — size '+String(order.size).slice(0,30):'')+' · '+ref);
  form.set('metadata[order_reference]',ref);
  form.set('metadata[presentment_currency]',currency);
  if(order.email&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(order.email))
    form.set('receipt_email',order.email);
  const r=await fetch('https://api.stripe.com/v1/payment_intents',{
    method:'POST',
    headers:{Authorization:'Bearer '+stripeKey(env),
      'Content-Type':'application/x-www-form-urlencoded',
      'Idempotency-Key':'urc-pi-'+currency+'-'+ref},
    body:form.toString()}).catch(()=>null);
  const d=r?await r.json().catch(()=>({})):{};
  if(!r||!r.ok||!d.client_secret)
    return Response.json({ok:false,error:'stripe_error',
      message:'Payment could not start just now — try again or contact the club on WhatsApp 01XXXXXXXXX.',
      detail:String((d.error&&d.error.message)||'').slice(0,160)},{status:502});
  iHist.push(Date.now());await otpCachePut(iKey,iHist,3600);
  return Response.json({ok:true,client_secret:d.client_secret,
    publishable_key:stripePk(env),mode:stripeMode(env),
    amount_minor:amount,currency:currency,order_reference:ref});
}
async function stripeSignatureOk(payload,header,secret){
  if(!header||!secret)return false;
  let t='',sigs=[];
  String(header).split(',').forEach(part=>{
    const i=part.indexOf('=');if(i<0)return;
    const k=part.slice(0,i).trim(),v=part.slice(i+1).trim();
    if(k==='t')t=v;else if(k==='v1')sigs.push(v);
  });
  if(!t||!sigs.length)return false;
  if(Math.abs(Date.now()/1000-Number(t))>300)return false;
  const key=await crypto.subtle.importKey('raw',
    new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const mac=await crypto.subtle.sign('HMAC',key,
    new TextEncoder().encode(t+'.'+payload));
  const hex=[...new Uint8Array(mac)].map(x=>x.toString(16).padStart(2,'0')).join('');
  return sigs.some(sig=>tokenEq(sig,hex));
}
async function stripeWebhook(request,env){
  if(!cleanKey(env.STRIPE_WEBHOOK_SECRET)||!env.SUPABASE_SERVICE_ROLE_KEY)
    return Response.json({error:'not_configured'},{status:501});
  const payload=await request.text();
  const ok=await stripeSignatureOk(payload,
    request.headers.get('stripe-signature'),cleanKey(env.STRIPE_WEBHOOK_SECRET));
  if(!ok)return Response.json({error:'bad_signature'},{status:400});
  let event={};try{event=JSON.parse(payload)}catch(e){}
  const type=String(event.type||'');
  if(type!=='checkout.session.completed'&&type!=='checkout.session.async_payment_succeeded'
      &&type!=='payment_intent.succeeded')
    return Response.json({received:true,ignored:type});
  const session=(event.data&&event.data.object)||{};
  const isPI=type==='payment_intent.succeeded';
  if(isPI){ if(session.status!=='succeeded')
    return Response.json({received:true,ignored:'not_succeeded'}); }
  else if(session.payment_status!=='paid')
    return Response.json({received:true,ignored:'not_paid'});
  const ref=String((session.metadata&&session.metadata.order_reference)
    ||session.client_reference_id||'').trim();
  if(!ref)return Response.json({received:true,ignored:'no_order_reference'});
  const order=await stripeOrder(env,ref);
  if(!order)return Response.json({received:true,ignored:'order_not_found'});
  if(order.status==='paid')
    return Response.json({received:true,duplicate:true,order_reference:ref});
  const qty=Math.max(1,Math.min(20,Number(order.quantity)||1));
  const expectedBdt=stripePriceBdt(env)*qty*100;
  const cur=String(session.currency||'').toLowerCase();
  const expected=cur==='eur'?stripePriceEurCents(env)*qty:expectedBdt;
  if((cur!=='bdt'&&cur!=='eur')
      ||Number(isPI?(session.amount_received||session.amount):session.amount_total)!==expected
      ||Number(order.total_bdt)*100!==expectedBdt){
    /* Never mark Paid on a mismatched amount. 200 so Stripe stops
       retrying; the order stays payment-not-confirmed for the
       admin follow-up call list. */
    return Response.json({received:true,mismatch:true,order_reference:ref});
  }
  const pi=isPI?String(session.id||''):(typeof session.payment_intent==='string'?session.payment_intent:'');
  const now=new Date().toISOString();
  const svc=svcHeaders(env.SUPABASE_SERVICE_ROLE_KEY,{'Content-Type':'application/json'});
  const upd=await fetch(SB+'/rest/v1/jersey_orders?id=eq.'+encodeURIComponent(order.id)
    +'&status=eq.pending-payment',{method:'PATCH',
    headers:Object.assign({},svc,{Prefer:'return=representation'}),
    body:JSON.stringify({status:'paid',payment_method:'stripe',
      trx_id:pi||session.id||null,paid_at:now,updated_at:now})}).catch(()=>null);
  if(!upd||!upd.ok)
    return Response.json({error:'order_update_failed'},{status:502});
  const updated=await upd.json().catch(()=>[]);
  if(!updated.length)
    return Response.json({received:true,duplicate:true,order_reference:ref});
  let emailed=false;
  if(env.RESEND_API_KEY&&order.email&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(order.email)){
    const mail=emailLayout({name:order.name||'',heading:'Payment received ✓',
      preheader:'Your The Unity Run Club card payment was received and your order is marked paid.',
      lines:['Your card payment was received through Stripe and your The Unity Run Club order is marked paid. Thank you for supporting the club.',
        'The club will contact you about delivery. Keep this email as your payment receipt.'],
      details:[['Order number',ref],['Amount','৳'+Number(order.total_bdt)],
        ['Method',cur==='eur'?'Stripe EUR (PayPal/Satispay/wallet/card)':'Card / Wallet (Stripe)'],['Status','Paid ✓'],['WhatsApp','01XXXXXXXXX']],
      ctaLabel:'Visit the club shop',ctaUrl:SITE+'/shop'});
    const r=await fetch('https://api.resend.com/emails',{method:'POST',
      headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},
      body:JSON.stringify({from:env.CONFIRM_FROM||'The Unity Run Club <noreply@theunityrunclub.com>',
        reply_to:'admin@theunityrunclub.com',to:[order.email],
        subject:'Payment received ✓ — The Unity Run Club',
        html:mail.html,text:mail.text})}).catch(()=>null);
    emailed=!!(r&&r.ok);
  }
  await pushToSheet(env,'Payments',[now,ref,order.name||'',order.whatsapp||'',
    cur==='eur'?'stripe-eur':'stripe-card','',Number(order.total_bdt),pi||session.id||'','paid','stripe-webhook',ref]);
  return Response.json({received:true,paid:true,order_reference:ref,emailed});
}

/* azfix74: location-based checkout. Cloudflare gives country from
   request.cf.country (fallback cf-ipcountry header). Italy/Europe
   -> EUR Stripe (PayPal/Satispay can appear), Bangladesh/other -> BDT card 550.
   Manual switch stays on the page; cookie remembers manual choice. */
const EUROPE_COUNTRIES=new Set(['IT','AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','CH','GB','AL','AD','BA','BY','MD','MC','ME','MK','RS','SM','UA','VA','XK','GI','FO','IM','JE','GG']);
function geoInfo(request){
  const cf=request.cf||{};
  let country=String(cf.country||request.headers.get('cf-ipcountry')||'').toUpperCase();
  if(!/^[A-Z]{2}$/.test(country)||country==='XX'||country==='T1')country='';
  const region=country==='BD'?'bangladesh':(EUROPE_COUNTRIES.has(country)?'europe':'other');
  return {country:country||null,region,
    currency:region==='europe'?'EUR':'BDT',
    default_method:region==='europe'?'stripe_eur':'stripe',
    price_bdt:550,price_eur_cents:430};
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if(url.pathname==='/api/geo')
      return Response.json({ok:true,...geoInfo(request)},
        {headers:{'cache-control':'no-store'}});
    if(url.pathname==='/api/stripe/status')
      return Response.json({ok:true,configured:!!stripeKey(env),
        mode:stripeMode(env),publishable_key:stripePk(env)||null,embedded_ready:!!(stripeKey(env)&&stripePk(env)&&stripeMode(env)===stripePkMode(env)),key_mode_mismatch:!!(stripeKey(env)&&stripePk(env)&&stripeMode(env)!==stripePkMode(env)),webhook_configured:!!cleanKey(env.STRIPE_WEBHOOK_SECRET),
        price_bdt:stripePriceBdt(env),currency:'BDT',price_eur_cents:stripePriceEurCents(env),eur_currency:'EUR'});
    if(url.pathname==='/api/stripe/checkout'&&request.method==='POST')return stripeCheckout(request,env);
    if(url.pathname==='/api/stripe/payment-intent'&&request.method==='POST')return stripePaymentIntent(request,env);
    if(url.pathname==='/api/stripe/webhook'&&request.method==='POST')return stripeWebhook(request,env);
    if(url.pathname==='/api/otp/status')
      return Response.json({ok:true,configured:!!cleanKey(env.TEXTBEE_API_KEY)});
    if(url.pathname==='/api/otp/send'&&request.method==='POST')return otpSend(request,env);
    if(url.pathname==='/api/otp/verify'&&request.method==='POST')return otpVerify(request,env);
    if(url.pathname==='/api/sports-bangla-events')return sportsBanglaEvents();
    if(url.pathname==='/api/ai-chat'&&request.method==='POST')return aiChat(request,env);
    if(url.pathname==='/api/sheet-sync'&&request.method==='POST')return sheetSync(request,env);
    if (url.pathname === '/api/send-push') {
      if (request.method !== 'POST') return Response.json({error:'method'}, {status:405});
      return sendPushAdminOnly(request, env);
    }
    if (url.pathname === '/api/mail-status') {
      const rk=cleanKey(env.RESEND_API_KEY),sk=cleanKey(env.SUPABASE_SERVICE_ROLE_KEY);
      return Response.json({ok:true,resend_configured:!!rk,resend_key_format_ok:/^re_[A-Za-z0-9_-]{16,}$/.test(rk),service_role_configured:!!sk,service_role_format_ok:(sk.split('.').length===3||sk.startsWith('sb_secret_')),payment_sms_configured:!!String(env.PAYMENT_SMS_SECRET||'').trim(),service_key_kind:keyKind(sk),from:'noreply@theunityrunclub.com'});
    }
    if (url.pathname === '/api/confirm-email') {
      if (request.method !== 'POST') return Response.json({error:'method'}, {status:405});
      return confirmEmail(request, env);
    }
    if (url.pathname === '/api/fb-import') {
      if (request.method !== 'POST') return Response.json({error:'method'}, {status:405});
      return fbImport(request, env);
    }
    if (url.pathname === '/api/welcome-member') {
      if (request.method !== 'POST') return Response.json({error:'method'}, {status:405});
      return welcomeMember(request, env);
    }
    if (url.pathname === '/api/payment-sms') {
      if (request.method !== 'POST') return Response.json({error:'method'}, {status:405});
      return paymentSms(request, env);
    }
    /* Admin panel: /admin only, never linked from the public site. */
    if (request.method==='GET'&&(url.pathname==='/admin'||url.pathname==='/admin.html'||url.pathname==='/admin/')) {
      try{
        let res=await env.ASSETS.fetch(new Request(url.origin+'/admin.html',{method:'GET',headers:{accept:'text/html'}}));
        if(res.status>=300&&res.status<400){
          const loc=res.headers.get('location');
          if(loc)res=await env.ASSETS.fetch(new Request(new URL(loc,url.origin).toString(),{method:'GET',headers:{accept:'text/html'}}));
        }
        const body=await res.text();
        if(body&&body.length>1000)
          return new Response(body,{status:200,headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-robots-tag':'noindex, nofollow'}});
      }catch(e){}
      return env.ASSETS.fetch(request);
    }
    if (url.pathname.indexOf('/api/')===0 && url.pathname!=='/api/strava-exchange') return Response.json({error:'not_found'},{status:404});
    if (url.pathname === '/api/strava-exchange') {
      if (request.method !== 'POST') return Response.json({error:'method'}, {status:405});
      const {code} = await request.json().catch(() => ({}));
      if (!code) return Response.json({error:'no_code'}, {status:400});
      if (!env.STRAVA_CLIENT_SECRET) return Response.json({error:'pending'}, {status:501});
      const r = await fetch('https://www.strava.com/oauth/token', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({client_id:YOUR_STRAVA_CLIENT_ID, client_secret:env.STRAVA_CLIENT_SECRET, code, grant_type:'authorization_code'})});
      const d = await r.json().catch(() => ({}));
      if (!r.ok) return Response.json({error:'strava'}, {status:502});
      const a = await fetch('https://www.strava.com/api/v3/athlete/activities?per_page=30', {headers:{Authorization:'Bearer '+d.access_token}}).then(x => x.json()).catch(() => []);
      return Response.json({athlete:d.athlete, activities:Array.isArray(a)?a:[]});
    }
    /* SEO / GEO files, generated so they can never go stale.
       Static copies also ship in the deploy zip as a fallback. */
    if(request.method==='GET'&&url.pathname==='/robots.txt'){
      /* azfix88: test/preview hosts must never be indexed */
      if(/\.pages\.dev$/i.test(url.hostname))
        return new Response('User-agent: *\nDisallow: /\n',{headers:{'content-type':'text/plain; charset=utf-8','cache-control':'no-store','x-robots-tag':'noindex, nofollow'}});
      return new Response(ROBOTS,{headers:{'content-type':'text/plain; charset=utf-8','cache-control':'public, max-age=3600'}});}
    if(request.method==='GET'&&url.pathname==='/llms.txt')
      return new Response(LLMS,{headers:{'content-type':'text/plain; charset=utf-8','cache-control':'public, max-age=3600'}});
    if(request.method==='GET'&&url.pathname==='/sitemap.xml')
      return new Response(await sitemapXml(),{headers:{'content-type':'application/xml; charset=utf-8','cache-control':'public, max-age=3600'}});
    if(request.method==='GET'&&url.pathname==='/manifest.json')
      return new Response(JSON.stringify(MANIFEST),{headers:{'content-type':'application/manifest+json; charset=utf-8','cache-control':'public, max-age=3600'}});
    if(request.method==='GET'&&url.pathname==='/manifest-track.json')
      return new Response(JSON.stringify(MANIFEST_TRACK),{headers:{'content-type':'application/manifest+json; charset=utf-8','cache-control':'no-cache'}});
    /* Unity Run Tracker: SEPARATE lightweight app (azfix36).
       /track serves track.html ONLY (login + GPS tracking) —
       never index.html, so installing the tracker does not
       download the whole website. Own manifest (scope /track)
       and own service worker (/track-sw.js, scope /track)
       caching only tracker assets. */
    if(request.method==='GET'&&(url.pathname==='/track'||url.pathname==='/track/'||url.pathname==='/track.html')){
      try{
        let res=await env.ASSETS.fetch(new Request(url.origin+'/track.html',{method:'GET',headers:{accept:'text/html'}}));
        if(res.status>=300&&res.status<400){
          const loc=res.headers.get('location');
          if(loc)res=await env.ASSETS.fetch(new Request(new URL(loc,url.origin).toString(),{method:'GET',headers:{accept:'text/html'}}));
        }
        const body=await res.text();
        if(body&&body.length>1000&&body.indexOf('Unity Run Tracker')>-1)
          return new Response(body,{status:200,headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-cache','x-robots-tag':'noindex'}});
      }catch(e){}
      return env.ASSETS.fetch(request);
    }
    if(request.method==='GET'&&url.pathname==='/track-sw.js')
      return new Response(TRACK_SW,{headers:{'content-type':'application/javascript; charset=utf-8','cache-control':'no-cache','service-worker-allowed':'/track'}});
    if(request.method==='GET'&&url.pathname==='/sw.js')
      return new Response(SW,{headers:{'content-type':'application/javascript; charset=utf-8','cache-control':'no-cache','service-worker-allowed':'/'}});
    const cleanPath=url.pathname.replace(/\/+$/,'')||'/';
    const isEvent=url.pathname.startsWith('/event/');
    const isNews=url.pathname.startsWith('/news/')&&cleanPath!=='/news';
    const isPage=Object.prototype.hasOwnProperty.call(PAGES,cleanPath)||cleanPath==='/index.html';
    if((isPage||isEvent||isNews)&&request.method==='GET'){
      try{
        let meta={...DEF,...(PAGES[cleanPath]||{}),url:url.origin+(cleanPath==='/index.html'?'/':cleanPath)};
        let extraLd='';
        let ssrArticle='',ssrHomeNews='',ogType='',articleMeta='',status=200;
        if(isNews){
          const slug=decodeURIComponent(url.pathname.slice(6)).replace(/\/$/,'');
          meta.title='Club News — The Unity Run Club';
          meta.desc='The Unity Run Club news from Cumilla, Bangladesh.';
          meta.url=SITE+'/news/'+encodeURIComponent(slug);
          const posts=await sb('blog_posts?select='+BLOG_COLS+'&status=eq.approved&order=created_at.desc&limit=200');
          const post=(posts||[]).find(x=>x&&x.status==='approved'&&notFuturePost(x)&&postMatchesSlug(x,slug));
          const fb=FALLBACK_NEWS.find(n=>n.slug===slug);
          if(post){
            meta.url=SITE+'/news/'+encodeURIComponent(postSlug(post));
            meta.title=post.title+' — The Unity Run Club';
            meta.desc=cleanArticleParas(post.body,post).join(' ').slice(0,220)||meta.desc;
            if(post.cover_image_url&&!isNorthernPost(post))meta.img=post.cover_image_url;
            ogType='article';
            articleMeta='<meta property="article:published_time" content="'+esc(post.created_at||'')+'">'
              +'<meta property="article:author" content="'+esc(post.author_name==='Unity Run Club'?'The Unity Run Club':(post.author_name||'The Unity Run Club'))+'">'
              +'<meta property="article:section" content="Club news">';
            extraLd=ldScript(newsLd(post.title,meta.desc,meta.url,meta.img,post.created_at,post.author_name));
            /* Server-rendered article: crawlers see headline, byline
               and body in the first HTML, no JS needed. Body is
               text-only paragraphs (tags stripped, escaped). */
            const paras=cleanArticleParas(post.body,post);
            const dateTxt=post.created_at?new Date(post.created_at).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Dhaka'}):'';
            ssrArticle='<span class="cat">Club news</span><h1>'+esc(post.title)+'</h1>'
              +'<div class="article-meta"><span>By '+esc(post.author_name==='Unity Run Club'?'The Unity Run Club':(post.author_name||'The Unity Run Club'))+'</span>'
              +(dateTxt?'<span>'+esc(dateTxt)+'</span>':'')
              +'<span>'+readMins(post.body)+' min read</span></div>'
              +((post.cover_image_url&&!isNorthernPost(post))?'<img src="'+esc(post.cover_image_url)+'" alt="" style="width:100%;border-radius:20px;margin-bottom:24px">':'')
              +'<div class="article-body">'+paras.map(t=>'<p>'+esc(t)+'</p>').join('')
              +(isNorthernPost(post)?'<p class="article-source"><small>Source: Northern Marathon 2026</small></p><p><em>By The Unity Run Club</em></p>':'')+'</div>'
              +disclaimerHtml('Club news',post.title,post.body)
              +shareRowHtml(post.title,meta.url)
              +relatedSsrHtml(posts,post.id)
              +'<div class="center"><a class="btn ghost" href="/news">\u2190 All news</a></div>';
          }else if(fb){
            meta.title=fb.title+' — The Unity Run Club';
            meta.desc=fb.desc;meta.img=SITE+fb.img;ogType='article';
            articleMeta='<meta property="article:section" content="'+esc(fb.cat)+'">';
            extraLd=ldScript(newsLd(fb.title,fb.desc,meta.url,meta.img,null,'The Unity Run Club'));
            const fbRel=FALLBACK_NEWS.filter(n=>n.slug!==fb.slug).slice(0,3);
            ssrArticle='<span class="cat">'+esc(fb.cat)+'</span><h1>'+esc(fb.title)+'</h1>'
              +'<div class="article-meta"><span>By The Unity Run Club</span></div>'
              +'<img src="'+esc(fb.img)+'" alt="" style="width:100%;border-radius:20px;margin-bottom:24px">'
              +'<div class="article-body"><p>'+esc(fb.desc)+'</p></div>'
              +disclaimerHtml(fb.cat,fb.title,fb.desc)
              +shareRowHtml(fb.title,meta.url)
              +(fbRel.length?'<div class="related-wrap"><h2>Related articles</h2><div class="news">'
                +fbRel.map(n=>'<a class="post reveal in" href="/news/'+n.slug+'"><img loading="lazy" decoding="async" src="'+esc(n.img)+'" alt="">'
                  +'<span class="bd"><span class="cat">'+esc(n.cat)+'</span><h3>'+esc(n.title)+'</h3><p>'+esc(n.desc)+'</p>'
                  +'<span class="more">Read full article \u2192</span></span></a>').join('')
                +'</div></div>':'')
              +'<div class="center"><a class="btn ghost" href="/news">\u2190 All news</a></div>';
          }else if(posts){
            /* Real 404 for unknown headline (no soft-404 indexing). */
            status=404;meta.title='News not found — The Unity Run Club';
            meta.desc='This The Unity Run Club news article was not found.';
          }
        }else if(isEvent){
          const slug=decodeURIComponent(url.pathname.slice(7)).replace(/\/$/,'');
          const rows=await sb('events?select=title,description,cover_image_url,starts_at,location,is_published&slug=eq.'+encodeURIComponent(slug)+'&is_published=eq.true&limit=1');
          const ev=rows&&rows[0];
          if(ev){
            const when=ev.starts_at?new Date(ev.starts_at).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Dhaka'}):'';
            meta.title=ev.title+' — The Unity Run Club';
            meta.desc=[when,ev.location,ev.description].filter(Boolean).join(' · ').slice(0,220)||DEF.desc;
            meta.url=url.origin+'/event/'+encodeURIComponent(slug);
            if(ev.cover_image_url)meta.img=ev.cover_image_url;
            /* Event + breadcrumb structured data, real fields only. */
            const ld={'@context':'https://schema.org','@graph':[
              {'@type':'SportsEvent',name:ev.title,description:ev.description||meta.desc,url:meta.url,
               startDate:ev.starts_at||undefined,eventStatus:'https://schema.org/EventScheduled',
               location:ev.location?{'@type':'Place',name:ev.location,address:{'@type':'PostalAddress',addressLocality:'Cumilla',addressCountry:'BD'}}:undefined,
               image:ev.cover_image_url||undefined,
               organizer:{'@type':'SportsOrganization',name:'The Unity Run Club',url:SITE+'/'}},
              {'@type':'BreadcrumbList',itemListElement:[
                {'@type':'ListItem',position:1,name:'The Unity Run Club',item:SITE+'/'},
                {'@type':'ListItem',position:2,name:'Events',item:SITE+'/events'},
                {'@type':'ListItem',position:3,name:ev.title,item:meta.url}]}
            ]};
            extraLd='<script type="application/ld+json">'+JSON.stringify(ld).replace(/</g,'\\u003c')+'</'+'script>';
          }
        }else if(cleanPath==='/'||cleanPath==='/index.html'){
          /* Home latest 3: real newest approved blog_posts in first
             HTML; client loadBlog() refreshes the same grid. */
          const homePosts=await sb('blog_posts?select='+BLOG_COLS+'&status=eq.approved&order=created_at.desc&limit=12');
          if(homePosts&&homePosts.length){
            ssrHomeNews=homePosts.filter(p=>p&&p.title&&p.status==='approved'&&notFuturePost(p)).slice(0,3).map(p=>{
              const slug=postSlug(p);
              const plain=cleanArticleParas(p.body,p).join(' ');
              const dateTxt=p.created_at?new Date(p.created_at).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Dhaka'}):'';
              return '<a class="post reveal in" href="/news/'+slug+'">'+postCardMedia(p)
                +'<span class="bd"><span class="cat">Club news</span><h3>'+esc(p.title)+'</h3><p>'+esc(plain.slice(0,140))+'</p>'
                +'<span class="byline" style="display:block;color:var(--mut);font-size:13px;font-weight:700;margin:8px 0">By '+esc(p.author_name==='Unity Run Club'?'The Unity Run Club':(p.author_name||'The Unity Run Club'))
                +(dateTxt?' \u00b7 '+esc(dateTxt):'')+' \u00b7 '+readMins(plain)+' min read</span>'
                +'<span class="more">Read full article \u2192</span></span></a>';
            }).join('');
          }
          const rows=await sb('site_settings?select=key,value&key=in.(og_title,og_description,og_image_url)');
          if(rows)for(const r of rows){
            if(r.key==='og_title'&&r.value)meta.title=r.value;
            if(r.key==='og_description'&&r.value)meta.desc=r.value;
            if(r.key==='og_image_url'&&r.value)meta.img=r.value;
          }
        }else if(cleanPath==='/news'){
          /* Server-rendered headline links: every article is a real
             /news/<slug> link in the first HTML for crawlers.
             Client JS replaces the grid with the same links. */
          const posts=await sb('blog_posts?select='+BLOG_COLS+'&status=eq.approved&order=created_at.desc&limit=24');
          const cards=[];
          for(const post of (posts||[])){
            if(!post||!post.title||!notFuturePost(post))continue;
            const slug=postSlug(post);
            cards.push('<a class="post reveal in" href="/news/'+slug+'"><span class="bd"><span class="cat">Club news</span><h3>'+esc(post.title)+'</h3><span class="more">Read full article \u2192</span></span></a>');
          }
          if(!cards.length)for(const n of FALLBACK_NEWS)
            cards.push('<a class="post reveal in" href="/news/'+n.slug+'"><span class="bd"><span class="cat">'+esc(n.cat)+'</span><h3>'+esc(n.title)+'</h3><p>'+esc(n.desc)+'</p><span class="more">Read full article \u2192</span></span></a>');
          ssrArticle='__NEWSGRID__'+cards.join('');
          const ld={'@context':'https://schema.org','@graph':[
            {'@type':'CollectionPage',name:'Club News & Member Stories — The Unity Run Club',url:SITE+'/news',
             hasPart:cards.length?undefined:undefined},
            {'@type':'BreadcrumbList',itemListElement:[
              {'@type':'ListItem',position:1,name:'The Unity Run Club',item:SITE+'/'},
              {'@type':'ListItem',position:2,name:'News',item:SITE+'/news'}]}]};
          extraLd=ldScript(ld);
        }else{
          const ld={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[
            {'@type':'ListItem',position:1,name:'The Unity Run Club',item:SITE+'/'},
            {'@type':'ListItem',position:2,name:meta.title.replace(' — The Unity Run Club',''),item:meta.url}]};
          extraLd='<script type="application/ld+json">'+JSON.stringify(ld).replace(/</g,'\\u003c')+'</'+'script>';
        }
        let html=await fetchIndexHtml(env,url.origin);
        if(!html||html.length<1000){
          /* Never return a blank page: serve the asset as-is. */
          return env.ASSETS.fetch(request);
        }
        const set=(re,val)=>{html=html.replace(re,'$1'+esc(val)+'$2')};
        set(/(<meta property="og:title" content=")[^"]*(")/,meta.title);
        set(/(<meta property="og:description" content=")[^"]*(")/,meta.desc);
        set(/(<meta property="og:image" content=")[^"]*(")/,meta.img);
        set(/(<meta property="og:url" content=")[^"]*(")/,meta.url);
        set(/(<meta name="twitter:title" content=")[^"]*(")/,meta.title);
        set(/(<meta name="twitter:description" content=")[^"]*(")/,meta.desc);
        set(/(<meta name="twitter:image" content=")[^"]*(")/,meta.img);
        set(/(<meta name="description" content=")[^"]*(")/,meta.desc);
        set(/(<link rel="canonical" href=")[^"]*(")/,meta.url);
        html=html.replace(/<title>[^<]*<\/title>/,'<title>'+esc(meta.title)+'</title>');
        if(ogType)html=html.replace(/(<meta property="og:type" content=")[^"]*(")/,'$1'+ogType+'$2');
        if(articleMeta)html=html.replace('</head>',articleMeta+'</head>');
        if(extraLd)html=html.replace('</head>',extraLd+'</head>');
        if(ssrArticle&&ssrArticle.indexOf('__NEWSGRID__')===0)
          html=html.replace('<div class="news" id="newsGrid"></div>','<div class="news" id="newsGrid">'+ssrArticle.slice(12)+'</div>');
        else if(ssrArticle)html=html.replace('<div id="articleBox"></div>','<div id="articleBox">'+ssrArticle+'</div>');
        if(ssrHomeNews)html=html.replace('<div class="news" id="homeNewsGrid"></div>','<div class="news" id="homeNewsGrid">'+ssrHomeNews+'</div>');
        if(status===404)html=html.replace('</head>','<meta name="robots" content="noindex"></head>');
        if(!html||html.length<1000)return env.ASSETS.fetch(request);
        var _h={'content-type':'text/html; charset=utf-8','cache-control':'no-cache'};if(/\.pages\.dev$/i.test(url.hostname))_h['x-robots-tag']='noindex, nofollow';return new Response(html,{status:status,headers:_h});
      }catch(e){
        return env.ASSETS.fetch(request);
      }
    }
    /* Beautiful 404 for unknown pages (not assets/api). */
    if(request.method==='GET'&&!/\.[a-z0-9]+$/i.test(url.pathname)){
      try{
        const nf=await env.ASSETS.fetch(new Request(url.origin+'/404.html',{method:'GET',headers:{accept:'text/html'}}));
        const body=await nf.text();
        if(body&&body.length>200)
          return new Response(body,{status:404,headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-cache','x-robots-tag':'noindex'}});
      }catch(e){}
    }
    return env.ASSETS.fetch(request);
  }
};
