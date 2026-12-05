const masterMode=new URLSearchParams(location.search).has('master');
const host=parent.alfredBridge;
const baseRender=render,basePersist=persist;
let dirty=false,refreshTimer=0;
function visibleModule(){const frame=window.frameElement;return !!frame?.isConnected && frame.getClientRects().length>0 && !document.hidden && getComputedStyle(frame).visibility!=="hidden";}
function editingModule(){return !!document.querySelector("dialog[open]")||!!document.activeElement?.matches("input,textarea,select,[contenteditable=true]");}
function refreshWhenReady(){clearTimeout(refreshTimer);if(!dirty||!visibleModule()||editingModule())return;refreshTimer=setTimeout(()=>{if(dirty&&visibleModule()&&!editingModule()){dirty=false;refreshShared();baseRender();}},120);}

function refreshShared(){if(!masterMode&&host?.master){data=host.master.get();remote=host.master.connected();client=host.master.client();} }
render=function(){refreshShared();baseRender();};
if(masterMode){host.master={get:()=>data,connected:()=>remote,client:()=>client,save:()=>{basePersist();host.changed(window)},settings:()=>$('#settingsBtn').click(),backup:exportData,status:()=>$('#syncLabel').textContent};persist=function(){basePersist();host.changed(window)};const orig=connect;connect=async function(){await orig();host.changed(window)};let cfg=readSaved(CFG,'{}');if(!cfg.url)localStorage.setItem(CFG,JSON.stringify({url:'https://rbejbioqkkcdtgdbujdf.supabase.co',key:'sb_publishable_fMFRAlSf18LkxzvRiJBBCQ_7wQPAZ3n'}));connect();}else{persist=function(){host.master.save();};const originalGo=go;go=function(i){if(i!==active){host.open(SECTIONS[i]);return}originalGo(i)};active=Math.max(0,SECTIONS.indexOf(new URLSearchParams(location.search).get('section')));refreshShared();host.frames.add(window);window.addEventListener('pagehide',()=>host.frames.delete(window));window.alfredRefresh=()=>{refreshShared();dirty=true;refreshWhenReady()};window.addEventListener("focus",refreshWhenReady);document.addEventListener("focusout",()=>setTimeout(refreshWhenReady,0));document.addEventListener("close",refreshWhenReady,true);document.addEventListener("visibilitychange",refreshWhenReady);const observer=new parent.IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))refreshWhenReady()});observer.observe(window.frameElement);window.addEventListener("pagehide",()=>{observer.disconnect();clearTimeout(refreshTimer)});document.addEventListener("input",()=>{host.typingUntil=parent.performance.now()+350},true);document.addEventListener("keydown",e=>{if(e.target?.matches("input,textarea,[contenteditable=true]"))host.typingUntil=parent.performance.now()+350},true);}
render();

// Coalesce search updates without delaying actual form edits or saves.
if(!masterMode){const originalSearch=searchEntries;let searchTimer;searchEntries=function(value){clearTimeout(searchTimer);searchTimer=setTimeout(()=>originalSearch(value),160);};window.addEventListener('pagehide',()=>clearTimeout(searchTimer));}
