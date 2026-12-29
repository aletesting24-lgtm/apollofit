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
    id: "extra-aerobic", title: "Aerobico + Mobilità", duration: "42 min", equipment: "Skillrun o cyclette, parete e tappetino",
    extra: "Resistenza aerobica facile e mobilità",
    goal: "Costruire resistenza di base e muovere caviglie, anche e torace con carico leggero.",
    exercises: [
      {name: "Avvio graduale", minutes: 5, dose: "5 min di camminata o cyclette facile", seconds: 300,
        technique: "Inizia con passi naturali o pedalata leggera. Aumenta il ritmo poco alla volta.",
        muscles: "Polpacci, quadricipiti e glutei.", breathing: "Respira comodo.", tip: "Usa questo tratto per trovare un’andatura che puoi mantenere a lungo."},
      {name: "Aerobico continuo", minutes: 25, dose: "25 min a ritmo costante, senza pause programmate", seconds: 1500,
        technique: "Cammina in avanti su Skillrun o pedala con resistenza leggera. Mantieni un ritmo regolare.",
        muscles: "Gambe e glutei.", breathing: "Rallenta se fai fatica a parlare per frasi intere.", tip: "Regola velocità o resistenza in base al respiro della giornata."},
      {name: "Defaticamento", minutes: 4, dose: "4 min molto facili sulla stessa macchina", seconds: 240,
        technique: "Abbassa gradualmente il ritmo prima di fermarti.", muscles: "Gambe e glutei.",
        breathing: "Lascia che il respiro torni tranquillo.", tip: "Prenditi il tempo per una transizione calma alla mobilità."},
      {name: "Mobilità di caviglie, anche e torace", minutes: 8, dose: "2 giri",
        movements: ["Caviglia al muro · 6 ripetizioni per lato", "Rotazioni delle anche da seduto · 5 ripetizioni per lato", "Rotazione toracica sul fianco · 5 ripetizioni per lato"],
        recovery: "15–20 s tra esercizi e 30 s tra i giri", seconds: 480,
        technique: "Tieni il tallone a terra alla parete. Da seduto ruota le anche con le ginocchia piegate. Sul fianco, apri il braccio superiore con le ginocchia sovrapposte.",
        muscles: "Polpacci, rotatori dell’anca e muscoli del torace.", breathing: "Espira mentre aumenti leggermente l’ampiezza.", tip: "Muoviti lentamente e resta in un’ampiezza comoda."},
    ],
  },
  {
    id: "extra-strength", title: "Forza + Controllo", duration: "42 min", equipment: "Panca, manubri, lat machine, spazio laterale e kettlebell facoltativo",
    extra: "Preparazione atletica full body",
    goal: "Allenare spinta, tirata, forza su una gamba e controllo degli appoggi.",
    video: {id: "gX88RvcU9w0", author: "Jared De Thierry · Coach JDT", cue: "Riferimento per forza e appoggi. Nel video trovi l’affondo laterale, una variante dell’affondo in avanti."},
    exercises: [
      {name: "Attivazione", minutes: 6, dose: "3 min di camminata facile, poi 1 giro da 6 squat, 5 affondi senza carico per lato e 6 piegamenti delle anche", seconds: 360,
        technique: "Parti a corpo libero e prova gli appoggi che userai nei blocchi successivi.", muscles: "Gambe, glutei e tronco.",
        breathing: "Respira con ritmo regolare.", tip: "Se vuoi provare i passi dentro e fuori, falli su due righe a terra per 2×20 s con 30 s di pausa, entro questi 6 min."},
      {name: "Balzo laterale con arresto", minutes: 7, dose: "2×4 per lato a corpo libero", recovery: "75–90 s dopo entrambi i lati", rest: 90,
        technique: "Fai un balzo corto, assorbi con anca e ginocchio e fermati prima della ripetizione successiva.", muscles: "Glutei, quadricipiti e polpacci.",
        breathing: "Espira nell’arresto e riprendi fiato prima di ripartire.", tip: "Alternativa nello stesso blocco: girata con kettlebell alla spalla 2×4 per braccio, se la tecnica è stabile. Usa lo stesso recupero."},
      {name: "Panca inclinata e lat machine", minutes: 12, dose: "3×8–10 per esercizio, alternate", recovery: "30–45 s dalla panca alla lat machine, poi 75–90 s prima del giro successivo", rest: 90,
        technique: "In panca controlla la discesa dei manubri. Alla lat machine porta la sbarra verso la parte alta del petto senza slancio.", muscles: "Pettorali, tricipiti, dorsali e bicipiti.",
        breathing: "Espira nella spinta e nella tirata. Inspira durante il ritorno.", tip: "Usa i tuoi 15 kg in panca se ti restano circa due ripetizioni pulite a fine serie."},
      {name: "Affondi e stacco su una gamba", minutes: 12, dose: "2×6–8 per lato per ciascun esercizio", recovery: "60–75 s dopo entrambi i lati", rest: 75,
        technique: "Negli affondi mantieni il piede ben appoggiato. Nello stacco porta indietro l’anca e tieni il bacino stabile.", muscles: "Quadricipiti, glutei e posteriori della coscia.",
        breathing: "Inspira mentre scendi ed espira nella risalita.", tip: "Puoi usare l’affondo laterale al posto di quello avanti per lavorare sul trasferimento del peso."},
      {name: "Hollow hold e chiusura", minutes: 5, dose: "2 tenute da 20–30 s, poi chiusura tranquilla", recovery: "45 s tra le tenute", seconds: 20, rest: 45,
        technique: "Da supino avvicina le costole al bacino e mantieni la zona lombare stabile.", muscles: "Addominali e flessori dell’anca.",
        breathing: "Espira per trovare la posizione, poi respira normalmente.", tip: "Piega le ginocchia se perdi il contatto della schiena con il pavimento."},
    ],
  },
  {
    id: "handstand", title: "Polsi, spalle e tronco", duration: "8–12 min", equipment: "Parete libera e pavimento stabile",
    goal: "Preparare polsi, spalle e tronco per la verticale a partire dagli appoggi a terra.",
    checkpoint: "Completa gli spostamenti sui polsi e due tenute di 15 secondi al muro con respiro regolare e senza dolore.",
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
  {
    id: "handstand-pike", title: "Appoggio a V e a L", duration: "6–10 min", equipment: "Pavimento stabile e rialzo basso fissato",
    goal: "Portare gradualmente più peso sulle mani con i piedi in appoggio.",
    checkpoint: "Tieni la V o la L bassa per tre prove da 15 secondi, con braccia distese e ritorno a terra controllato.",
    video: {id: "Ji99FIQWwA0", author: "Ryan Hurst · GMB Fitness", cue: "Guarda l’appoggio a V all’inizio e poi la forma a L. Usa un appoggio più basso se serve."},
    exercises: [
      {name: "V con piedi a terra", dose: "3 tenute da 10–15 secondi", seconds: 15,
        technique: "Dalla quadrupedia solleva il bacino. Con ginocchia morbide, spingi il pavimento e porta lentamente le spalle verso le mani.",
        muscles: "Spalle, dentato anteriore e addominali.", breathing: "Espira mentre trasferisci il peso e continua a respirare nella tenuta.",
        tip: "Tieni entrambi i piedi a terra e avvicina le spalle solo fin dove mantieni il controllo."},
      {name: "L bassa assistita", dose: "2–3 tenute da 10–15 secondi", seconds: 10,
        technique: "Appoggia i piedi su un rialzo basso e immobile. Piega le anche e spingi il pavimento, poi scendi con un piede alla volta.",
        muscles: "Spalle, tricipiti, avambracci e tronco.", breathing: "Espira mentre sali e respira durante la tenuta.",
        tip: "Se manca un appoggio stabile o senti troppo carico sui polsi, ripeti la V a terra."},
    ],
  },
  {
    id: "handstand-exit", title: "Imparare a uscire", duration: "6–10 min", equipment: "Spazio libero ai lati e istruttore per le uscite in inversione",
    goal: "Imparare a tornare sui piedi prima di salire più in alto.",
    checkpoint: "Riesci a tornare a terra con controllo da una posizione bassa e hai provato l’uscita laterale con un istruttore.",
    video: {id: "9ugnodXvObk", start: 63, author: "GMB Fitness", cue: "Il capitolo mostra come scegliere il lato di uscita. Parti dalle prove basse e fatti assistere per quelle in inversione."},
    exercises: [
      {name: "Rientro dalla V", dose: "3–5 rientri lenti", seconds: 20,
        technique: "Dalla V a terra alleggerisci le mani e riporta il peso sui piedi prima di rialzarti.",
        muscles: "Spalle, tronco e gambe.", breathing: "Espira durante il rientro e riprendi fiato prima della prova successiva.",
        tip: "Lascia spazio davanti e ai lati e interrompi se perdi il controllo dell’appoggio."},
      {name: "Uscita laterale a bassa altezza", dose: "3–5 prove con guida", seconds: 20,
        technique: "Con un istruttore, prova il percorso laterale a bassa altezza prima di applicarlo a una verticale.",
        muscles: "Spalle, tronco, glutei e gambe.", breathing: "Respira tra i tentativi e prova con calma.",
        tip: "Se sei da solo, resta sul rientro dalla V e lascia questa fase da completare."},
    ],
  },
  {
    id: "handstand-wall", title: "Salita e tenuta al muro", duration: "8–12 min", equipment: "Parete libera, pavimento stabile e istruttore alle prime prove",
    goal: "Abituarti all’inversione e costruire una linea stabile con il muro come riferimento.",
    checkpoint: "Arrivi a tre tenute da 20 secondi con il petto verso il muro, respiri con calma e controlli ogni discesa.",
    video: {id: "d6_lcWtQDxw", start: 7, author: "GMB Fitness", cue: "Guarda la camminata al muro. Inizia con i piedi bassi e riduci l’altezza se la discesa perde controllo."},
    exercises: [
      {name: "Camminata parziale al muro", dose: "3 salite brevi con ritorno", seconds: 15,
        technique: "Con un istruttore, parti da una posizione comoda e fai pochi passi con i piedi sulla parete. Rientra invertendo il percorso.",
        muscles: "Spalle, avambracci, addominali e glutei.", breathing: "Mantieni il respiro regolare durante salita e discesa.",
        tip: "Aumenta l’altezza solo quando puoi scendere lentamente dalla quota attuale."},
      {name: "Tenuta con petto verso il muro", dose: "3 tenute da 10 secondi, poi fino a 20", seconds: 10,
        technique: "Dalla salita controllata spingi il pavimento e avvicina costole e bacino per trovare una linea stabile.",
        muscles: "Spalle, dentato anteriore, addominali e glutei.", breathing: "Fai respiri brevi e regolari mentre tieni la posizione.",
        tip: "Concludi la tenuta prima che le braccia o la discesa perdano controllo."},
    ],
  },
  {
    id: "handstand-float", title: "Equilibrio con il muro vicino", duration: "8–12 min", equipment: "Parete libera e spazio per l’uscita laterale",
    goal: "Sentire come mani e spalle correggono l’equilibrio quando i piedi si alleggeriscono.",
    checkpoint: "Riesci a staccare entrambi i piedi per 1–3 secondi in più prove e a tornare al muro o uscire con controllo.",
    video: {id: "d6_lcWtQDxw", start: 36, author: "GMB Fitness", cue: "Guarda il distacco dal muro. Inizia alleggerendo un solo piede alla volta."},
    exercises: [
      {name: "Alleggerisci un piede", dose: "3 tentativi brevi per lato", seconds: 10, perSide: true,
        technique: "Dalla tenuta al muro alleggerisci un piede mentre l’altro resta in contatto. Spingi il pavimento e usa le dita per dosare la pressione.",
        muscles: "Avambracci, spalle e tronco.", breathing: "Espira piano quando riduci l’appoggio.",
        tip: "Riappoggia il primo piede prima di cambiare lato."},
      {name: "Breve distacco dei piedi", dose: "3–5 tentativi da 1–3 secondi", seconds: 3,
        technique: "Quando il trasferimento è stabile, alleggerisci anche il secondo piede e riappoggialo appena perdi la linea.",
        muscles: "Avambracci, spalle, addominali e glutei.", breathing: "Mantieni il respiro naturale tra le prove.",
        tip: "Usa la tua uscita controllata se senti che il muro non è più raggiungibile con calma."},
    ],
  },
  {
    id: "handstand-free", title: "Ingresso e prime verticali libere", duration: "8–12 min", equipment: "Spazio libero e istruttore per i primi tentativi senza muro",
    goal: "Dosare l’ingresso con una gamba e trovare un breve equilibrio senza appoggio.",
    checkpoint: "Riesci a ripetere una breve tenuta libera di qualche secondo con ingresso e uscita controllati.",
    video: {id: "d6_lcWtQDxw", start: 47, author: "GMB Fitness", cue: "Il capitolo mostra l’ingresso libero. Lo stesso video mostra prima la variante al muro, da usare come passaggio intermedio."},
    exercises: [
      {name: "Ingresso dosato verso il muro", dose: "3–5 ingressi singoli con pausa", seconds: 30,
        technique: "Con guida, parti da un affondo e usa una gamba per salire. Cerca un contatto leggero con il muro prima di rientrare.",
        muscles: "Spalle, tronco, glutei e gambe.", breathing: "Respira tra le prove e lascia uscire l’aria mentre sali.",
        tip: "Se arrivi alla parete con slancio, riduci la spinta o torna al lavoro con appoggio."},
      {name: "Primi tentativi di equilibrio libero", dose: "3–5 tentativi brevi con recupero", seconds: 30,
        technique: "Con un istruttore e spazio libero, prova lo stesso ingresso usando la pressione delle dita per correggere piccoli spostamenti.",
        muscles: "Avambracci, spalle, addominali e glutei.", breathing: "Respira tra i tentativi e riparti quando sei stabile.",
        tip: "Usa il timer per la pausa. Chiudi ogni tentativo con un ritorno sui piedi controllato."},
    ],
  },
];

const HANDSTAND_PHASES = GUIDED_TRAINING.filter(block=>block.checkpoint);
const GUIDED_EXTRA_BLOCKS = GUIDED_TRAINING.filter(block=>block.extra);

function currentExtraBlock() {
  return GUIDED_EXTRA_BLOCKS.find(block=>block.id===state.currentTab);
}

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
    const extra=currentExtraBlock();
    if((state.currentTab==="guided-training"&&!practice.active)||(extra&&practice.activeExtra!==extra.id)){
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

function renderGuidedTraining(main,extra=currentExtraBlock()) {
  const practice=state.guidedPractice;
  const block=extra?(practice.activeExtra===extra.id?extra:null):GUIDED_TRAINING.find(item=>!item.extra&&item.id===practice.active);
  const status='<p id="guided-sync-status" class="guided-meta" role="status">'+escapeHtml(guidedProgressStatus())+'</p>';
  if(extra&&!block){
    main.innerHTML='<header class="home-heading"><h2>'+extra.title+'</h2></header>'+status+guidedBlockHtml(extra);
    return;
  }
  if(!block&&practice.handstandPath){
    main.innerHTML='<button type="button" class="btn" onclick="openHandstandPath(false)">‹ Tutti i blocchi</button>'+
      '<header class="home-heading guided-heading"><h2>Verticale e controllo del corpo</h2><p>Inizia dalle basi. Ripeti la fase finché raggiungi il criterio indicato.</p></header>'+status+
      '<div class="guided-grid">'+HANDSTAND_PHASES.map((phase,index)=>guidedBlockHtml(phase,index)).join('')+'</div>';
    return;
  }
  if(!block){
    main.innerHTML='<header class="home-heading"><h2>Forza, mobilità e verticale</h2><p>Scegli un blocco da svolgere quando vuoi.</p></header>'+status+
      '<div class="guided-grid">'+GUIDED_TRAINING.filter(item=>!item.checkpoint&&!item.extra).map(item=>guidedBlockHtml(item)).join('')+
      '<article class="card-box guided-block"><h3>Verticale e controllo del corpo</h3>'+
      '<p>Dai primi appoggi sulle mani alla verticale libera.</p><p class="guided-meta">'+
      HANDSTAND_PHASES.filter(phase=>practice.progress[phase.id]?.completed).length+' di '+HANDSTAND_PHASES.length+' fasi completate</p>'+
      '<button type="button" class="btn primary" onclick="openHandstandPath(true)">Apri percorso verticale</button></article></div>';
    return;
  }

  const index=practice.progress[block.id]?.exercise_index??0;
  const exercise=block.exercises[index];
  const phase=HANDSTAND_PHASES.indexOf(block);
  const back=phase>=0?'<button type="button" class="btn" onclick="openHandstandPath(true)">‹ Fasi della verticale</button>':
    (extra?'<button type="button" class="btn" onclick="openGuidedBlock()">‹ Riepilogo scheda</button>':
      '<button type="button" class="btn" onclick="openGuidedBlock()">‹ Tutti i blocchi</button>');
  if(!exercise){
    const next=phase>=0?HANDSTAND_PHASES[phase+1]:null;
    main.innerHTML=back+'<header class="home-heading guided-heading"><h2>'+(phase>=0?'Fase completata':'Blocco completato')+'</h2><p>'+block.title+'</p></header>'+status+
      '<div class="guided-actions"><button type="button" class="btn" onclick="openGuidedBlock(\''+block.id+'\')">'+
      (phase>=0?'Ripeti fase':'Ripeti blocco')+'</button>'+
      (next?'<button type="button" class="btn primary" onclick="openGuidedBlock(\''+next.id+'\')">Apri fase successiva</button>':'')+
      (extra?'<button type="button" class="btn" onclick="go(\'cronologia\')">Apri Cronologia</button>':'')+'</div>';
    return;
  }

  const guidance=[["Tecnica",exercise.technique],["Muscoli",exercise.muscles],["Respirazione",exercise.breathing],["Consigli",exercise.tip]];
  const key='guided-'+block.id+'-'+index;
  const isLast=index+1===block.exercises.length;
  const finishExtra=extra&&isLast;
  main.innerHTML=back+'<header class="home-heading guided-heading"><h2>'+block.title+'</h2><p>'+
    (phase>=0?'Fase '+(phase+1)+' di '+HANDSTAND_PHASES.length+' · ':'')+block.equipment+'</p></header>'+status+
    (block.video?guidedVideoHtml(block.video):'')+
    '<article class="card-box guided-block guided-step"><p class="guided-meta">Esercizio '+(index+1)+' di '+block.exercises.length+'</p>'+
    '<h3>'+exercise.name+'</h3><p>'+exercise.dose+'</p>'+guidedMovementsHtml(exercise)+
    (exercise.minutes?'<p class="guided-meta">'+exercise.minutes+' min'+(exercise.recovery?' · Recupero '+exercise.recovery:'')+'</p>':'')+
    '<dl class="guide-content">'+
    guidance.map(([label,content])=>'<dt>'+label+'</dt><dd>'+content+'</dd>').join('')+'</dl>'+
    (exercise.seconds?executionTimerHtml(exercise.seconds+'s'+(exercise.perSide?'/lato':''),key):'')+
    (exercise.rest?executionTimerHtml(exercise.rest+'s',key+'-rest','Recupero'):'')+
    (isLast&&block.checkpoint?'<p class="guided-checkpoint"><strong>Quando passare oltre</strong><br>'+block.checkpoint+'</p>':'')+
    '<div class="guided-actions">'+(index>0?'<button type="button" class="btn" onclick="advanceGuidedExercise('+index+',-1)">Indietro</button>':'')+
    (isLast&&block.checkpoint?'<button type="button" class="btn" onclick="repeatHandstandPhase()">Ripeti questa fase</button>':'')+
    (finishExtra?'':'<button type="button" class="btn primary" onclick="advanceGuidedExercise('+index+',1)">'+
      (isLast?(block.checkpoint?'Criterio raggiunto':'Completa blocco'):'Fine esercizio · Successivo')+'</button>')+
    '</div>'+(finishExtra?extraFinishHtml(extra):'')+'</article>';
}

function guidedMovementsHtml(exercise) {
  return exercise.movements?'<ul class="guided-movements">'+exercise.movements.map(movement=>'<li>'+escapeHtml(movement)+'</li>').join('')+'</ul>':'';
}

function guidedBlockHtml(block,phase=-1) {
  const progress=state.guidedPractice.progress[block.id];
  const step=progress?.exercise_index??0;
  const previous=HANDSTAND_PHASES[phase-1];
  const locked=previous&&!state.guidedPractice.progress[previous.id]?.completed;
  return '<article class="card-box guided-block">'+(block.extra?'':'<h3>'+(phase>=0?(phase+1)+'. ':'')+block.title+'</h3>')+'<p>'+block.goal+'</p>'+
    '<p class="guided-meta">'+(block.extra?block.extra+' · ':'')+block.duration+' · '+block.equipment+'</p>'+
    (block.extra?'<section class="guided-preview" aria-labelledby="guided-preview-title"><h3 id="guided-preview-title">Esercizi e recuperi</h3>'+
      '<ol>'+block.exercises.map(exercise=>'<li><strong>'+exercise.name+' · '+exercise.minutes+' min</strong><p>'+exercise.dose+'</p>'+
      guidedMovementsHtml(exercise)+(exercise.recovery?'<p class="guided-meta">Recupero '+exercise.recovery+'</p>':'')+'</li>').join('')+'</ol></section>':'')+
    (progress?.completed?'<p class="guided-meta">'+(phase>=0?'✓ Già completata':'✓ Già completato')+'</p>':'')+
    (locked?'<p class="guided-meta">Disponibile dopo la fase '+phase+'.</p>':
      '<button type="button" class="btn primary" onclick="openGuidedBlock(\''+block.id+'\')">'+
      (progress&&step<block.exercises.length?'Riprendi da '+(step+1):step===block.exercises.length?(phase>=0?'Ripeti fase':block.extra?'Ripeti scheda':'Ripeti blocco'):(phase>=0?'Apri fase':block.extra?'Inizia allenamento':'Apri blocco'))+
      '<span class="guided-sr"> '+block.title+'</span></button>')+'</article>';
}

function guidedVideoHtml(video) {
  const watch='https://www.youtube.com/watch?v='+video.id+(video.start?'&amp;t='+video.start+'s':'');
  return '<details class="exercise-guide guided-video" ontoggle="loadGuidedVideo(this)" data-video="'+video.id+'" data-start="'+(video.start??0)+'">'+
    '<summary>Video guida · '+video.author+'</summary><div class="guide-content">'+
    '<p>'+video.cue+'</p><div class="guided-player"></div>'+youtubeSeekHtml(video.start)+
    '<a href="'+watch+'" target="_blank" rel="noopener noreferrer">Apri su YouTube</a></div></details>';
}

function loadGuidedVideo(details) {
  const player=details.querySelector('.guided-player');
  if(!details.open){player.replaceChildren();return;}
  if(player.firstElementChild)return;
  const video=GUIDED_TRAINING.find(block=>block.video?.id===details.dataset.video&&String(block.video.start??0)===details.dataset.start)?.video;
  if(!video)return;
  appendYouTubePlayer(player,{id:video.id,title:'Video guida di '+video.author,start:video.start});
}

const youtubePlayerOrigin="https://www.youtube-nocookie.com";
const youtubePlayers=new WeakMap();
let youtubeChannel=0;

function appendYouTubePlayer(player,{id,title,start,autoplay=false}){
  if(!/^[A-Za-z0-9_-]{11}$/.test(id))return;
  const iframe=document.createElement("iframe");
  iframe.title=title;
  iframe.referrerPolicy="strict-origin-when-cross-origin";
  iframe.allow=autoplay?"autoplay; encrypted-media; picture-in-picture":"encrypted-media; picture-in-picture";
  iframe.allowFullscreen=true;
  iframe.addEventListener("load",()=>connectYouTubePlayer(iframe));
  iframe.src=youtubePlayerOrigin+"/embed/"+id+"?playsinline=1&enablejsapi=1&origin="+encodeURIComponent(window.location.origin)+
    (Number.isInteger(start)&&start>0?"&start="+start:"")+(autoplay?"&autoplay=1&controls=1&fs=1":"");
  player.append(iframe);
}

function connectYouTubePlayer(iframe){
  if(!iframe.isConnected||!iframe.contentWindow)return;
  const source=iframe.contentWindow;
  const controls=iframe.closest("details[data-video]").querySelector(".video-jump");
  const player={iframe,controls,id:String(++youtubeChannel),current:null,duration:null,pending:null,connected:false};
  youtubePlayers.set(source,player);
  updateYouTubeJump(player,"Avvia il video per usare i salti.");
  let attempts=0;
  function listen(){
    if(!iframe.isConnected||youtubePlayers.get(source)!==player||player.connected)return;
    if(attempts++>=32){
      updateYouTubeJump(player,"Per questo video puoi usare la barra o «Vai al punto».");
      return;
    }
    sendYouTubeCommand(player,{event:"listening"});
    setTimeout(listen,250);
  }
  listen();
}

function sendYouTubeCommand(player,message){
  // Use the iframe's own channel without importing its JavaScript into ApolloFit.
  player.iframe.contentWindow.postMessage(JSON.stringify({...message,id:player.id,channel:"widget"}),youtubePlayerOrigin);
}

window.addEventListener("message",event=>{
  if(event.origin!==youtubePlayerOrigin||typeof event.data!=="string")return;
  const player=youtubePlayers.get(event.source);
  if(!player?.iframe.isConnected)return;
  let message;
  try{message=JSON.parse(event.data);}catch{return;}
  if(String(message?.id)!==player.id||
    (message.event!=="initialDelivery"&&message.event!=="infoDelivery"))return;
  player.connected=true;
  const {currentTime,duration}=message.info??{};
  if(Number.isFinite(duration)&&duration>0)player.duration=duration;
  if(!Number.isFinite(currentTime)||currentTime<0)return;
  player.current=currentTime;
  const pending=player.pending;
  if(pending&&(Math.abs(currentTime-pending.target)<1.5||performance.now()>=pending.expires))player.pending=null;
  updateYouTubeJump(player,"");
});

function updateYouTubeJump(player,message){
  const disabled=player.current===null;
  for(const button of player.controls.querySelectorAll("button"))button.disabled=disabled;
  const status=player.controls.querySelector("[role=status]");
  if(status.textContent!==message)status.textContent=message;
}

function jumpYouTubeVideo(button,seconds){
  const iframe=button.closest("details[data-video]").querySelector(".guided-player iframe");
  const player=iframe&&youtubePlayers.get(iframe.contentWindow);
  if(!player||player.current===null||(seconds!==-10&&seconds!==10))return;
  const now=performance.now();
  const base=player.pending&&player.pending.expires>now?player.pending.target:player.current;
  const target=Math.max(0,Math.min(player.duration??Infinity,base+seconds));
  player.pending={target,expires:now+1500};
  sendYouTubeCommand(player,{event:"command",func:"seekTo",args:[target,true]});
}

function youtubeSeekHtml(start=0){
  return '<div class="video-jump" role="group" aria-label="Salta di 10 secondi">'+
    '<button type="button" class="btn" aria-label="Indietro di 10 secondi" onclick="jumpYouTubeVideo(this,-10)" disabled>−10 s</button>'+
    '<button type="button" class="btn" aria-label="Avanti di 10 secondi" onclick="jumpYouTubeVideo(this,10)" disabled>+10 s</button>'+
    '<p role="status">Avvia il video per usare i salti.</p></div>'+
    '<details class="video-seek-options"><summary>Vai al punto</summary>'+
    '<form class="video-seek" onsubmit="seekYouTubeVideo(event)" aria-label="Vai a un punto del video">'+
    '<label>Minuti<input name="minutes" type="number" inputmode="numeric" min="0" max="999" step="1" value="'+Math.floor(start/60)+'"></label>'+
    '<label>Secondi<input name="seconds" type="number" inputmode="numeric" min="0" max="59" step="1" value="'+(start%60)+'"></label>'+
    '<button type="submit" class="btn">Vai al punto</button></form></details>';
}

function seekYouTubeVideo(event){
  event.preventDefault();
  const form=event.currentTarget;
  const iframe=form.closest("details[data-video]").querySelector(".guided-player iframe");
  if(!iframe||!form.reportValidity())return;
  const fields=new FormData(form);
  const position=Number(fields.get("minutes"))*60+Number(fields.get("seconds"));
  if(!Number.isSafeInteger(position)||position<0)return;
  const url=new URL(iframe.src);
  url.searchParams.set("autoplay","1");
  if(position>0)url.searchParams.set("start",position);
  else url.searchParams.delete("start");
  const player=youtubePlayers.get(iframe.contentWindow);
  if(player){
    player.current=null;
    player.pending=null;
    updateYouTubeJump(player,"Avvia il video per usare i salti.");
    youtubePlayers.delete(iframe.contentWindow);
  }
  iframe.allow="autoplay; encrypted-media; picture-in-picture";
  iframe.src=url.href;
}

function openGuidedBlock(id=null) {
  const practice=state.guidedPractice;
  const block=GUIDED_TRAINING.find(item=>item.id===id);
  const extra=currentExtraBlock();
  if(block&&(extra?block.id!==extra.id:!!block.extra))return;
  const previous=HANDSTAND_PHASES[HANDSTAND_PHASES.indexOf(block)-1];
  if(previous&&!practice.progress[previous.id]?.completed)return;
  if(block&&practice.progress[id]?.exercise_index===block.exercises.length){
    recordGuidedProgress(block,0);
    if(block.extra&&practice.extraStarts)delete practice.extraStarts[id];
  }
  if(extra){
    practice.activeExtra=block?.id??null;
    if(block)(practice.extraStarts??={})[block.id]??=new Date().toISOString();
  }
  else practice.active=block?.id??null;
  showGuidedStep();
}

function openHandstandPath(visible) {
  state.guidedPractice.active=null;
  state.guidedPractice.handstandPath=visible;
  if(state.currentTab!=="guided-training"){
    go("guided-training");
    return;
  }
  showGuidedStep();
}

function repeatHandstandPhase() {
  const block=HANDSTAND_PHASES.find(item=>item.id===state.guidedPractice.active);
  if(!block)return;
  recordGuidedProgress(block,0);
  showGuidedStep();
}

function advanceGuidedExercise(index,change) {
  const practice=state.guidedPractice;
  const extra=currentExtraBlock();
  const block=extra?(practice.activeExtra===extra.id?extra:null):GUIDED_TRAINING.find(item=>item.id===practice.active);
  if(!block||(extra&&index+change>=block.exercises.length))return;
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

function extraFinishHtml(block) {
  const started=Date.parse(state.guidedPractice.extraStarts?.[block.id]);
  const minutes=Math.round((Date.now()-started)/60000);
  const suggested=minutes>=1&&minutes<=90?minutes:"";
  return '<form class="extra-finish" onsubmit="saveExtraWorkout(event)">'+
    '<label>Durata effettiva (min)<input type="number" name="minutes" min="1" max="300" step="1" inputmode="numeric" value="'+suggested+'" required></label>'+
    '<label>Energia a fine seduta<select name="energy"><option value="">Facoltativa · da 1 a 10</option>'+
    Array.from({length:10},(_,i)=>'<option value="'+(i+1)+'">'+(i===0?"1 · Molto stanco":i===9?"10 · In piena forma":i+1)+'</option>').join("")+
    '</select></label><button type="submit" class="btn primary">Completa e salva seduta</button><p id="extra-save-status" role="status"></p></form>';
}

function saveExtraWorkout(event) {
  event.preventDefault();
  const block=currentExtraBlock(), practice=state.guidedPractice;
  if(!currentUser||!block||practice.activeExtra!==block.id||
    practice.progress[block.id]?.exercise_index!==block.exercises.length-1)return;
  const form=new FormData(event.currentTarget);
  const minutes=Number(form.get("minutes")), energy=Number(form.get("energy"));
  if(!Number.isInteger(minutes)||minutes<1||minutes>300||
    !Number.isInteger(energy)||energy<0||energy>10)return;

  const end=Date.now(), startedAt=practice.extraStarts?.[block.id];
  const elapsed=(end-Date.parse(startedAt))/60000;
  const row={
    client_session_id:crypto.randomUUID(),user_id:currentUser.id,session_date:new Date(end).toISOString(),
    started_at:Math.abs(elapsed-minutes)<=15&&elapsed>0?startedAt:null,
    workout_day:block.id,session_title:block.title,duration_minutes:minutes,post_energy:energy||null,
    completed_sets:block.exercises.length,total_sets:block.exercises.length,exercise_details:[],
  };
  const oldProgress=practice.progress[block.id], oldPending=practice.pending[block.id];
  state.pending.push(row);
  recordGuidedProgress(block,block.exercises.length);
  if(!saveLocal()){
    state.pending.pop();
    practice.progress[block.id]=oldProgress;
    if(oldPending)practice.pending[block.id]=oldPending;else delete practice.pending[block.id];
    document.getElementById("extra-save-status").textContent="Impossibile salvare sul telefono. Riprova mantenendo aperta la seduta.";
    return;
  }
  if(practice.extraStarts)delete practice.extraStarts[block.id];
  showGuidedStep();
  setStatus("Seduta Extra registrata. Sincronizzazione in attesa.");
  const account=currentUser.id;
  flushWorkoutQueue().then(()=>{
    if(currentUser?.id===account&&!state.pending.some(item=>item.client_session_id===row.client_session_id)){
      setStatus("Seduta Extra sincronizzata.");
      if(state.currentTab==="cronologia")renderMain();
    }
  });
}
