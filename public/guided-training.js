const GUIDED_TRAINING_LABEL = "SKILLS";

const GUIDED_TRAINING = [
  {
    id: "mobility", title: "Mobilità per surf e vita quotidiana", duration: "8–10 min", equipment: "Tappetino",
    goal: "Muovere meglio torace e spalle dopo l’ufficio e prima di salire sulla tavola.",
    video: {id: "AfjJRmOuzww", author: "Jared De Thierry · Coach JDT", cue: "Osserva come muove torace e spalle nella selezione per surfisti."},
    exercises: [
      {name: "Gatto e mucca", dose: "2 serie da 6 movimenti lenti", seconds: 30,
        technique: "In quadrupedia alterna una flessione e un’estensione comode della schiena.",
        muscles: "Muscoli lungo la colonna e addominali.", breathing: "Espira quando arrotondi, inspira quando riapri.",
        tip: "Inizia con un movimento piccolo e distribuiscilo lungo la schiena."},
      {name: "Rotazione toracica sul fianco", dose: "2 serie da 5 per lato", seconds: 25, perSide: true,
        technique: "Sul fianco, con ginocchia piegate e sovrapposte, apri il braccio superiore e seguilo con lo sguardo.",
        muscles: "Obliqui e muscoli della parte alta della schiena.", breathing: "Espira mentre apri il braccio.",
        tip: "Se il ginocchio superiore si stacca, riduci l’ampiezza."},
    ],
  },
  {
    id: "strength", title: "Forza per la tavola", duration: "12–18 min", equipment: "Piano stabile, zaino leggero facoltativo",
    goal: "Allenare gambe, spinta e tirata con movimenti controllati e senza macchinari.",
    video: {id: "gX88RvcU9w0", author: "Jared De Thierry · Coach JDT", cue: "Riferimento per squat, spinta e tirata. Qui trovi versioni di ingresso con meno carico e appoggi stabili."},
    exercises: [
      {name: "Squat a corpo libero", dose: "2 serie da 6–8 ripetizioni", seconds: 45,
        technique: "Tieni tutto il piede a terra, piega anche e ginocchia e risali spingendo il pavimento.",
        muscles: "Quadricipiti, glutei e addominali.", breathing: "Inspira in discesa, espira in risalita.",
        tip: "Puoi usare una sedia stabile come riferimento per la profondità."},
      {name: "Piegamenti inclinati", dose: "2 serie da 5–8 ripetizioni", seconds: 45,
        technique: "Appoggia le mani su un ripiano stabile, mantieni il corpo allineato e avvicina il petto.",
        muscles: "Pettorali, tricipiti e parte anteriore delle spalle.", breathing: "Inspira in discesa, espira mentre spingi.",
        tip: "Usa una parete se preferisci partire con meno carico su braccia e polsi."},
      {name: "Rematore con zaino", dose: "2 serie da 6–8 per lato", seconds: 30, perSide: true,
        technique: "Con una mano appoggiata a un piano stabile, porta l’altro gomito verso il fianco.",
        muscles: "Dorsali, parte centrale della schiena e bicipiti.", breathing: "Espira quando tiri, inspira mentre abbassi.",
        tip: "Parti con uno zaino leggero e tieni il bacino fermo."},
    ],
  },
  {
    id: "board", title: "Appoggi e reattività", duration: "8–12 min", equipment: "Pavimento stabile e spazio ai lati",
    goal: "Spostare il peso in modo controllato e ritrovare l’equilibrio quando cambi direzione.",
    video: {id: "gX88RvcU9w0", author: "Jared De Thierry · Coach JDT", cue: "Usa l’affondo laterale del video come riferimento. La variante con passo e arresto è un adattamento ApolloFit."},
    exercises: [
      {name: "Affondo laterale assistito", dose: "2 serie da 5 per lato", seconds: 30, perSide: true,
        technique: "Fai un passo corto di lato, porta indietro l’anca e spingi con il piede per tornare al centro.",
        muscles: "Glutei, quadricipiti e adduttori.", breathing: "Inspira in discesa, espira al ritorno.",
        tip: "Puoi tenerti a un supporto stabile. Riduci il passo se perdi l’appoggio del piede."},
      {name: "Passo laterale e arresto", dose: "2 serie da 4 passi per lato", seconds: 25,
        technique: "Fai un passo laterale, assorbi con anca e ginocchio e resta fermo un istante prima di rientrare.",
        muscles: "Gluteo medio, quadricipiti, polpacci e addominali.", breathing: "Espira nell’arresto e riprendi fiato prima del passo successivo.",
        tip: "Parti senza salto. Aumenta la velocità del passo quando l’arresto è stabile."},
    ],
  },
  {
    id: "handstand", title: "Verticale e controllo del corpo", duration: "8–12 min", equipment: "Parete libera e pavimento stabile",
    goal: "Preparare polsi, spalle e tronco per la verticale a partire dagli appoggi a terra.",
    video: {id: "Y3FSeSecjKA", start: 80, author: "Ryan Hurst · GMB Fitness", cue: "Il video parte dalla preparazione dei polsi. Le prime prove della scheda si fanno con i piedi a terra."},
    exercises: [
      {name: "Carico graduale sui polsi", dose: "2 serie da 6 spostamenti piccoli", seconds: 25,
        technique: "In quadrupedia apri le dita e sposta le spalle leggermente avanti e indietro.",
        muscles: "Avambracci e stabilizzatori delle spalle.", breathing: "Respira con ritmo regolare.",
        tip: "Mantieni il carico leggero e interrompi se senti dolore."},
      {name: "Posizione raccolta a terra", dose: "2 tenute da 10–15 secondi", seconds: 10,
        technique: "Supino, piega le gambe e avvicina delicatamente le costole al bacino. Tieni i piedi a terra se serve.",
        muscles: "Addominali e flessori dell’anca.", breathing: "Espira per trovare la posizione, poi respira normalmente.",
        tip: "Se la schiena si inarca, riporta i piedi a terra."},
      {name: "Spinta al muro con piedi a terra", dose: "2 tenute da 10–15 secondi", seconds: 10,
        technique: "Mani alla parete, braccia distese e piedi saldi. Fai un passo indietro e spingi la parete mantenendo il tronco stabile.",
        muscles: "Spalle, dentato anteriore, tricipiti e addominali.", breathing: "Espira mentre ti sistemi, poi respira senza trattenere il fiato.",
        tip: "Resta a questa variante finché l’appoggio è comodo. Prima di praticare una verticale assistita impara una discesa controllata, idealmente con un istruttore."},
    ],
  },
];

let syncingGuidedProgress;
let guidedSyncMessage = "";

function restoreGuidedProgress() {
  const practice=state.guidedPractice;
  if(!practice.steps)return;
  practice.progress={};
  practice.pending={};
  for(const block of GUIDED_TRAINING){
    const index=practice.steps[block.id];
    if(!Number.isInteger(index)||index<1||index>block.exercises.length)continue;
    const entry={block_id:block.id,exercise_index:index,completed:index===block.exercises.length,
      changed_at:"1970-01-01T00:00:00.000Z",event_id:crypto.randomUUID()};
    practice.progress[block.id]=entry;
    practice.pending[block.id]=entry;
  }
  delete practice.steps;
  saveLocal();
}

function mergeGuidedProgress(practice,row) {
  const block=GUIDED_TRAINING.find(item=>item.id===row.block_id);
  if(!block)return;
  const local=practice.progress[block.id];
  const localTime=Date.parse(local?.changed_at??"");
  const remoteTime=Date.parse(row.changed_at);
  const newest=!local||remoteTime>localTime||(remoteTime===localTime&&row.event_id>local.event_id)?row:local;
  practice.progress[block.id]={...newest,completed:Boolean(local?.completed||row.completed)};
}

function recordGuidedProgress(block,index) {
  const practice=state.guidedPractice;
  const previous=practice.progress[block.id];
  const time=Math.max(Date.now(),(Date.parse(previous?.changed_at??"")||0)+1);
  const row={block_id:block.id,exercise_index:index,completed:Boolean(previous?.completed||index===block.exercises.length),
    changed_at:new Date(time).toISOString(),event_id:crypto.randomUUID()};
  practice.progress[block.id]=row;
  practice.pending[block.id]=row;
}

function guidedProgressStatus() {
  if(Object.keys(state.guidedPractice.pending).length){
    return navigator.onLine?(guidedSyncMessage||"Sincronizzazione in corso…"):"Salvato su questo dispositivo. In attesa di connessione.";
  }
  return guidedSyncMessage;
}

function syncGuidedProgress() {
  if(syncingGuidedProgress)return syncingGuidedProgress;
  if(!currentUser||!navigator.onLine)return;
  const account=currentUser.id, practice=state.guidedPractice;
  const stillCurrent=()=>currentUser?.id===account&&state.guidedPractice===practice;
  const publishStatus=()=>{
    const status=document.getElementById("guided-sync-status");
    if(status)status.textContent=guidedProgressStatus();
  };
  guidedSyncMessage="";
  publishStatus();
  let success=false;
  syncingGuidedProgress=(async()=>{
    let writeFailed=false;
    for(const [id,row] of Object.entries(practice.pending)){
      const {data,error}=await sb.rpc("save_skills_progress",{
        p_block_id:id,p_exercise_index:row.exercise_index,p_completed:row.completed,
        p_changed_at:row.changed_at,p_event_id:row.event_id,
      });
      if(!stillCurrent())return;
      if(error||!data){writeFailed=true;continue;}
      if(practice.pending[id]?.event_id===row.event_id)delete practice.pending[id];
      mergeGuidedProgress(practice,data);
      saveLocal();
    }
    const {data,error}=await sb.from("skills_progress").select("block_id,exercise_index,completed,changed_at,event_id").eq("user_id",account);
    if(!stillCurrent())return;
    if(error)throw error;
    for(const row of data??[])mergeGuidedProgress(practice,row);
    saveLocal();
    success=!writeFailed;
    guidedSyncMessage=success?"Progressi sincronizzati.":"Progressi salvati qui. La sincronizzazione verrà riprovata.";
    if(state.currentTab==="guided-training"&&!practice.active){
      const main=document.getElementById("main");
      if(main&&!main.contains(document.activeElement))renderGuidedTraining(main);
    }
  })().catch(()=>{
    if(stillCurrent())guidedSyncMessage="Sincronizzazione non disponibile. Riprova quando torna la connessione.";
  }).finally(()=>{
    syncingGuidedProgress=null;
    if(!stillCurrent())return;
    if(success&&Object.keys(practice.pending).length)return syncGuidedProgress();
    publishStatus();
  });
  return syncingGuidedProgress;
}

function renderGuidedTraining(main) {
  const practice=state.guidedPractice;
  const block=GUIDED_TRAINING.find(item=>item.id===practice.active);
  const status='<p id="guided-sync-status" class="guided-meta" role="status">'+escapeHtml(guidedProgressStatus())+'</p>';
  if(!block){
    main.innerHTML='<header class="home-heading"><h2>Forza, mobilità e verticale</h2><p>Scegli un blocco da svolgere quando vuoi.</p></header>'+status+
      '<div class="guided-grid">'+GUIDED_TRAINING.map(item=>{
        const progress=practice.progress[item.id];
        const step=progress?.exercise_index??0;
        const resume=progress&&step<item.exercises.length;
        return '<article class="card-box guided-block"><h3>'+item.title+'</h3><p>'+item.goal+'</p>'+
          '<p class="guided-meta">'+item.duration+' · '+item.equipment+'</p>'+
          (progress?.completed?'<p class="guided-meta">✓ Già completato</p>':'')+
          '<button type="button" class="btn primary" onclick="openGuidedBlock(\''+item.id+'\')">'+
          (resume?'Riprendi da '+(step+1):step===item.exercises.length?'Ripeti blocco':'Apri blocco')+
          '<span class="guided-sr"> '+item.title+'</span></button></article>';
      }).join('')+'</div>';
    return;
  }

  const index=practice.progress[block.id]?.exercise_index??0;
  const exercise=block.exercises[index];
  const back='<button type="button" class="btn" onclick="openGuidedBlock()">‹ Tutti i blocchi</button>';
  if(!exercise){
    main.innerHTML=back+'<header class="home-heading guided-heading"><h2>Blocco completato</h2><p>'+block.title+'</p></header>'+status+
      '<button type="button" class="btn primary" onclick="openGuidedBlock(\''+block.id+'\')">Ripeti blocco</button>';
    return;
  }

  const guidance=[["Tecnica",exercise.technique],["Muscoli",exercise.muscles],["Respirazione",exercise.breathing],["Consigli",exercise.tip]];
  const key='guided-'+block.id+'-'+index;
  main.innerHTML=back+'<header class="home-heading guided-heading"><h2>'+block.title+'</h2><p>'+block.equipment+'</p></header>'+status+
    guidedVideoHtml(block.video)+
    '<article class="card-box guided-block guided-step"><p class="guided-meta">Esercizio '+(index+1)+' di '+block.exercises.length+'</p>'+
    '<h3>'+exercise.name+'</h3><p>'+exercise.dose+'</p><dl class="guide-content">'+
    guidance.map(([label,content])=>'<dt>'+label+'</dt><dd>'+content+'</dd>').join('')+'</dl>'+
    executionTimerHtml(exercise.seconds+'s'+(exercise.perSide?'/lato':''),key)+
    '<div class="guided-actions">'+(index>0?'<button type="button" class="btn" onclick="advanceGuidedExercise('+index+',-1)">Indietro</button>':'')+
    '<button type="button" class="btn primary" onclick="advanceGuidedExercise('+index+',1)">'+
    (index+1===block.exercises.length?'Completa blocco':'Fine esercizio · Successivo')+'</button></div></article>';
}

function guidedVideoHtml(video) {
  const watch='https://www.youtube.com/watch?v='+video.id+(video.start?'&amp;t='+video.start+'s':'');
  return '<details class="exercise-guide guided-video" ontoggle="loadGuidedVideo(this)" data-video="'+video.id+'" data-start="'+(video.start??0)+'">'+
    '<summary>Video guida · '+video.author+'</summary><div class="guide-content">'+
    '<p>'+video.cue+'</p><div class="guided-player"></div><a href="'+watch+'" target="_blank" rel="noopener noreferrer">Apri su YouTube</a></div></details>';
}

function loadGuidedVideo(details) {
  const player=details.querySelector('.guided-player');
  if(!details.open){player.replaceChildren();return;}
  if(player.firstElementChild)return;
  const video=GUIDED_TRAINING.find(block=>block.video.id===details.dataset.video&&String(block.video.start??0)===details.dataset.start)?.video;
  if(!video)return;
  const iframe=document.createElement('iframe');
  iframe.title='Video guida di '+video.author;
  iframe.referrerPolicy='strict-origin-when-cross-origin';
  iframe.allowFullscreen=true;
  iframe.src='https://www.youtube-nocookie.com/embed/'+video.id+'?playsinline=1'+(video.start?'&start='+video.start:'');
  player.append(iframe);
}

function openGuidedBlock(id=null) {
  const practice=state.guidedPractice;
  const block=GUIDED_TRAINING.find(item=>item.id===id);
  if(block&&practice.progress[id]?.exercise_index===block.exercises.length)recordGuidedProgress(block,0);
  practice.active=block?.id??null;
  showGuidedStep();
}

function advanceGuidedExercise(index,change) {
  const practice=state.guidedPractice;
  const block=GUIDED_TRAINING.find(item=>item.id===practice.active);
  if(!block)return;
  recordGuidedProgress(block,Math.max(0,Math.min(block.exercises.length,index+change)));
  showGuidedStep();
}

function showGuidedStep() {
  saveLocal();
  renderMain();
  const heading=document.querySelector('#main h2');
  heading?.setAttribute('tabindex','-1');
  heading?.focus({preventScroll:true});
  window.scrollTo(0,0);
  if(Object.keys(state.guidedPractice.pending).length)syncGuidedProgress();
}
