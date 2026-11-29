// Elimind TV — Supabase-connected browser app
const SUPABASE_URL = "https://jjnfakxngdgplucjjqkg.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_h4rSMO-NhJ1V8iQLYq1LFg_1hG7ItLW";
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const CATEGORIES = ["All Videos","Music","Movies & Entertainment","Education","Sports","Technology","Comedy","Gaming","News","Lifestyle","Travel"];
const seed = [
 {id:"demo-v1",title:"A beautiful journey through the mountains",creator:"Wander World",category:"Travel",views:"24K",age:"2 days ago",duration:"08:42",color:"3b82f6",image:"https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800",url:"https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",featured:true},
 {id:"demo-v2",title:"The sounds that make every day better",creator:"Mellow Sounds",category:"Music",views:"18K",age:"5 hours ago",duration:"12:08",color:"8b5cf6",image:"https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=800",url:"https://www.w3schools.com/html/mov_bbb.mp4",featured:true},
 {id:"demo-v3",title:"Learn something new in just ten minutes",creator:"Bright Academy",category:"Education",views:"9.2K",age:"1 day ago",duration:"10:15",color:"0d9488",image:"https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800",url:"https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",featured:true},
 {id:"demo-v4",title:"Big match highlights and best moments",creator:"The Sports Desk",category:"Sports",views:"42K",age:"3 hours ago",duration:"06:31",color:"ea580c",image:"https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800",url:"https://www.w3schools.com/html/mov_bbb.mp4",featured:true},
 {id:"demo-v5",title:"Inside the world of modern technology",creator:"Tech Today",category:"Technology",views:"7.8K",age:"4 days ago",duration:"14:20",color:"2563eb",image:"https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800",url:"https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"},
 {id:"demo-v6",title:"A little comedy to brighten your day",creator:"Laugh Factory",category:"Comedy",views:"31K",age:"6 hours ago",duration:"04:56",color:"d97706",image:"https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=800",url:"https://www.w3schools.com/html/mov_bbb.mp4"},
 {id:"demo-v7",title:"Movie night: stories worth watching",creator:"Cinema Corner",category:"Movies & Entertainment",views:"15K",age:"1 week ago",duration:"09:12",color:"be123c",image:"https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800",url:"https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"},
 {id:"demo-v8",title:"Gaming setup tour and new adventures",creator:"Pixel Player",category:"Gaming",views:"11K",age:"2 days ago",duration:"11:03",color:"7c3aed",image:"https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800",url:"https://www.w3schools.com/html/mov_bbb.mp4"},
 {id:"demo-v9",title:"Today's stories from around the world",creator:"Daily Brief",category:"News",views:"21K",age:"1 hour ago",duration:"05:44",color:"475569",image:"https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800",url:"https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"},
 {id:"demo-v10",title:"Simple ideas for a happier lifestyle",creator:"Everyday Living",category:"Lifestyle",views:"6.4K",age:"3 days ago",duration:"07:37",color:"db2777",image:"https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=800",url:"https://www.w3schools.com/html/mov_bbb.mp4"},
 {id:"demo-v11",title:"Discover hidden places and new cultures",creator:"Open Roads",category:"Travel",views:"13K",age:"5 days ago",duration:"13:02",color:"0891b2",image:"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=800",url:"https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"},
 {id:"demo-v12",title:"Acoustic session: music from the heart",creator:"Mellow Sounds",category:"Music",views:"28K",age:"1 week ago",duration:"03:58",color:"9333ea",image:"https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=800",url:"https://www.w3schools.com/html/mov_bbb.mp4"}
];
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let videos = [...seed], user = null, activeCategory = "All Videos", currentSearch = "", historyIds = [], subscriptions = [], playlists = [];

function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
function openModal(html){$("#modalContent").innerHTML=html;$("#modalBackdrop").classList.add("open")}
function closeModal(){$("#modalBackdrop").classList.remove("open")}
function dateLabel(d){const ms=Date.now()-new Date(d).getTime();const days=Math.floor(ms/86400000);return days<1?"Today":days===1?"1 day ago":`${days} days ago`}
function normalizeVideo(v, profile){
 return {...v, creator:profile?.display_name || profile?.full_name || profile?.username || "Elimind creator",
  image:v.thumbnail_url || "https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=800",
  url:v.video_url, views:v.views || 0, age:dateLabel(v.created_at), duration:"Video", color:"3978f6", featured:false};
}
async function loadVideos(){
 const {data,error}=await db.from("videos").select("*").eq("visibility","public").order("created_at",{ascending:false}).limit(100);
 if(error){console.error(error);toast("Could not load community videos. Check Supabase setup.");return}
 if(data?.length){
  const ids=[...new Set(data.map(v=>v.user_id))];
  const {data:profiles}=await db.from("profiles").select("id,display_name,full_name,username").in("id",ids);
  const pmap=Object.fromEntries((profiles||[]).map(p=>[p.id,p]));
  videos=[...data.map(v=>normalizeVideo(v,pmap[v.user_id])),...seed];
 } else videos=[...seed];
 renderHome();
}
function navCats(){
 $("#categoryNav").innerHTML=CATEGORIES.map(c=>`<button class="nav-item ${activeCategory===c?"active":""}" data-category="${esc(c)}"><span>${({"All Videos":"▦","Music":"♫","Movies & Entertainment":"▣","Education":"▤","Sports":"⚽","Technology":"⌘","Comedy":"☻","Gaming":"◈","News":"◉","Lifestyle":"✧","Travel":"✈"})[c]}</span>${esc(c)}</button>`).join("");
}
function card(v){
 return `<article class="video-card" data-video="${esc(v.id)}"><div class="thumb"><img src="${esc(v.image)}" alt="" loading="lazy"><span class="duration">${esc(v.duration||"Video")}</span></div><div class="card-meta"><div class="avatar" style="background:linear-gradient(135deg,#${v.color||"397cf4"},#7250d4)">${esc((v.creator||"E").slice(0,1).toUpperCase())}</div><div class="card-info"><h3>${esc(v.title)}</h3><p>${esc(v.creator)}</p><small>${esc(v.views)} views · ${esc(v.age)}</small></div></div></article>`;
}
function renderHome(){
 const featured=videos.filter(v=>v.featured).slice(0,4);
 $("#featuredGrid").innerHTML=(featured.length?featured:videos.slice(0,4)).map(card).join("");
 $("#latestGrid").innerHTML=[...videos].slice(0,8).map(card).join("");
 $("#statVideos").textContent=videos.length;
 navCats();
}
function homeMarkup(){
 return `<section class="hero"><div class="hero-copy"><div class="eyebrow"><span class="live-dot"></span> YOUR WORLD. YOUR VIDEOS.</div><h1>Watch. Share.<br><span>Discover more.</span></h1><p>Find the videos you love, discover new creators and share your story with the world.</p><div class="hero-actions"><button class="btn-primary btn-large" data-view="explore">Explore videos <span>→</span></button><button class="btn-outline btn-large" data-action="signup">Join Elimind</button></div></div><div class="hero-art"><div class="art-orbit orbit-one"></div><div class="art-orbit orbit-two"></div><div class="play-glow"><span>▶</span></div><div class="art-tag tag-one">✦ Discover</div><div class="art-tag tag-two">▶ Create</div><div class="art-tag tag-three">♡ Connect</div></div><div class="hero-glow"></div></section><section class="quick-stats"><div><strong id="statVideos">${videos.length}</strong><span>Videos to explore</span></div><i></i><div><strong>11</strong><span>Categories</span></div><i></i><div><strong>∞</strong><span>Stories to discover</span></div></section><section class="section-block"><div class="section-heading"><div><div class="eyebrow muted">HANDPICKED FOR YOU</div><h2>Featured videos</h2></div><button class="text-link" data-view="explore">Explore all →</button></div><div class="video-grid featured-grid" id="featuredGrid"></div></section><section class="section-block"><div class="section-heading"><div><div class="eyebrow muted">FRESH FROM THE COMMUNITY</div><h2>Latest videos</h2></div><button class="text-link" data-view="explore">See all →</button></div><div class="video-grid" id="latestGrid"></div></section><section class="creator-banner"><div class="creator-icon">✦</div><div><h3>Your creativity belongs here.</h3><p>Start your channel and share what you love with the Elimind community.</p></div><button class="btn-primary" data-action="upload">Start creating →</button></section><footer><span>© 2026 Elimind TV</span><span>Made for creators and curious minds.</span><a href="#" data-view="home">Back to top ↑</a></footer>`;
}
function account(){
 const a=$("#accountArea");
 a.innerHTML=user?`<button class="btn-ghost" data-view="channel">♙ ${esc(user.display_name||user.email?.split("@")[0]||"Account")}</button><button class="btn-primary" data-action="logout">Log out</button>`:`<button class="btn-ghost" data-action="login">Log in</button><button class="btn-primary" data-action="signup">Sign up</button>`;
}
async function refreshUser(){
 const {data}=await db.auth.getUser();user=data?.user||null;account();
 if(user){
  const {data:p}=await db.from("profiles").select("*").eq("id",user.id).maybeSingle();
  if(p)user.display_name=p.display_name||p.full_name||p.username||user.email?.split("@")[0];
  const {data:s}=await db.from("subscriptions").select("creator_id").eq("subscriber_id",user.id);
  subscriptions=(s||[]).map(x=>x.creator_id);
  const {data:h}=await db.from("watch_history").select("video_id").eq("user_id",user.id).order("watched_at",{ascending:false}).limit(50);
  historyIds=(h||[]).map(x=>x.video_id);
  const {data:pl}=await db.from("playlists").select("*").eq("user_id",user.id).order("created_at");
  playlists=pl||[];
 }
 account();
}
function auth(mode){
 const signup=mode==="signup";
 openModal(`<h2>${signup?"Join Elimind TV":"Welcome back"}</h2><p class="sub">${signup?"Create an account and become part of the community.":"Log in to continue to your Elimind account."}</p><form id="authForm">${signup?`<label class="field"><span>Your name</span><input name="name" required maxlength="60" placeholder="Your name"></label>`:""}<label class="field"><span>Email address</span><input name="email" type="email" required placeholder="you@example.com"></label><label class="field"><span>Password</span><input name="password" type="password" minlength="6" required placeholder="At least 6 characters"></label><button class="btn-primary" id="authSubmit">${signup?"Create account":"Log in"}</button></form><button class="modal-link" id="switchAuth">${signup?"Already have an account? Log in":"New to Elimind? Create an account"}</button><p class="sub" style="font-size:10px;margin-top:12px">Your account is securely managed by Supabase.</p>`);
 $("#switchAuth").onclick=()=>auth(signup?"login":"signup");
 $("#authForm").onsubmit=async e=>{
  e.preventDefault();const f=new FormData(e.target),email=f.get("email"),password=f.get("password"),name=f.get("name");
  const btn=$("#authSubmit");btn.disabled=true;btn.textContent="Please wait...";
  let result;
  if(signup)result=await db.auth.signUp({email,password,options:{data:{display_name:name}}});
  else result=await db.auth.signInWithPassword({email,password});
  btn.disabled=false;btn.textContent=signup?"Create account":"Log in";
  if(result.error){toast(result.error.message);return}
  if(signup&&!result.data.session){closeModal();toast("Check your email to confirm your account, then log in.");return}
  await refreshUser();closeModal();toast(signup?"Welcome to Elimind!":"You are logged in.");
 };
}
async function upload(){
 if(!user){auth("login");toast("Log in before uploading a video.");return}
 openModal(`<h2>Upload a video</h2><p class="sub">Share a video with the Elimind community.</p><form id="uploadForm"><label class="field"><span>Video title</span><input name="title" required maxlength="160" placeholder="Give your video a title"></label><label class="field"><span>Description</span><textarea name="description" rows="3" placeholder="Tell viewers about your video"></textarea></label><label class="field"><span>Category</span><select name="category">${CATEGORIES.slice(1).map(c=>`<option>${c}</option>`).join("")}</select></label><label class="field"><span>Video file (MP4, WebM, MOV — up to 500 MB)</span><input name="file" type="file" accept="video/mp4,video/webm,video/quicktime,video/ogg" required></label><label class="field"><span>Thumbnail image URL (optional)</span><input name="image" type="url" placeholder="https://..."></label><button class="btn-primary" id="publishVideo">Publish video</button></form>`);
 $("#uploadForm").onsubmit=async e=>{
  e.preventDefault();const f=new FormData(e.target),file=f.get("file");
  if(!file||!file.size){toast("Choose a video file first.");return}
  const btn=$("#publishVideo");btn.disabled=true;btn.textContent="Uploading...";
  const path=`${user.id}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`;
  const {error:uploadError}=await db.storage.from("elimind-videos").upload(path,file,{cacheControl:"3600",upsert:false,contentType:file.type});
  if(uploadError){btn.disabled=false;btn.textContent="Publish video";toast(uploadError.message);return}
  const {data:publicData}=db.storage.from("elimind-videos").getPublicUrl(path);
  const {error}=await db.from("videos").insert({user_id:user.id,title:f.get("title"),description:f.get("description")||"",category:f.get("category"),video_url:publicData.publicUrl,thumbnail_url:f.get("image")||null,storage_path:path,visibility:"public"});
  if(error){await db.storage.from("elimind-videos").remove([path]);btn.disabled=false;btn.textContent="Publish video";toast(error.message);return}
  closeModal();await loadVideos();showPage("channel");toast("Your video is now published!");
 };
}
async function showPage(view){
 $("#sidebar").classList.remove("open");
 $$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
 const c=$("#content");
 if(view==="home"){c.innerHTML=homeMarkup();renderHome();return}
 let title="",desc="",items=[];
 if(view==="explore"){title="Explore videos";desc="Find something interesting to watch.";items=videos.filter(v=>(activeCategory==="All Videos"||v.category===activeCategory)&&(!currentSearch||(`${v.title} ${v.creator} ${v.category}`).toLowerCase().includes(currentSearch.toLowerCase())));}
 if(view==="subscriptions"){title="Your subscriptions";desc="Latest videos from creators you follow.";const creatorIds=subscriptions;items=videos.filter(v=>v.user_id&&creatorIds.includes(v.user_id));}
 if(view==="history"){title="Watch history";desc="Videos you have recently watched.";items=historyIds.map(id=>videos.find(v=>v.id===id)).filter(Boolean);}
 if(view==="playlists"){
  title="Your playlists";desc="Keep your favourite videos together.";
  if(!user){c.innerHTML=`<h1 class="page-title">Your playlists</h1><p class="page-description">Log in to manage your playlists.</p>`;return}
  const {data:pls}=await db.from("playlists").select("*").eq("user_id",user.id).order("created_at");playlists=pls||[];
  c.innerHTML=`<h1 class="page-title">${title}</h1><p class="page-description">${desc}</p>${playlists.map(p=>`<div class="playlist-row"><span>☷ &nbsp;${esc(p.title)}</span><span>Private playlist</span></div>`).join("")}<button class="btn-primary" id="newPlaylist">＋ Create playlist</button>`;
  $("#newPlaylist").onclick=async()=>{const n=prompt("Playlist name");if(!n)return;const {error}=await db.from("playlists").insert({user_id:user.id,title:n});if(error)toast(error.message);else showPage("playlists")};return;
 }
 if(view==="channel"){
  if(!user){auth("login");return}
  const name=user.display_name||user.email.split("@")[0];items=videos.filter(v=>v.user_id===user.id);
  c.innerHTML=`<div class="profile-head"><div class="profile-avatar">${esc(name.slice(0,1).toUpperCase())}</div><div><h2>${esc(name)}</h2><p>${items.length} videos · Elimind creator</p></div><button class="btn-primary" data-action="upload">＋ Upload video</button></div><h2 class="section-heading">Your videos</h2><div class="video-grid">${items.map(card).join("")||'<div class="empty-state">You have not uploaded any videos yet. Share your first video!</div>'}</div>`;return;
 }
 c.innerHTML=`<h1 class="page-title">${title}</h1><p class="page-description">${desc}</p>${view==="explore"?`<div class="filter-row">${CATEGORIES.map(x=>`<button class="filter-chip ${activeCategory===x?"active":""}" data-filter="${esc(x)}">${esc(x)}</button>`).join("")}</div>`:""}<div class="video-grid" id="pageGrid">${items.map(card).join("")||'<div class="empty-state">Nothing here yet. Explore videos or subscribe to creators.</div>'}</div>`;
}
async function videoModal(id){
 const v=videos.find(x=>x.id===id);if(!v)return;
 if(user&&v.user_id){await db.from("watch_history").upsert({user_id:user.id,video_id:v.id,watched_at:new Date().toISOString()},{onConflict:"user_id,video_id"});}
 let liked=false,subbed=false,cm=[];
 if(user&&v.user_id){
  const [{data:l},{data:s}]=await Promise.all([
   db.from("video_likes").select("video_id").eq("video_id",id).eq("user_id",user.id).maybeSingle(),
   db.from("subscriptions").select("creator_id").eq("creator_id",v.user_id).eq("subscriber_id",user.id).maybeSingle()
  ]);liked=!!l;subbed=!!s;
 }
 if(!id.startsWith("demo-")){
  const {data}=await db.from("comments").select("*").eq("video_id",id).order("created_at",{ascending:false}).limit(100);cm=data||[];
  const ids=[...new Set(cm.map(x=>x.user_id))];
  if(ids.length){const {data:p}=await db.from("profiles").select("id,display_name,full_name,username").in("id",ids);const map=Object.fromEntries((p||[]).map(x=>[x.id,x.display_name||x.full_name||x.username||"Member"]));cm=cm.map(x=>({...x,name:map[x.user_id]||"Member"}));}
 }
 openModal(`<div class="video-detail"><div class="video-player"><video controls autoplay playsinline src="${esc(v.url)}"></video></div><h2>${esc(v.title)}</h2><div class="detail-row"><span style="font-size:11px;color:#91a2b8">${esc(v.creator)} · ${esc(v.category)} · ${esc(v.views)} views</span></div><div class="detail-actions"><button class="small-action" id="likeBtn">${liked?"♥":"♡"} Like</button><button class="small-action" id="subBtn">${subbed?"✓ Subscribed":"＋ Subscribe"}</button><button class="small-action" id="saveBtn">＋ Save to playlist</button></div><div class="comment-list"><b style="font-size:12px">Comments (${cm.length})</b><form id="commentForm" style="display:flex;gap:7px;margin:12px 0"><input name="comment" required placeholder="Add a comment..." style="flex:1;min-width:0;background:#0b1320;border:1px solid #2a3a51;border-radius:7px;padding:10px;color:white;font-size:11px"><button class="small-action">Post</button></form>${cm.map(x=>`<div class="comment"><b>${esc(x.name)}</b>${esc(x.body)}</div>`).join("")||'<p class="sub">Be the first to comment.</p>'}</div></div>`);
 $("#likeBtn").onclick=async()=>{if(!user){auth("login");return}if(id.startsWith("demo-")){toast("Likes are available on community uploads.");return}if(liked)await db.from("video_likes").delete().eq("video_id",id).eq("user_id",user.id);else await db.from("video_likes").insert({video_id:id,user_id:user.id});videoModal(id)};
 $("#subBtn").onclick=async()=>{if(!user){auth("login");return}if(!v.user_id){toast("This is a sample channel.");return}if(subbed)await db.from("subscriptions").delete().eq("creator_id",v.user_id).eq("subscriber_id",user.id);else await db.from("subscriptions").insert({creator_id:v.user_id,subscriber_id:user.id});await refreshUser();videoModal(id)};
 $("#saveBtn").onclick=async()=>{if(!user){auth("login");return}if(id.startsWith("demo-")){toast("Only community videos can be saved to your account.");return}let list=playlists.find(p=>p.title==="Watch later");if(!list){const {data,error}=await db.from("playlists").insert({user_id:user.id,title:"Watch later"}).select().single();if(error){toast(error.message);return}list=data}const {error}=await db.from("playlist_videos").insert({playlist_id:list.id,video_id:id});toast(error?error.message:"Added to Watch later")};
 $("#commentForm").onsubmit=async e=>{e.preventDefault();if(!user){auth("login");return}if(id.startsWith("demo-")){toast("Comments are enabled on community uploads.");return}const body=new FormData(e.target).get("comment");const {error}=await db.from("comments").insert({video_id:id,user_id:user.id,body});if(error)toast(error.message);else videoModal(id)};
}
document.addEventListener("click",e=>{
 const a=e.target.closest("[data-action]");
 if(a){const x=a.dataset.action;if(x==="login"||x==="signup")auth(x);if(x==="upload")upload();if(x==="logout")db.auth.signOut().then(async()=>{user=null;await refreshUser();account();toast("You are logged out.")});if(x==="close")closeModal();return}
 const v=e.target.closest("[data-view]");if(v){e.preventDefault();showPage(v.dataset.view);return}
 const cat=e.target.closest("[data-category]");if(cat){activeCategory=cat.dataset.category;showPage("explore");return}
 const filter=e.target.closest("[data-filter]");if(filter){activeCategory=filter.dataset.filter;showPage("explore");return}
 const video=e.target.closest("[data-video]");if(video)videoModal(video.dataset.video);
});
$("#searchForm").onsubmit=e=>{e.preventDefault();currentSearch=$("#searchInput").value.trim();activeCategory="All Videos";showPage("explore")};
$("#menuToggle").onclick=()=>$("#sidebar").classList.toggle("open");
$("#modalBackdrop").onclick=e=>{if(e.target.id==="modalBackdrop")closeModal()};
(async()=>{await refreshUser();account();await loadVideos();db.auth.onAuthStateChange(async()=>{await refreshUser()})})();
