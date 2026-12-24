"use strict";
var CONFIG_KEY = "jdt_v8_supabase_config";
var sb = null, currentUser = null, appEntered = false;

window.onerror = function(m,u,l){var b=document.getElementById("global-error"),e=document.getElementById("global-error-msg");if(b&&e){e.textContent=m+" (riga "+l+")";b.style.display="block"}console.error(m,u,l);return false};

function getSupabaseConfig(){try{var r=localStorage.getItem(CONFIG_KEY);if(r)return JSON.parse(r)}catch(e){}return null}
function setSupabaseConfig(u,k){localStorage.setItem(CONFIG_KEY,JSON.stringify({url:u,key:k}))}

function waitForSupabaseLib(ms){ms=ms||8000;return new Promise(function(res,rej){var s=Date.now();function c(){if(window.__supabaseCdnFailed){rej(new Error("Libreria non caricata"));return}if(typeof window.supabase!=="undefined"&&window.supabase&&typeof window.supabase.createClient==="function"){res(window.supabase);return}if(Date.now()-s>ms){rej(new Error("Libreria non disponibile"));return}setTimeout(c,100)}c()})}

function closeNav(restoreFocus){
  var nav=document.getElementById("tabs");
  if(!nav?.classList.contains("open"))return;
  var origin=document.getElementById("mobile-"+nav.dataset.menu);
  nav.classList.remove("open");
  delete nav.dataset.menu;
  document.getElementById("nav-scrim").hidden=true;
  origin?.setAttribute("aria-expanded","false");
  if(restoreFocus)origin?.focus();
}
function toggleNav(menu){
  var nav=document.getElementById("tabs"),wasOpen=nav.dataset.menu===menu;
  closeNav(false);
  if(wasOpen)return;
  nav.dataset.menu=menu;
  document.getElementById("mobile-menu-heading").textContent=menu==="training"?"Allenamento":"Altre sezioni";
  document.getElementById("mobile-"+menu).setAttribute("aria-expanded","true");
  document.getElementById("nav-scrim").hidden=false;
  nav.classList.add("open");
  var first=nav.querySelector('[data-group="'+menu+'"].active')||nav.querySelector('[data-group="'+menu+'"]');
  first?.focus();
}
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeNav(true)});

var PROGRAM = {
  warm:{title:"Attivazione",subtitle:"3 min",exercises:[
    {id:"w1",name:"Equilibrio monopodalico",meta:"20s/lato - rec - - RIR -",breathe:"Normale",posture:"Sguardo avanti",note:"BOSU",muscles:["Caviglia","Gluteo medio","Core"],goal:"Stabilita"},
    {id:"w2",name:"World's Greatest Stretch",meta:"3 rot/lato",breathe:"Espira ruotando",posture:"Ginocchio piegato",note:"Anche e colonna",muscles:["Anca","Toracica","Hamstring"],goal:"Mobilita"},
    {id:"w3",name:"Camminata laterale elastico",meta:"1x10/lato",breathe:"Normale",posture:"Bacino basso",note:"Abduttori",muscles:["Gluteo medio","Abduttori"],goal:"Piano frontale"}
  ]},
  A:{title:"GIORNO A SQUAT",subtitle:"Squat + spalle + abs",exercises:[
    {id:"a1",name:"Broad Jump",meta:"3x4 - rec 45s - RIR -",breathe:"Espira atterrando",posture:"Avampiede",note:"Max qualita",muscles:["Quadricipiti","Glutei","Polpacci"],goal:"Potenza"},
    {id:"a2",name:"Front Squat",meta:"4x5 - rec 120s - RIR 2",breathe:"Inspira, pancia gonfia",posture:"Gomiti alti",note:"Bilanciere vuoto",muscles:["Quadricipiti","Glutei","Core"],goal:"Forza"},
    {id:"a3",name:"SS Trazioni + Military",meta:"4x4-5 + 4x6-8 - rec 75s - RIR 1-2",breathe:"Espira salendo",posture:"Scapole depresse",note:"Corpo libero",muscles:["Dorsale","Romboidi","Deltoide"],goal:"Ipertrofia"},
    {id:"a4",name:"Single-Leg RDL",meta:"3x8/lato - rec 60s - RIR 2",breathe:"Inspira discesa",posture:"Bacino livellato",note:"10-12 kg",muscles:["Hamstring","Glutei"],goal:"Catena posteriore"},
    {id:"a5",name:"SS Lateral + Calf",meta:"3x15 + 2x15 - rec 45s - RIR 1-2",breathe:"Espira salita",posture:"Gomiti flessi",note:"Leggere",muscles:["Deltoide lat","Soleo"],goal:"Spalle + soleo"},
    {id:"a6",name:"Ab-Wheel",meta:"3x10-12 - rec 60s - RIR 2",breathe:"Espira stendendo",posture:"Bacino rientrato",note:"Anti-estensione",muscles:["Retto addom","Trasverso"],goal:"Core"}
  ]},
  B:{title:"GIORNO B STACCO",subtitle:"Stacco + spalle + abs",exercises:[
    {id:"b1",name:"Lancio rotazionale MB",meta:"3x5/lato - rec 45s - RIR -",breathe:"Espira esplosivo",posture:"Da piedi e anche",note:"Rotazione",muscles:["Obliqui","Trasverso"],goal:"Potenza rotazionale"},
    {id:"b2",name:"Stacco Rumeno",meta:"4x6 - rec 120s - RIR 2",breathe:"Inspira pancia",posture:"Bacino indietro",note:"30 kg",muscles:["Hamstring","Glutei"],goal:"Catena posteriore"},
    {id:"b3",name:"SS Push-up TRX + Gorilla Row",meta:"3x6-10 + 3x8/lato - rec 75s - RIR 2",breathe:"Espira",posture:"Corpo linea",note:"KB pesante",muscles:["Pettorali","Dorsale"],goal:"Orizzontale"},
    {id:"b4",name:"Bulgarian Split Squat",meta:"3x6-8/lato - rec 60s - RIR 2",breathe:"Espira salita",posture:"Ginocchio in linea",note:"8-10 kg",muscles:["Quadricipiti","Glutei"],goal:"Unilaterale"},
    {id:"b5",name:"SS Lateral + Face Pull",meta:"3x15 + 3x15 - rec 45s - RIR 1-2",breathe:"Espira",posture:"Gomiti alti",note:"Elastico",muscles:["Deltoide","Cuffia"],goal:"Spalle"},
    {id:"b6",name:"Hanging Leg Raise",meta:"3x10-12 - rec 60s - RIR 2",breathe:"Espira salendo",posture:"Retroversione",note:"Gambe tese",muscles:["Retto addom","Ileopsoas"],goal:"Core flessione"}
  ]},
  C:{title:"GIORNO C POTENZA",subtitle:"Potenza + resistenza gambe",exercises:[
    {id:"c1",name:"Drop Landing 1 gamba",meta:"3x4/lato - rec 45s - RIR -",breathe:"Espira impatto",posture:"Fermo 2s",note:"Protezione",muscles:["Quadricipiti","Polpacci"],goal:"Atterraggi"},
    {id:"c2",name:"KB Swing",meta:"4x10 - rec 60s - RIR 3",breathe:"Espira esplosivo",posture:"Hip hinge",note:"Tecnica",muscles:["Glutei","Hamstring"],goal:"Potenza anca"},
    {id:"c3",name:"Step-up su box",meta:"3x8/lato - rec 60s - RIR 2",breathe:"Espira salita",posture:"Box ginocchio",note:"Pesante",muscles:["Quadricipiti","Glutei"],goal:"Unilaterale"},
    {id:"c4",name:"SS Squat iso 90 + SL Calf",meta:"3x40s + 3x12/lato - rec 45s - RIR 2",breathe:"Normale",posture:"2 KB al petto",note:"Quad hold",muscles:["Quadricipiti","Gastrocnemio"],goal:"Resistenza"},
    {id:"c5",name:"SS Trazioni + Landmine",meta:"3x4-5 + 3x8/lato - rec 60s - RIR 1-2",breathe:"Espira",posture:"Rotazione da piedi",note:"Manubrio ok",muscles:["Dorsale","Obliqui"],goal:"Tirata + rotazione"},
    {id:"c6",name:"Copenhagen Plank",meta:"2x20-30s/lato - rec 45s - RIR -",breathe:"Normale",posture:"Bacino alto",note:"Adduttori",muscles:["Adduttori","Obliqui"],goal:"Anti-flessione lat"}
  ]},
  cool:{title:"Cool down",subtitle:"Mobilita 5 min",exercises:[
    {id:"cd1",name:"Hip Flexor Stretch",meta:"45s/lato",breathe:"Lenta",posture:"Retroversione",note:"Anca",muscles:["Flessori anca"],goal:"Recupero"},
    {id:"cd2",name:"Thoracic Rotation",meta:"30s/lato",breathe:"Espira",posture:"Quadrupedia",note:"Toracica",muscles:["Toracica"],goal:"Mobilita"},
    {id:"cd3",name:"90/90 Hip Switch",meta:"45s/lato",breathe:"Normale",posture:"Gambe a 90",note:"Anca",muscles:["Anca"],goal:"Rotazione"},
    {id:"cd4",name:"Ankle Dorsiflexion",meta:"30s/lato",breathe:"Normale",posture:"Ginocchio al muro",note:"Caviglia",muscles:["Caviglia"],goal:"Dorsiflessione"},
    {id:"cd5",name:"Deep Squat Hold",meta:"60s",breathe:"Normale",posture:"Talloni giu",note:"Globale",muscles:["Anca","Caviglia"],goal:"Accosciata"}
  ]},
  mob:{title:"Mobilita serale",subtitle:"7 min - ogni giorno",exercises:[
    {id:"m1",name:"Cat-Cow",meta:"10 rip",breathe:"Inspira/espira",posture:"Lento",note:"Colonna",muscles:["Colonna"],goal:"Mobilita"},
    {id:"m2",name:"90/90 Hip Switch",meta:"10/lato",breathe:"Normale",posture:"Non forzare",note:"Anca",muscles:["Anca"],goal:"Rotazione"},
    {id:"m3",name:"Hip Flexor Stretch",meta:"45s/lato",breathe:"Espira",posture:"Retroversione",note:"Anca",muscles:["Ileopsoas"],goal:"Anca anteriore"},
    {id:"m4",name:"Thoracic Rotation",meta:"10/lato",breathe:"Espira",posture:"Mano testa",note:"Toracica",muscles:["Toracica"],goal:"Rotazione"},
    {id:"m5",name:"Deep Squat Hold",meta:"60s",breathe:"Normale",posture:"Talloni giu",note:"Globale",muscles:["Anca"],goal:"Accosciata"}
  ]}
};

var TABS = [
  {id:"warm",label:"Attivazione"},{id:"A",label:PROGRAM.A.title},{id:"B",label:PROGRAM.B.title},{id:"C",label:PROGRAM.C.title},
    {id:"cool",label:"Cool down"},{id:"mob",label:"Mobilità"},{id:"library",label:"Libreria"},{id:"cronologia",label:"Cronologia"},{id:"forma",label:"Forma"},
    {id:"recupero",label:"Recupero"},{id:"coach",label:"Coach"},{id:"data",label:"Dati"},{id:"food",label:"Alimentazione"},
    {id:"home",label:"Home"},{id:"training",label:"Allenamento"},{id:"diary",label:"Diario del giorno"},{id:"protein",label:"Proteine"},
    {id:"guided-training",label:GUIDED_TRAINING_LABEL},
    ...GUIDED_EXTRA_BLOCKS.map(block=>({id:block.id,label:block.title}))
];

var model, generatorModel, nutritionModel, formProgressModel, localKey, flushing, syncingGarmin;
var timeZone = window.APOLLOFIT_CONFIG?.timeZone || "Europe/Rome";
function emptyState(){
  return {currentTab:"home",loads:{},skipped:{},done:{},actualSets:{},seriesInputs:{},executionSeconds:{},loadModes:{},drafts:{},pending:[],checks:{},
    guidedPractice:{active:null,progress:{},pending:{}},postWorkoutEnergy:{},
    history:[],templates:[],templateSelection:null,food:{},garminActivities:[],garminRows:[],dailyHealth:[],garminStatus:null,hrv:{},userSettings:{maxHR:190},chat:[]};
}
var state = emptyState();

function saveLocal(){
  try{if(localKey)localStorage.setItem(localKey,JSON.stringify(state));return Boolean(localKey)}catch(e){return false}
}
function loadLocal(){
  state=emptyState();
  try{var raw=localStorage.getItem(localKey);if(raw)state=Object.assign(state,JSON.parse(raw))}catch(e){}
  restoreGuidedProgress();
}
function publicSupabaseKey(key){
  if(/^sb_publishable_[\w-]+$/.test(key))return true;
  try{return JSON.parse(atob(key.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).role==="anon"}catch(e){return false}
}
function appConfig(){
  var packaged=window.APOLLOFIT_CONFIG;
  var config=packaged?.supabaseUrl && packaged?.supabasePublishableKey
    ? {url:packaged.supabaseUrl,key:packaged.supabasePublishableKey} : getSupabaseConfig();
  return config && publicSupabaseKey(config.key) && (!packaged?.supabaseUrl || config.url===packaged.supabaseUrl) ? config : null;
}
function activeAccountKey(){return "apollofit-account:" + sb.supabaseUrl}

function showScreen(name){
  document.getElementById("setup-screen").style.display=name==="setup"?"flex":"none";
  document.getElementById("login-screen").style.display=name==="login"?"flex":"none";
  document.getElementById("app-screen").style.display=name==="app"?"block":"none";
}

function initSupabaseClient(url,key){
  if(typeof window.supabase==="undefined"||!window.supabase||typeof window.supabase.createClient!=="function") return false;
  sb=window.supabase.createClient(url,key);return true;
}

async function enterApp(user){
  if(appEntered) return; appEntered=true; currentUser=user;
  localKey="apollofit-user:" + sb.supabaseUrl + ":" + user.id;
  loadLocal();
  state.currentTab=window.apolloProteinEntry?"protein":"home";
  try{localStorage.setItem(activeAccountKey(),JSON.stringify({id:user.id,email:user.email}))}catch(e){}
  showScreen("app");
  document.getElementById("user-email").textContent=currentUser.email||"utente";
  renderTabs();renderMain();
  if(navigator.onLine)await refreshAppData();
  else setStatus(state.pending.length ? "Sedute in attesa di sincronizzazione" : "Offline");
}

async function bootstrap(){
  [model,generatorModel,nutritionModel,formProgressModel]=await Promise.all([import("/workout-model.mjs"),import("/workout-generator.mjs"),import("/nutrition.mjs"),import("/form-progress.mjs")]);
  var config=appConfig();
  if(!config){
    var setupUrl=document.getElementById("setup-url");
    if(window.APOLLOFIT_CONFIG?.supabaseUrl){setupUrl.value=window.APOLLOFIT_CONFIG.supabaseUrl;setupUrl.readOnly=true}
    showScreen("setup");return;
  }
  try{await waitForSupabaseLib(8000)}catch(e){document.body.textContent=e.message;return}
  if(!initSupabaseClient(config.url,config.key)){showScreen("setup");return}
  if(!navigator.onLine){
    try{var cached=JSON.parse(localStorage.getItem(activeAccountKey()));if(cached?.id){await enterApp(cached);return}}catch(e){}
  }
  try{var s=await sb.auth.getSession();if(s.data&&s.data.session&&s.data.session.user){await enterApp(s.data.session.user)}else{showScreen("login")}}catch(e){showScreen("login")}
}

async function saveSetup(){
  var u=document.getElementById("setup-url").value.trim(),k=document.getElementById("setup-key").value.trim(),st=document.getElementById("setup-status");
  if(!u||!k){st.textContent="Compila entrambi.";st.className="status-line err";return}
  try{
    var url=new URL(u);
    if(url.protocol!=="https:"||!url.hostname.endsWith(".supabase.co")||url.pathname!=="/"||url.search||url.hash||url.username||url.password)throw new Error();
    u=url.origin;
  }catch(e){st.textContent="Inserisci l’URL del progetto Supabase.";st.className="status-line err";return}
  if(!publicSupabaseKey(k)){st.textContent="Usa una chiave pubblicabile o anon.";st.className="status-line err";return}
  try{
    await waitForSupabaseLib(8000);
    if(!initSupabaseClient(u,k))throw new Error("Client Supabase non disponibile.");
    setSupabaseConfig(u,k);
  }catch(e){st.textContent=e.message;st.className="status-line err";return}
  showScreen("login");
}

async function submitAuth(){
  var email=document.getElementById("auth-email").value.trim(),pass=document.getElementById("auth-password").value,status=document.getElementById("auth-status");
  if(!email||!pass){status.textContent="Inserisci email e password.";status.className="status-line err";return}
  if(pass.length<6){status.textContent="Password almeno 6 caratteri.";status.className="status-line err";return}
  if(!sb){status.textContent="Client non pronto.";status.className="status-line err";return}
  status.textContent="Accesso...";status.className="status-line warn";
  try{
    var r=await sb.auth.signInWithPassword({email:email,password:pass});
    if(r.error){status.textContent="Errore: "+r.error.message;status.className="status-line err";return}
    if(!r.data||!r.data.session){status.textContent="Email non confermata.";status.className="status-line warn";return}
    status.textContent="Login OK...";status.className="status-line ok";
    document.getElementById("auth-password").value="";
    await enterApp(r.data.session.user);
  }catch(e){status.textContent="Errore: "+e.message;status.className="status-line err";appEntered=false}
}

async function signOut(){
  if(!confirm("Disconnetterti?"))return;
  if(flushing||syncingGarmin||flushingNutrition||syncingGuidedProgress){setStatus("Attendi la fine della sincronizzazione");return}
  if(!navigator.onLine){setStatus("Per disconnetterti serve una connessione");return}
  var result=await sb.auth.signOut({scope:"local"}).catch((error)=>({error}));
  if(result.error){setStatus("Disconnessione non riuscita");return}
  closeNav(false);
  localStorage.removeItem(activeAccountKey());
  appEntered=false;currentUser=null;localKey=null;state=emptyState();
  guidedSyncMessage="";
  stopTimer();
  showScreen("login");
}

async function loadAllDataFromSupabase(){
  if(!sb||!currentUser)return;
  var account=currentUser.id;
  var queries=[
    ["profilo",sb.from("profiles").select("*").eq("id",account).maybeSingle()],
    ["attività CSV",sb.from("activities").select("*").eq("user_id",account).order("activity_date",{ascending:false}).limit(300)],
    ["misure manuali",sb.from("health_metrics").select("*").eq("user_id",account).order("log_date",{ascending:false}).limit(7)],
    ["diario cibo",fetchFoodHistory(account)],
    ["sedute",fetchWorkoutHistory(account)],
    ["attività Garmin",sb.from("garmin_activities").select("*").eq("user_id",account).order("started_at",{ascending:false}).limit(300)],
    ["misure Garmin",sb.from("garmin_daily_health").select("*").eq("user_id",account).order("log_date",{ascending:false}).limit(120)],
    ["stato Garmin",sb.from("garmin_sync_state").select("last_attempt_at,last_success_at,last_error,activity_count,health_day_count").eq("user_id",account).maybeSingle()],
    ["libreria",sb.from("workout_templates").select("*").eq("user_id",account).order("created_at",{ascending:false})],
  ];
  var results=await Promise.allSettled(queries.map((query)=>query[1]));
  if(currentUser?.id!==account)return;
  var missing=[];
  var data=results.map((result,index)=>{
    if(result.status==="fulfilled"&&!result.value.error)return result.value.data;
    missing.push(queries[index][0]);return undefined;
  });
  var [profile,legacy,manual,food,sessions,garmin,health,syncStatus,templates]=data;
  if(profile){
    state.hrv.baseline=profile.hrv_baseline;
    state.userSettings.maxHR=profile.max_hr||190;
  }
  if(garmin)state.garminRows=garmin;
  if(legacy)state.legacyActivities=legacy;
  if(garmin||legacy)refreshActivityList();
  if(health)state.dailyHealth=health;
  if(manual)state.manualHealth=manual;
  if(manual||health){
    var oldest=model.localDay(Date.now(),timeZone,-2);
    var latest=(state.manualHealth||[]).find((row)=>row.log_date>=oldest);
    var recent=state.dailyHealth.find((row)=>row.log_date>=oldest);
    state.hrv.current=recent?.overnight_hrv??latest?.hrv??null;
    state.hrv.rhr=recent?.resting_hr??latest?.resting_hr??null;
    state.hrv.sleep=recent?.sleep_minutes!=null?Math.round(recent.sleep_minutes/6)/10:latest?.sleep_hours??null;
  }
  loadFoodData(food,profile);
  if(sessions)state.history=sessions.map(sessionForDisplay);
  if(templates)state.templates=templates;
  if(syncStatus!==undefined)state.garminStatus=syncStatus;
  saveLocal();
  setStatus(state.pending.length?"Sedute in attesa di sincronizzazione":missing.length?"Dati non aggiornati: "+missing.join(", "):"Dati aggiornati");
}

function refreshActivityList(){
  var imported=state.garminRows.map((row)=>({
    type:row.activity_type,date:Date.parse(row.started_at),duration:row.duration_seconds/60,avgHR:row.average_hr,calories:row.calories,
  }));
  var older=(state.legacyActivities||[]).map((row)=>({
    type:row.activity_type,date:Date.parse(row.activity_date),duration:row.duration,avgHR:row.avg_hr,calories:row.calories,
  })).filter((row)=>!imported.some((item)=>item.date===row.date&&normalizeType(item.type)===normalizeType(row.type)));
  state.garminActivities=imported.concat(older).sort((a,b)=>b.date-a.date);
}

function sessionForDisplay(row){
  return {id:row.client_session_id,date:row.session_date,startedAt:row.started_at,day:row.workout_day,
    title:row.session_title||PROGRAM[row.workout_day]?.title||"Seduta",doneSets:row.completed_sets,totalSets:row.total_sets,details:row.exercise_details,postEnergy:row.post_energy??null};
}

async function fetchFoodHistory(account){
  var history=[],pageSize=100;
  for(var start=0;;start+=pageSize){
    var {data,error}=await sb.from("food_log").select("*").eq("user_id",account)
      .order("log_date",{ascending:false}).order("meal_type").range(start,start+pageSize-1);
    if(error)return {error};
    history.push(...data);
    if(data.length<pageSize)return {data:history};
  }
}

async function fetchWorkoutHistory(account){
  var history=[],pageSize=100;
  for(var start=0;;start+=pageSize){
    var {data,error}=await sb.from("workout_sessions")
      .select("id,client_session_id,session_date,started_at,workout_day,completed_sets,total_sets,exercise_details,session_title,post_energy")
      .eq("user_id",account).order("session_date",{ascending:false}).order("id",{ascending:false}).range(start,start+pageSize-1);
    if(error)return {error};
    history.push(...data);
    if(data.length<pageSize)return {data:history};
  }
}

var refreshing;
async function refreshAppData(){
  if(refreshing)return refreshing;
  if(!currentUser||!navigator.onLine)return;
  refreshing=(async()=>{
    await flushWorkoutQueue();
    await flushNutritionQueue();
    await Promise.all([loadAllDataFromSupabase(),syncGuidedProgress()]);
    if(currentUser&&(["data","recupero","cronologia","library"].includes(state.currentTab)||
      (["home","diary","food","forma","protein","coach"].includes(state.currentTab) && !document.getElementById("main").contains(document.activeElement))||
      (PROGRAM[state.currentTab] && !document.getElementById("main").contains(document.activeElement))))renderMain();
  })();
  try{await refreshing}catch(e){setStatus("Dati non aggiornati. Riprova quando torna la connessione.")}
  finally{refreshing=null}
}

function setStatus(t){var el=document.getElementById("status");if(el)el.textContent=t}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function formatMeta(m){return String(m).replace(/(rec \d+s)/g,'<strong>$1</strong>').replace(/(RIR [0-9\-]+)/g,'<strong>$1</strong>')}

function renderTabs(){
  var nav=document.getElementById("tabs"),h='<div class="mobile-menu-heading" id="mobile-menu-heading"></div>';
  var current=state.currentTab;
  [TABS.find(t=>t.id==="home"),...TABS.filter(t=>t.id!=="home"&&!Object.hasOwn(PROGRAM,t.id))].forEach(function(t){
    var active=current===t.id||t.id==="library"&&current==="template-session";
    var group=["home","training","forma","food"].includes(t.id)?"shortcut":"more";
    h+='<button class="'+(active?"active":"")+'" data-group="'+group+'"'+(active?' aria-current="page"':'')+
      ' onclick="go(\''+t.id+'\')">'+t.label+'</button>';
  });
  nav.innerHTML=h;
  var selected=Object.hasOwn(PROGRAM,current)||current==="training"||current==="template-session"?"training":
    ["home","forma","food"].includes(current)?current:"more";
  for(var key of ["home","training","forma","food","more"]){
    var control=document.getElementById("mobile-"+key);
    control.classList.toggle("active",key===selected);
    if(key===selected)control.setAttribute("aria-current","page");
    else control.removeAttribute("aria-current");
  }
}
function go(id){
  if(id!=="template-session"&&!TABS.some(tab=>tab.id===id))return;
  closeNav(false);
  state.currentTab=id;
  if(currentExtraBlock())state.guidedPractice.activeExtra=null;
  saveLocal();renderTabs();renderMain();window.scrollTo(0,0);
  if(id==="guided-training"||currentExtraBlock())syncGuidedProgress();
}

function renderMain(){
  if(window.stopBarcodeCamera)stopBarcodeCamera();
  var workout=activeWorkout(),day=workout?.day,main=document.getElementById("main");
  if(state.currentTab==="home"){renderHome(main);return}
  if(state.currentTab==="guided-training"||currentExtraBlock()){renderGuidedTraining(main);return}
  if(state.currentTab==="training"){renderTrainingOverview(main);return}
  if(state.currentTab==="diary"){renderDayDiary(main);return}
  if(state.currentTab==="protein"){renderProteinTracker(main);return}
  if(state.currentTab==="library"||!day&&state.currentTab==="template-session"){renderLibrary(main);return}
  if(state.currentTab==="data"){renderData(main);return}
  if(state.currentTab==="food"){renderFood(main);return}
  if(state.currentTab==="forma"){renderForma(main);return}
  if(state.currentTab==="coach"){renderCoach(main);return}
  if(state.currentTab==="recupero"){renderRecovery(main);return}
  if(state.currentTab==="cronologia"){renderHistory(main);return}
  if(!day){main.innerHTML="<p>Errore</p>";return}
  if(state.currentTab==="mob"||day.kind==="mobility"){renderMobility(day,main);return}
  renderWorkout(workout,main);
}

function renderWorkout(workout,main){
  var {day,code,template}=workout;
  var exs=day.exercises, previous=model.lastExerciseEntries(workoutSessions());
  var h='<div class="day-head"><h2>'+escapeHtml(day.title)+'</h2><div class="meta">'+escapeHtml(day.subtitle)+'</div><div class="progress" id="workout-volume"></div>'+
    '<p class="compact-note">Inserisci peso e ripetizioni totali per completare la serie. Usa 0 kg per gli esercizi senza carico aggiunto.</p></div>';
  exs.forEach(function(ex,index){
    var groups=model.exerciseGroups(ex);
    var skipCls=state.skipped[ex.id]?"skipped":"",doneCls=groups.some((group)=>Array.from({length:group.count},(_,i)=>model.isCompleted(state,group.key,i,model.groupIsTimed(group))).some(Boolean))?"done":"";
    var recMatch=ex.meta.match(/rec (\d+)s/),recSec=recMatch?parseInt(recMatch[1]):0;
    var actualNames=groups.map(group=>model.performedGroup(group,state));
    var title=actualNames.some(group=>group.originalName)?actualNames.map(group=>group.name).join(" + "):ex.name;
    h+='<div id="workout-ex-'+index+'" tabindex="-1" class="ex '+doneCls+' '+skipCls+'"><div class="ex-head"><div style="flex:1"><div class="ex-name">'+escapeHtml(title)+'</div><div class="ex-meta">'+formatMeta(escapeHtml(ex.meta))+'</div></div>';
    h+='<button class="skip-btn '+(state.skipped[ex.id]?'on':'')+'" aria-pressed="'+Boolean(state.skipped[ex.id])+
      '" onclick="toggleSkip(\''+ex.id+'\')">'+(state.skipped[ex.id]?'Riprendi':'Salta')+'</button></div>';
    actualNames.forEach((group,groupIndex)=>{
      var actual=state.actualSets[group.key]||[], inputs=state.seriesInputs[group.key]||[], timed=model.groupIsTimed(group);
      var last=previous.get(group.name.trim().toLowerCase());
      h+='<div class="workout-group">'+(groups.length>1?'<p>'+escapeHtml(group.name)+' · '+escapeHtml(group.prescription)+'</p>':'')+
        latestExerciseHtml(last)+(!timed&&last?.weight&&!last.weight.legacy?
          '<button type="button" class="btn previous-load" onclick="reusePreviousLoad('+index+','+groupIndex+')">Usa ultimo carico nella prossima serie vuota</button>':'')+
        exerciseGuideHtml(group,group.originalName?{}:ex)+
        exerciseAlternativesHtml(groups[groupIndex],group,index,groupIndex)+(timed?executionTimerHtml(group.prescription,group.key):"");
      if(!timed){
        h+='<label class="compact-note" for="mode-'+group.key+'">Carico indicato</label><br><select id="mode-'+group.key+'" onchange="setLoadMode(\''+group.key+'\',this.value)">'+
          '<option value="total">Peso totale / attrezzo singolo</option><option value="per_hand"'+(state.loadModes[group.key]==="per_hand"?" selected":"")+'>Per mano · due manubri</option></select>';
      }
      h+='<div class="series">';
      for(var i=0;i<group.count;i++){
        var done=!state.skipped[ex.id]&&model.isCompleted(state,group.key,i,timed);
        h+='<div class="set-entry'+(timed?' timed':'')+'"><button id="set-'+group.key+'-'+i+'" class="dot '+(done?'on':'')+'" aria-pressed="'+done+'" aria-label="Serie '+(i+1)+'" onclick="toggleSet(\''+group.key+'\','+i+','+recSec+','+timed+')">'+(i+1)+'</button>';
        if(timed){
          h+='<label>Tempo<input aria-label="Tempo della serie '+(i+1)+'" maxlength="20" value="'+escapeHtml(actual[i]||"")+'" oninput="setActual(\''+group.key+'\','+i+',this.value)"></label>';
        }else{
          h+=seriesInputHtml(group.key,i,"kg","Kg","decimal",inputs[i]?.kg)+
            seriesInputHtml(group.key,i,"reps","Ripetizioni","numeric",inputs[i]?.reps);
        }
        h+='</div>';
      }
      h+='</div><input class="load-input" placeholder="Note dell’esercizio" aria-label="Note per '+escapeHtml(group.name)+'" maxlength="400" value="'+escapeHtml(state.loads[group.key]||"")+'" oninput="setLoad(\''+group.key+'\',this.value)"></div>';
    });
    if(recSec>0)h+='<div class="ex-actions"><button onclick="manualTimer('+recSec+')">Avvia recupero · '+recSec+' s</button></div>';
    h+=nextExerciseHtml(index+1<exs.length?"workout-ex-"+(index+1):"workout-finish");
    h+='</div>';
  });
  h+='<div class="card-box workout-finish" id="workout-finish" tabindex="-1"><h3>Riepilogo seduta</h3>'+
    '<p class="compact-note">Controlla le serie registrate prima di salvare.</p><p id="workout-finish-volume"></p>'+
    '<div class="coach-field"><label for="post-workout-energy">Come ti senti a fine seduta?</label>'+
    '<select id="post-workout-energy" onchange="setPostWorkoutEnergy(this.value)">'+
    '<option value="">Valutazione facoltativa</option>'+Array.from({length:10},(_,i)=>i+1).map(value=>
      '<option value="'+value+'"'+(state.postWorkoutEnergy[workout.key]===value?' selected':'')+'>'+value+
      (value===1?' · Stanco':value===10?' · Fortissimo':'')+'</option>').join('')+'</select></div>'+
    '<div class="nutrition-actions"><button type="button" class="btn primary" onclick="fineSeduta()">Salva e termina seduta</button>'+
    '<button type="button" class="btn" onclick="resetDay()">Nuova seduta</button></div></div>';
  if(["A","B","C"].includes(code)&&(!template||template.slug===BASE_WORKOUT_SLUG)){
    h+='<section class="card-box guided-block" aria-labelledby="workout-handstand-title">'+
      '<h3 id="workout-handstand-title">Skill verticale · Facoltativa</h3>'+
      '<p class="guided-meta">Dopo il salvataggio, se ti restano circa 8 minuti entro i 45 della seduta.</p>'+
      '<button type="button" class="btn" onclick="openHandstandPath(true)">Apri skill verticale</button></section>';
  }
  main.innerHTML=h;
  updateDraftVolume();
}

function exerciseGuideHtml(group,exercise){
  var guide=model.exerciseGuidance(group.name,group.guidance,{
    technique:exercise.posture,muscles:exercise.muscles,breathing:exercise.breathe,advice:exercise.note,
  });
  var rows=[["Tecnica",guide.technique],["Muscoli",guide.muscles.join(", ")],
    ["Respirazione",guide.breathing],["Consiglio",guide.advice]];
  return '<details class="exercise-guide"><summary>Guida esercizio</summary><dl class="guide-content">'+
    rows.map(([label,value])=>'<dt>'+label+'</dt><dd>'+escapeHtml(value||"Da aggiungere nella Libreria")+'</dd>').join("")+'</dl></details>';
}

function renderMobility(day,main){
  var h='<div class="day-head"><h2>'+escapeHtml(day.title)+'</h2><div class="meta">'+escapeHtml(day.subtitle)+'</div></div>';
  if(day===PROGRAM.mob)h+='<div class="card-box"><button type="button" class="btn" onclick="go(\'extra-aerobic\')">Apri Aerobico + Mobilità · 42 min</button></div>';
  day.exercises.forEach(function(ex,index){
    var checked=Boolean(state.checks[ex.id]);
    h+='<div class="card-box mobility-card" id="workout-ex-'+index+'" tabindex="-1"><button class="check-item '+(checked?"checked":"")+'" aria-pressed="'+checked+
      '" onclick="toggleCheck(\''+ex.id+'\')"><span class="check-box" aria-hidden="true">'+(checked?'✓':'')+
      '</span><span><span class="check-name">'+escapeHtml(ex.name)+'</span><br><span class="check-meta">'+escapeHtml(ex.meta)+'</span></span></button>';
    for(var group of model.exerciseGroups(ex))h+=exerciseGuideHtml(group,ex)+executionTimerHtml(group.prescription,group.key);
    if(index+1<day.exercises.length)h+=nextExerciseHtml("workout-ex-"+(index+1));
    h+='</div>';
  });
  main.innerHTML=h;
}

function trimpOf(a){return (a.duration||0)*Math.pow((a.avgHR||100)/100,2)}
function computeACWR(acts){var now=Date.now(),acute=0,chronic28=0;acts.forEach(function(a){if(!a.date)return;var d=(now-a.date)/86400000,t=trimpOf(a);if(d<0)return;if(d<=7)acute+=t;if(d<=28)chronic28+=t});var chronic=chronic28/4;var ratio=chronic>0?acute/chronic:0;return{acute:acute,chronic:chronic,ratio:ratio}}
function computeMonotony(acts){var now=Date.now(),daily=[0,0,0,0,0,0,0];acts.forEach(function(a){if(!a.date)return;var d=Math.floor((now-a.date)/86400000);if(d>=0&&d<7)daily[d]+=trimpOf(a)});var mean=daily.reduce(function(s,x){return s+x},0)/7;var variance=daily.reduce(function(s,x){return s+Math.pow(x-mean,2)},0)/7;var sd=Math.sqrt(variance);var mono=sd>0?mean/sd:0;return{mean:mean,sd:sd,monotony:mono,strain:mean*7*mono,daily:daily}}
function computeReadiness(acts){
  var score=100,factors=[];var hrv=state.hrv.current||0,base=state.hrv.baseline||65;
  if(!hrv||!state.hrv.sleep||!state.hrv.baseline||!acts.some((activity)=>activity.date<=Date.now()-28*86400000))return{score:null,factors:[]};
  if(hrv){var r=hrv/base;if(r<0.85){score-=20;factors.push({n:"HRV basso",i:-20})}else if(r<0.95){score-=10;factors.push({n:"HRV sotto media",i:-10})}}
  var sleep=state.hrv.sleep||0;if(sleep){if(sleep<6){score-=20;factors.push({n:"Sonno <6h",i:-20})}else if(sleep<7){score-=10;factors.push({n:"Sonno <7h",i:-10})}}
  var acwr=computeACWR(acts);if(acwr.ratio>0){if(acwr.ratio>1.5){score-=25;factors.push({n:"Carico acuto alto",i:-25})}else if(acwr.ratio>1.3){score-=10;factors.push({n:"Carico in crescita",i:-10})}else if(acwr.ratio<0.8){score-=5;factors.push({n:"Carico basso",i:-5})}}
  var last=null;acts.forEach(function(a){if(!last||a.date>last.date)last=a});var days=last?(Date.now()-last.date)/86400000:999;
  if(days<1){score-=15;factors.push({n:"Allenamento <24h",i:-15})}else if(days>7){score-=5;factors.push({n:"Fermo >7gg",i:-5})}
  score=Math.max(0,Math.min(100,score));return{score:score,factors:factors};
}
function computeIntensityZones(acts){var maxHR=state.userSettings.maxHR||190,z={low:0,mid:0,high:0};acts.forEach(function(a){if(!a.avgHR||!a.duration)return;var pct=a.avgHR/maxHR;if(pct<0.70)z.low+=a.duration;else if(pct<0.80)z.mid+=a.duration;else z.high+=a.duration});return z}
function computeTypeDistribution(acts){var m={};acts.forEach(function(a){var t=normalizeType(a.type);if(!m[t])m[t]=0;m[t]+=a.duration||0});return m}
function computeWorkRest(acts){var now=Date.now(),days=new Set(acts.filter((a)=>a.date&&a.date<=now).map((a)=>model.localDay(a.date,timeZone)));var active=0;for(var i=0;i<30;i++){if(days.has(model.localDay(now,timeZone,-i)))active++}return{active:active,rest:30-active,total:30}}
function computeWeeklyLoad(acts){var weeks=[0,0,0,0,0,0],now=Date.now();acts.forEach(function(a){if(!a.date)return;var d=Math.floor((now-a.date)/86400000);var w=Math.floor(d/7);if(w>=0&&w<6)weeks[5-w]+=trimpOf(a)});return weeks}
function computeStrengthStats(acts){var now=Date.now(),w=0;acts.forEach(function(a){if(!a.date)return;var d=(now-a.date)/86400000;if(d<=7&&normalizeType(a.type)==="strength")w++});return{strengthPerWeek:w}}

function renderForma(main){
  var acts=state.garminActivities||[];
  var readiness=computeReadiness(acts);
  var acwr=computeACWR(acts);
  var mono=computeMonotony(acts);
  var recent=acts.filter((a)=>a.date<=Date.now()&&a.date>=Date.now()-30*86400000);
  var zones=computeIntensityZones(recent);
  var types=computeTypeDistribution(recent);
  var wr=computeWorkRest(acts);
  var weekly=computeWeeklyLoad(acts);
  var strength=computeStrengthStats(acts);

  var statusLabel,statusColor,statusDesc;
  if(readiness.score===null){statusLabel="DATI INSUFFICIENTI";statusColor="#8fa3c4";statusDesc="Servono HRV recente, baseline personale, sonno e almeno 28 giorni di storico."}
  else{statusLabel="STIMA APOLLOFIT";statusColor="#38bdf8";statusDesc="Punteggio orientativo dalle ultime misure e dal carico registrato."}

  var h=formProgressHtml()+'<div class="dash-header" style="border-color:'+statusColor+'">';
  h+='<div class="readiness-gauge"><svg width="100%" height="100%" viewBox="0 0 180 180"><circle cx="90" cy="90" r="75" fill="none" stroke="#1a2540" stroke-width="14"/>';
  var circ=2*Math.PI*75;var offset=circ*(1-readiness.score/100);
  h+='<circle cx="90" cy="90" r="75" fill="none" stroke="'+statusColor+'" stroke-width="14" stroke-linecap="round" stroke-dasharray="'+circ+'" stroke-dashoffset="'+offset+'"/></svg>';
  h+='<div class="readiness-val" style="color:'+statusColor+'">'+(readiness.score??"—")+'</div><div class="readiness-lbl">READINESS</div></div>';
  h+='<div class="dash-badge" style="background:'+statusColor+';color:#0b1220">'+statusLabel+'</div>';
  h+='<div class="dash-desc">'+statusDesc+'</div></div>';

  var hrv=Number(state.hrv.current)||0,base=Number(state.hrv.baseline)||65;
  var hrvStatus,hrvColor,hrvPct=0;
  if(!hrv){hrvStatus="Non inserito";hrvColor="#8fa3c4"}
  else{hrvPct=Math.min(100,Math.round((hrv/base)*100));if(hrv>=base-5){hrvStatus="In equilibrio";hrvColor="#4ade80"}else if(hrv>=base-12){hrvStatus="Sotto baseline";hrvColor="#fbbf24"}else{hrvStatus="Basso";hrvColor="#f87171"}}
  var sleep=Number(state.hrv.sleep)||0;var sleepColor=sleep>=7?"#4ade80":sleep>=6?"#fbbf24":sleep>0?"#f87171":"#8fa3c4";
  var sleepStatus=!sleep?"Non inserito":sleep>=7?"Ottimo":sleep>=6?"Sufficiente":"Insufficiente";
  var acwrColor=acwr.chronic===0?"#8fa3c4":acwr.ratio<0.8?"#fbbf24":acwr.ratio<=1.3?"#4ade80":acwr.ratio<=1.5?"#fbbf24":"#f87171";
  var acwrStatus=acwr.chronic===0?"Nessun dato":acwr.ratio<0.8?"Basso":acwr.ratio<=1.3?"Ottimale":acwr.ratio<=1.5?"Alto":"Sovraccarico";
  var last=null;acts.forEach(function(a){if(!last||a.date>last.date)last=a});
  var daysSince=last?Math.round((Date.now()-last.date)/86400000):999;
  var freshColor=daysSince>7?"#fbbf24":daysSince>3?"#4ade80":daysSince>=1?"#fbbf24":"#f87171";
  var freshStatus=daysSince>7?"Fermo":daysSince>3?"Fresco":daysSince>=1?"Recente":"Oggi";

  h+='<div class="kpi-grid">';
  h+='<div class="kpi-card" style="border-color:'+hrvColor+'"><h4>HRV</h4><div class="kpi-val" style="color:'+hrvColor+'">'+(hrv||"--")+'</div><span class="kpi-status" style="background:'+hrvColor+'22;color:'+hrvColor+'">'+hrvStatus+'</span><div class="kpi-bar"><div class="kpi-bar-fill" style="width:'+hrvPct+'%;background:'+hrvColor+'"></div></div><div class="kpi-hint">Baseline '+base+' ms</div></div>';
  h+='<div class="kpi-card" style="border-color:'+sleepColor+'"><h4>Sonno</h4><div class="kpi-val" style="color:'+sleepColor+'">'+(sleep?sleep+"h":"--")+'</div><span class="kpi-status" style="background:'+sleepColor+'22;color:'+sleepColor+'">'+sleepStatus+'</span><div class="kpi-bar"><div class="kpi-bar-fill" style="width:'+Math.min(100,(sleep/8)*100)+'%;background:'+sleepColor+'"></div></div><div class="kpi-hint">Obiettivo 7-8h</div></div>';
  h+='<div class="kpi-card" style="border-color:'+acwrColor+'"><h4>ACWR</h4><div class="kpi-val" style="color:'+acwrColor+'">'+(acwr.ratio?acwr.ratio.toFixed(2):"--")+'</div><span class="kpi-status" style="background:'+acwrColor+'22;color:'+acwrColor+'">'+acwrStatus+'</span><div class="kpi-bar"><div class="kpi-bar-fill" style="width:'+Math.min(100,(acwr.ratio/2)*100)+'%;background:'+acwrColor+'"></div></div><div class="kpi-hint">Ottimale 0.8-1.3</div></div>';
  h+='<div class="kpi-card" style="border-color:'+freshColor+'"><h4>Freschezza</h4><div class="kpi-val" style="color:'+freshColor+'">'+(daysSince<100?daysSince+"g":"--")+'</div><span class="kpi-status" style="background:'+freshColor+'22;color:'+freshColor+'">'+freshStatus+'</span><div class="kpi-bar"><div class="kpi-bar-fill" style="width:'+Math.min(100,((daysSince||0)/10)*100)+'%;background:'+freshColor+'"></div></div><div class="kpi-hint">Giorni da ultimo</div></div></div>';

  if(mono.monotony>2){h+='<div class="alert-box"><strong>Monotonia alta ('+mono.monotony.toFixed(1)+')</strong>Varia di piu: 1 giorno facile ogni 2 intensi.</div>'}

  var tLabels={running:"Corsa",trail:"Trail",treadmill:"Tapis",cycling:"Bici",strength:"Forza",snowboard:"Snowboard","resort skiing":"Sci",hiking:"Trekking",walking:"Camminata",other:"Altro"};
  var tColors={running:"#38bdf8",trail:"#22d3ee",treadmill:"#0ea5e9",cycling:"#a78bfa",strength:"#f472b6",snowboard:"#fbbf24","resort skiing":"#fb923c",hiking:"#84cc16",walking:"#4ade80",other:"#8fa3c4"};
  var tKeys=Object.keys(types).filter(function(k){return types[k]>0});
  if(tKeys.length>0){
    var totalType=tKeys.reduce(function(s,k){return s+types[k]},0);
    var segs=tKeys.map(function(k){return{label:tLabels[k]||k,value:types[k],color:tColors[k]||"#8fa3c4"}});segs.sort(function(a,b){return b.value-a.value});
    var cum=0;var grad=segs.map(function(s){var st=cum,en=cum+(s.value/totalType)*100;cum=en;return s.color+' '+st+'% '+en+'%'}).join(", ");
    h+='<div class="chart-card"><h3>Distribuzione attivita (30gg)</h3><div class="pie-wrap"><div class="pie-chart" style="background:conic-gradient('+grad+')"><div class="pie-hole">'+Math.round(totalType/60)+'<small>ORE</small></div></div><div class="pie-legend">';
    segs.forEach(function(s){h+='<div class="legend-item"><span class="legend-dot" style="background:'+s.color+'"></span>'+s.label+'<span class="legend-val">'+(Math.round(s.value/60*10)/10)+'h</span></div>'});
    h+='</div></div></div>';
  }

  var totalZ=zones.low+zones.mid+zones.high;
  if(totalZ>0){
    var zSeg=[{label:"Bassa (Z1-Z2)",value:zones.low,color:"#4ade80"},{label:"Media (Z3)",value:zones.mid,color:"#fbbf24"},{label:"Alta (Z4-Z5)",value:zones.high,color:"#f87171"}].filter(function(s){return s.value>0});
    var cumZ=0;var gradZ=zSeg.map(function(s){var st=cumZ,en=cumZ+(s.value/totalZ)*100;cumZ=en;return s.color+' '+st+'% '+en+'%'}).join(", ");
    h+='<div class="chart-card"><h3>Intensita del lavoro</h3><div class="pie-wrap"><div class="pie-chart" style="background:conic-gradient('+gradZ+')"><div class="pie-hole">'+Math.round(totalZ/60)+'<small>ORE</small></div></div><div class="pie-legend">';
    zSeg.forEach(function(s){var pct=Math.round((s.value/totalZ)*100);h+='<div class="legend-item"><span class="legend-dot" style="background:'+s.color+'"></span>'+s.label+'<span class="legend-val">'+pct+'%</span></div>'});
    h+='</div></div></div>';
  }

  var wrPct=Math.round((wr.active/wr.total)*100);var gradWr='#38bdf8 0% '+wrPct+'%, #1a2540 '+wrPct+'% 100%';
  h+='<div class="chart-card"><h3>Lavoro vs Riposo (30gg)</h3><div class="pie-wrap"><div class="pie-chart" style="background:conic-gradient('+gradWr+')"><div class="pie-hole">'+wr.active+'<small>ATTIVI</small></div></div><div class="pie-legend">';
  h+='<div class="legend-item"><span class="legend-dot" style="background:#38bdf8"></span>Attivi<span class="legend-val">'+wr.active+'</span></div>';
  h+='<div class="legend-item"><span class="legend-dot" style="background:#1a2540"></span>Riposo<span class="legend-val">'+wr.rest+'</span></div></div></div></div>';

  if(weekly.some(function(w){return w>0})){
    var maxW=Math.max.apply(null,weekly);var labels=["5w fa","4w fa","3w fa","2w fa","1w fa","Questa"];
    h+='<div class="chart-card"><h3>Carico ultime 6 settimane</h3><div class="bar-chart">';
    for(var i=0;i<6;i++){var hPct=maxW>0?(weekly[i]/maxW)*100:0;var col=weekly[i]>maxW*0.7?"#f87171":weekly[i]>0?"#38bdf8":"#24314e";h+='<div class="bar-col"><div class="bar-val" style="color:'+col+'">'+Math.round(weekly[i])+'</div><div class="bar" style="height:'+hPct+'%;background:'+col+'"></div><div class="bar-lbl">'+labels[i]+'</div></div>'}
    h+='</div></div>';
  }

  h+='<div class="card-box"><h3>Aggiorna HRV / RHR / Sonno</h3><div class="grid-3">';
  h+='<div class="field"><label>HRV (ms)</label><input type="number" id="in-hrv" value="'+(hrv||"")+'" /></div>';
  h+='<div class="field"><label>FC riposo</label><input type="number" id="in-rhr" value="'+(Number(state.hrv.rhr)||"")+'" /></div>';
  h+='<div class="field"><label>Sonno (h)</label><input type="number" step="0.5" id="in-sleep" value="'+(sleep||"")+'" /></div></div>';
  h+='<div class="grid-2"><div class="field"><label>Baseline HRV</label><input type="number" id="in-baseline" value="'+base+'" /></div>';
  h+='<div class="field"><label>FC max</label><input type="number" id="in-maxhr" value="'+(Number(state.userSettings.maxHR)||190)+'" /></div></div>';
  h+='<button class="btn primary" onclick="saveHRV()">Salva</button></div>';

  if(acts.length>0){
    h+='<div class="card-box"><h3>Attivita ('+acts.length+')</h3><div class="table-scroll"><table class="act-table"><thead><tr><th>Data</th><th>Tipo</th><th>Dur</th><th>FC</th><th>Kcal</th><th>Verdetto</th></tr></thead><tbody>';
    acts.slice().sort(function(a,b){return(b.date||0)-(a.date||0)}).slice(0,20).forEach(function(a){var an=analyzeActivity(a);var ds=a.date?new Date(a.date).toLocaleDateString("it-IT"):"--";var vl=an.overall==="above"?"Sopra":an.overall==="below"?"Sotto":"In linea";h+='<tr><td>'+ds+'</td><td><span class="badge-type">'+(an.range.label||"Altro")+'</span></td><td>'+(a.duration?Math.round(a.duration)+"m":"-")+'</td><td>'+(a.avgHR?Math.round(a.avgHR):"-")+'</td><td>'+(a.calories?Math.round(a.calories):"-")+'</td><td><span class="verdict '+an.overall+'">'+vl+'</span></td></tr>'});
    h+='</tbody></table></div></div>';
  }
  main.innerHTML=h;
}

var EXPECTED_RANGES={running:{dur:[15,90],hr:[110,175],cal:[100,700],label:"Corsa"},trail:{dur:[25,180],hr:[120,175],cal:[200,1200],label:"Trail"},treadmill:{dur:[15,60],hr:[110,175],cal:[100,600],label:"Tapis"},cycling:{dur:[20,120],hr:[100,160],cal:[150,800],label:"Bici"},strength:{dur:[25,60],hr:[90,145],cal:[150,500],label:"Forza"},snowboard:{dur:[120,400],hr:[90,155],cal:[400,1800],label:"Snowboard"},"resort skiing":{dur:[120,400],hr:[90,155],cal:[400,1800],label:"Sci"},hiking:{dur:[45,300],hr:[95,150],cal:[200,1000],label:"Trekking"},walking:{dur:[15,120],hr:[70,120],cal:[50,400],label:"Camminata"},other:{dur:[15,120],hr:[80,170],cal:[100,600],label:"Altro"}};
function normalizeType(t){if(!t)return"other";var s=String(t).toLowerCase();if(s.indexOf("snowboard")!==-1)return"snowboard";if(s.indexOf("snow")!==-1||s.indexOf("ski")!==-1)return"resort skiing";if(s.indexOf("trail")!==-1)return"trail";if(s.indexOf("treadmill")!==-1)return"treadmill";if(s.indexOf("cycling")!==-1||s.indexOf("bike")!==-1)return"cycling";if(s.indexOf("strength")!==-1||s.indexOf("weight")!==-1)return"strength";if(s.indexOf("run")!==-1)return"running";if(s.indexOf("hik")!==-1)return"hiking";if(s.indexOf("walk")!==-1)return"walking";return"other"}
function rateValue(v,r){if(v<=0)return"unknown";if(v<r[0])return"below";if(v>r[1])return"above";return"inline"}
function analyzeActivity(a){var range=EXPECTED_RANGES[normalizeType(a.type)]||EXPECTED_RANGES.other;var sc=[rateValue(a.duration,range.dur),rateValue(a.avgHR,range.hr),rateValue(a.calories,range.cal)].filter(function(s){return s!=="unknown"});var ab=sc.filter(function(s){return s==="above"}).length,be=sc.filter(function(s){return s==="below"}).length,inl=sc.filter(function(s){return s==="inline"}).length;var o="inline";if(ab>be&&ab>=inl)o="above";else if(be>ab&&be>=inl)o="below";return{overall:o,range:range}}

function generateAdvice(){
  var report=[];
  var readiness=computeReadiness(state.garminActivities);
  if(readiness.score===null)report.push({level:"med",icon:"",title:"Dati di recupero incompleti",body:"Apri Recupero per vedere le misure già disponibili."});
  if(state.garminStatus?.last_error)report.push({level:"med",icon:"",title:"Garmin da verificare",body:"Apri Dati per vedere l’esito dell’ultimo aggiornamento."});
  return report;
}
function chatMessageHtml(message) {
  const role=message.role==="coach"?"coach":message.role==="user"?"user":"system";
  const source=message.source==="workers-ai"?"Risposta AI · Cloudflare":message.source==="local"?"Riepilogo automatico sul telefono":"";
  const rows=Array.isArray(message.dataSources)?message.dataSources:[];
  return '<div class="chat-msg '+role+'">'+(source?'<strong class="coach-answer-source">'+source+'</strong>':'')+escapeHtml(message.text)+
    (source?'<details class="coach-data-sources"><summary>'+(message.source==="workers-ai"?'Dati allegati alla domanda':'Dati disponibili per il riepilogo')+'</summary>'+
      (rows.length?'<ul>'+rows.map(item=>'<li>'+escapeHtml(item)+'</li>').join('')+'</ul>':'<p>Nessun dato Garmin o storico allegato.</p>')+'</details>':'')+'</div>';
}

function renderCoach(main){
  var acts=state.garminActivities||[];
  var advices=generateAdvice();
  var weekly=computeWeeklyLoad(acts);
  var h=coachChatHtml()+'<details class="card-box coach-analysis"><summary>Carichi e recupero</summary><div class="chart-card"><h3>Carichi delle ultime 6 settimane</h3>';
  if(weekly.some(function(w){return w>0})){
    var maxW=Math.max.apply(null,weekly);var labels=["5w fa","4w fa","3w fa","2w fa","1w fa","Questa"];
    h+='<div class="bar-chart" style="height:140px">';
    for(var i=0;i<6;i++){var hPct=maxW>0?(weekly[i]/maxW)*100:0;var col=weekly[i]>maxW*0.7?"#f87171":weekly[i]>0?"#38bdf8":"#24314e";h+='<div class="bar-col"><div class="bar-val" style="color:'+col+'">'+Math.round(weekly[i])+'</div><div class="bar" style="height:'+hPct+'%;background:'+col+'"></div><div class="bar-lbl">'+labels[i]+'</div></div>'}
    h+='</div>';
  }else{h+='<p style="font-size:13px;color:#8fa3c4">Nessun dato ancora. Sincronizza Garmin o importa CSV.</p>'}
  h+='</div>';

  h+='<div class="chart-card"><h3>📅 Ultimi 30 giorni</h3>';
  var now=Date.now(),dayLoads={};
  acts.forEach(function(a){if(!a.date)return;var d=new Date(a.date);d.setHours(0,0,0,0);var k=d.toISOString().slice(0,10);dayLoads[k]=(dayLoads[k]||0)+trimpOf(a)});
  var maxDay=0;for(var k in dayLoads){if(dayLoads[k]>maxDay)maxDay=dayLoads[k]}
  h+='<div class="calendar">';
  ["L","M","M","G","V","S","D"].forEach(function(d){h+='<div style="font-size:10px;color:#8fa3c4;text-align:center;font-weight:700">'+d+'</div>'});
  var startDay=new Date(now-29*86400000);startDay.setHours(0,0,0,0);
  var startDow=(startDay.getDay()+6)%7;
  for(var i=0;i<startDow;i++){h+='<div class="cal-day" style="opacity:0"></div>'}
  for(var i=0;i<30;i++){
    var d=new Date(startDay.getTime()+i*86400000);
    var kk=d.toISOString().slice(0,10);
    var load=dayLoads[kk]||0;
    var lvl=0;
    if(load>0){lvl=1;if(load>maxDay*0.25)lvl=2;if(load>maxDay*0.5)lvl=3;if(load>maxDay*0.75)lvl=4}
    var isToday=(kk===new Date().toISOString().slice(0,10))?"today":"";
    h+='<div class="cal-day l'+lvl+' '+isToday+'" title="'+kk+': '+Math.round(load)+' TRIMP"></div>';
  }
  h+='</div>';
  h+='<div class="cal-legend"><span style="background:#0e1626"></span><span style="background:#0e4429"></span><span style="background:#006d32"></span><span style="background:#26a641"></span><span style="background:#39d353"></span><span style="margin-left:6px">Meno → piu carico</span></div>';
  h+='</div>';

  if(state.history && state.history.length>0){
    h+='<div class="card-box"><h3>📝 Sedute registrate</h3>';
    state.history.slice(0,15).forEach(function(s){
      var d=s.date?new Date(s.date).toLocaleDateString("it-IT"):"-";
      var pct=s.totalSets>0?Math.round((s.doneSets/s.totalSets)*100):0;
    h+='<div class="stat-row"><span class="k">'+escapeHtml(d+' · '+s.title)+'</span><span class="v">'+Number(s.doneSets)+'/'+Number(s.totalSets)+' ('+pct+'%)</span></div>';
    });
    h+='</div>';
  }

  h+='<div style="margin-top:14px"><h3 style="margin:0 0 10px;font-size:16px;padding-left:4px">🧠 Consigli del coach</h3>';
  if(advices.length===0){h+='<div class="coach-card ok"><h4><span class="coach-icon">✅</span>Tutto in ordine</h4><p>Nessun alert. Continua cosi.</p></div>'}
  advices.forEach(function(a){h+='<div class="coach-card '+(a.level==="high"?"high":a.level==="ok"?"ok":"med")+'"><h4><span class="coach-icon">'+a.icon+'</span>'+a.title+'</h4><p>'+a.body+'</p></div>'});
  h+='</div>';

  main.innerHTML=h+'</details>';
  setTimeout(function(){var cb=document.getElementById("chat-box");if(cb)cb.scrollTop=cb.scrollHeight},50);
}

function askSuggested(q){document.getElementById("chat-input").value=q;askCoach()}

var coachRequest;
async function askCoach(){
  const input=document.getElementById("chat-input"), question=input?.value.trim();
  if(!question||!currentUser||coachRequest)return;
  const accountState=state;
  const share=document.getElementById("coach-share-data").checked;
  const context=share?coachContext(question):null;
  const history=share?state.chat.filter(message=>message.role==="user"||message.role==="coach").slice(-4)
    .map(message=>({role:message.role,text:message.text.slice(0,600)})):[];
  const refresh=(loading=false)=>{
    const box=document.getElementById("chat-box"),button=document.getElementById("coach-send");
    if(button)button.disabled=loading;
    if(!box)return;
    box.innerHTML=state.chat.map(chatMessageHtml).join("")+(loading?'<div class="chat-msg system">Coach in risposta…</div>':'');
    box.scrollTop=box.scrollHeight;
  };
  state.chat=state.chat.slice(-28).concat({role:"user",text:question});
  input.value="";
  saveLocal();
  refresh(true);
  coachRequest=(async()=>{
    let answer,role="coach",limitReached=false,source,dataSources=[];
    try{
      if(!navigator.onLine)throw new Error();
      const session=(await sb.auth.getSession()).data.session;
      if(!session||state!==accountState)throw new Error();
      const response=await fetch("/coach-chat",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+session.access_token},
        body:JSON.stringify({question,context,history}),signal:AbortSignal.timeout(25000)});
      limitReached=response.status===429;
      const data=await response.json();
      if(!response.ok||!data.answer)throw new Error();
      answer=data.answer;
      if(data.source==="workers-ai"){
        source="workers-ai";
        if(data.contextIncluded)dataSources=coachSourceSummary(context);
      }
    }catch{
      role="system";
      source="local";
      dataSources=coachSourceSummary(context);
      answer=(limitReached?"Limite gratuito del Coach raggiunto. Riprova più tardi.\n":navigator.onLine?"Coach AI non disponibile.\n":"Sei offline.\n")+coachLocalSummary(context,question);
    }
    if(state!==accountState)return;
    state.chat.push({role,text:answer,source,dataSources});
    saveLocal();
    refresh();
  })().finally(()=>{coachRequest=null;});
  return coachRequest;
}

async function saveHRV(){
  var hrv=parseFloat(document.getElementById("in-hrv").value)||0;
  var rhr=parseFloat(document.getElementById("in-rhr").value)||0;
  var sleep=parseFloat(document.getElementById("in-sleep").value)||0;
  var base=parseFloat(document.getElementById("in-baseline").value)||65;
  var maxhr=parseFloat(document.getElementById("in-maxhr").value)||190;
  state.hrv.current=hrv;state.hrv.rhr=rhr;state.hrv.sleep=sleep;state.hrv.baseline=base;state.userSettings.maxHR=maxhr;
  saveLocal();
  if(sb&&currentUser){
    try{var today=new Date().toISOString().slice(0,10);
      await sb.from("health_metrics").upsert({user_id:currentUser.id,log_date:today,hrv:hrv||null,resting_hr:rhr||null,sleep_hours:sleep||null},{onConflict:"user_id,log_date"});
      await sb.from("profiles").upsert({id:currentUser.id,hrv_baseline:base,max_hr:maxhr},{onConflict:"id"});
    }catch(e){}
  }
  renderMain();alert("Salvato!");
}

function detectSep(l){var c=(l.match(/,/g)||[]).length,s=(l.match(/;/g)||[]).length;return s>c?";":","}
function parseCSVLine(l,sep){var r=[],cur="",q=false;for(var i=0;i<l.length;i++){var c=l[i];if(c==='"'){if(q&&l[i+1]==='"'){cur+='"';i++}else q=!q}else if(c===sep&&!q){r.push(cur.trim());cur=""}else cur+=c}r.push(cur.trim());return r}
function findCol(h,k){for(var i=0;i<h.length;i++){var hh=h[i].toLowerCase();for(var j=0;j<k.length;j++)if(hh.indexOf(k[j])!==-1)return i}return -1}
function parseDur(s){if(!s)return 0;var x=String(s).replace(/["']/g,"").trim(),p=x.split(":");if(p.length===3)return parseInt(p[0])*60+parseInt(p[1])+parseInt(p[2])/60;if(p.length===2)return parseInt(p[0])+parseInt(p[1])/60;return parseFloat(x)||0}
function parseNum(s){if(s===undefined||s===null||s==="")return 0;var x=String(s).replace(/["']/g,"").replace(",",".").trim();return parseFloat(x)||0}
function parseDateStr(s){if(!s)return null;var x=String(s).replace(/["']/g,"").trim(),d=new Date(x);if(!isNaN(d.getTime()))return d;var p=x.split(/[\sT]/)[0].split(/[-\/]/);if(p.length===3){var y=parseInt(p[0]),m=parseInt(p[1]),dd=parseInt(p[2]);if(p[0].length===4)d=new Date(y,m-1,dd);else d=new Date(dd,m-1,y);if(!isNaN(d.getTime()))return d}return null}
function parseGarminCSV(text){text=text.replace(/^\uFEFF/,"");var lines=text.split(/\r?\n/).filter(function(l){return l.trim()!==""});if(lines.length<2)return{activities:[],error:"Corto"};var sep=detectSep(lines[0]),headers=parseCSVLine(lines[0],sep).map(function(h){return h.replace(/^"|"$/g,"").trim()});var iT=findCol(headers,["activity type","tipo di attivita","sport"]),iD=findCol(headers,["date","data"]),iTi=findCol(headers,["title","titolo"]),iDur=findCol(headers,["time","tempo","durata","elapsed"]),iHR=findCol(headers,["avg hr","fc media","heart rate"]),iCal=findCol(headers,["calories","calorie","kcal"]);if(iT<0&&iTi<0&&iD<0)return{activities:[],error:"Colonne"};var acts=[];for(var i=1;i<lines.length;i++){var cols=parseCSVLine(lines[i],sep);if(cols.length<headers.length-2)continue;var dt=parseDateStr(iD>=0?cols[iD]:"");if(!dt)continue;acts.push({type:(iT>=0?cols[iT]:(iTi>=0?cols[iTi]:"other")).replace(/^"|"$/g,""),date:dt.getTime(),duration:parseDur(iDur>=0?cols[iDur]:""),avgHR:parseNum(iHR>=0?cols[iHR]:""),calories:parseNum(iCal>=0?cols[iCal]:"")})}return{activities:acts,error:null}}

async function parseFiles(){
  var input=document.getElementById("file-input"),result=document.getElementById("import-result");
  if(!input.files||input.files.length===0){if(result){result.textContent="Nessun file.";result.className="status-line warn"}return}
  if(result){result.textContent="Analisi...";result.className="status-line warn"}
  var reader=new FileReader();
  reader.onload=async function(e){
    try{var parsed=parseGarminCSV(e.target.result);if(parsed.error){if(result){result.textContent="Errore: "+parsed.error;result.className="status-line err"}return}if(parsed.activities.length===0){if(result){result.textContent="Nessuna attivita.";result.className="status-line err"}return}
    if(!sb||!currentUser)return;
    var rows=parsed.activities.map(function(a){return{user_id:currentUser.id,activity_date:new Date(a.date).toISOString(),activity_type:a.type,duration:a.duration,avg_hr:a.avgHR,calories:a.calories}});
    var {data:existing,error:readError}=await sb.from("activities").select("activity_date,activity_type").eq("user_id",currentUser.id).limit(1000);
    if(readError){result.textContent="Lettura attività non riuscita";return}
    var seen=new Set(existing.map((a)=>Date.parse(a.activity_date)+"|"+a.activity_type));
    rows=rows.filter((row)=>{var key=Date.parse(row.activity_date)+"|"+row.activity_type;if(seen.has(key))return false;seen.add(key);return true});
    if(rows.length){
      var ir=await sb.from("activities").insert(rows);
      if(ir.error){result.textContent="Import non riuscito: "+ir.error.message;result.className="status-line err";return}
    }
    await loadAllDataFromSupabase();
    if(result){result.textContent="Importate "+rows.length+" attività.";result.className="status-line ok"}
    }catch(err){if(result){result.textContent="Err: "+err.message;result.className="status-line err"}}
  };
  reader.readAsText(input.files[0]);
}

function todayKey(){return model.localDay(Date.now(),timeZone)}
function toggleSkip(id){markWorkoutStart();state.skipped[id]=!state.skipped[id];saveLocal();renderMain()}
function toggleCheck(id){state.checks[id]=!state.checks[id];saveLocal();renderMain()}
function setLoad(id,v){markWorkoutStart();state.loads[id]=v;saveLocal()}
function toggleTech(id){var el=document.getElementById("tech-"+id);if(el)el.classList.toggle("show")}
function toggleMuscles(id){var el=document.getElementById("muscles-"+id);if(el)el.classList.toggle("show")}
function manualTimer(s){if(s>0)startTimer(s)}

var timerInterval=null,timerEnd=0,timerMode="";
function stopTimer(){
  clearInterval(timerInterval);timerInterval=null;timerEnd=0;timerMode="";
  document.getElementById("timer").className="";
}
function setExecutionSeconds(key,value){
  state.executionSeconds[key]=value;
  saveLocal();
}
function startExecutionTimer(key,mode="Esecuzione"){
  var input=document.getElementById("execution-"+key);
  if(!input||!input.reportValidity())return;
  var seconds=input.valueAsNumber;
  if(Number.isSafeInteger(seconds)&&seconds>0)startTimer(seconds,mode);
}
function startTimer(s,mode="Recupero"){
  if(timerInterval&&timerMode==="Esecuzione"&&mode==="Recupero")return;
  stopTimer();
  timerMode=mode;timerEnd=Date.now()+s*1000;document.getElementById("timer").className="show active";
  updateTimer();timerInterval=setInterval(updateTimer,200);
}
function updateTimer(){
  var el=document.getElementById("timer"), label=document.getElementById("timer-label"),s=model.timerRemaining(timerEnd);
  if(s>0){
    label.textContent=timerMode+" · "+Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
    return;
  }
  clearInterval(timerInterval);timerInterval=null;
  el.className="show done";label.textContent=timerMode==="Esecuzione"?"Esecuzione terminata":"Recupero terminato";
  beep();if(navigator.vibrate)navigator.vibrate([200,100,200]);
  var ended=timerEnd;setTimeout(function(){if(ended===timerEnd)stopTimer()},4000);
}
var audioCtx=null;
function beep(){try{if(!audioCtx)audioCtx=new(window.AudioContext||window.webkitAudioContext)();var o=audioCtx.createOscillator(),g=audioCtx.createGain();o.frequency.value=880;o.type="sine";o.connect(g);g.connect(audioCtx.destination);g.gain.setValueAtTime(0.3,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(0.001,audioCtx.currentTime+0.4);o.start(audioCtx.currentTime);o.stop(audioCtx.currentTime+0.5)}catch(e){}}

document.addEventListener("DOMContentLoaded",function(){
  bootstrap().catch((error)=>{document.body.textContent="ApolloFit non si è avviata. "+error.message});
  if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js").catch(()=>{});
});
window.addEventListener("online",refreshAppData);
window.addEventListener("offline",()=>{if(currentUser)setStatus("Offline")});
document.addEventListener("visibilitychange",()=>{
  if(document.visibilityState!=="visible")return;
  if(timerInterval)updateTimer();
  if(["data","recupero","cronologia","forma","food","guided-training"].includes(state.currentTab)||currentExtraBlock()||state.pending.length||
    Object.keys(state.guidedPractice.pending).length||
    state.nutritionPending?.profile||Object.keys(state.nutritionPending?.meals||{}).length)refreshAppData();
});
document.addEventListener("touchstart",function ua(){if(!audioCtx){try{audioCtx=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}},{once:true});
