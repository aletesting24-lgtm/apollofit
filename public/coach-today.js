function coachGarminSummary(date) {
  const start=model.localDay(date+"T12:00:00Z",timeZone,-28);
  const recentStart=model.localDay(date+"T12:00:00Z",timeZone,-6);
  const rows=(state.dailyHealth||[]).filter(row=>row.log_date>=start&&row.log_date<=date)
    .sort((a,b)=>b.log_date.localeCompare(a.log_date));
  const metrics={sleepMinutes:"sleep_minutes",hrv:"overnight_hrv",restingBpm:"resting_hr"};
  const result={lastSync:state.garminStatus?.last_success_at??null};
  for(const [name,column] of Object.entries(metrics)){
    const readings=rows.filter(row=>Number(row[column])>0);
    const latest=readings[0];
    const older=readings.slice(1,22).map(row=>Number(row[column]));
    const recent=readings.filter(row=>row.log_date>=recentStart).map(row=>Number(row[column]));
    result[name]=latest?{date:latest.log_date,value:Number(latest[column]),baselineNights:older.length,
      baseline:older.length>=7?Math.round(older.reduce((sum,value)=>sum+value,0)/older.length):null,
      recentNights:recent.length,recentAverage:recent.length>=3?Math.round(recent.reduce((sum,value)=>sum+value,0)/recent.length):null}:null;
  }
  return result;
}

function coachContext(question="") {
  const date=todayKey(),sessions=workoutSessions(), garmin=coachGarminSummary(date);
  const comparison=formProgressModel.formProgress(date,timeZone,{},sessions,{});
  const lower=question.toLowerCase();
  const exercises=comparison.exercises.slice().sort((a,b)=>Number(lower.includes(b.name.toLowerCase()))-Number(lower.includes(a.name.toLowerCase())));
  const progress=exercises.flatMap(exercise=>{
    const trend=formProgressModel.progressSummary(comparison,exercise).force;
    if(!trend)return [];
    const set=({kg,reps,date})=>({kg,reps,date});
    return [{exercise:exercise.name.slice(0,100), first:set(trend.first), latest:set(trend.latest), trend:trend.status}];
  }).slice(0,6);
  const since=model.localDay(date+"T12:00:00Z",timeZone,-6);
  const monday=model.localDay(date+"T12:00:00Z",timeZone,-((new Date(date+"T12:00:00Z").getUTCDay()+6)%7));
  const workoutDays=sessions.flatMap(item=>Number.isFinite(Date.parse(item.date))?[model.localDay(item.date,timeZone)]:[]);
  const daysTrainedThisWeek=new Set(workoutDays.filter(day=>day>=monday&&day<=date)).size;
  const recentEnergy=Object.entries(state.food).flatMap(([day,log])=>{
    const energy=log?.coachCheckIn?.energy;
    return day>=since&&day<date&&Number.isInteger(energy)&&energy>=1&&energy<=5?[{date:day,energy}]:[];
  }).sort((a,b)=>b.date.localeCompare(a.date));
  const activities=(state.garminRows||[]).flatMap(row=>{
    const stamp=Date.parse(row.started_at);
    if(!Number.isFinite(stamp)||model.localDay(stamp,timeZone)<since||model.localDay(stamp,timeZone)>date)return [];
    return [{date:model.localDay(stamp,timeZone),type:String(row.activity_type||"").slice(0,60),minutes:Number(row.duration_seconds)>0?Math.round(Number(row.duration_seconds)/60):null}];
  }).slice(0,12);
  return {date,garmin,checkIn:state.food[date]?.coachCheckIn??null,recentEnergy,daysTrainedThisWeek,progress,activities,
    sessions:sessions.filter(item=>Number.isFinite(Date.parse(item.date))).slice(0,6).map(item=>({date:model.localDay(item.date,timeZone),title:String(item.title||"Seduta").slice(0,100),
      completed:item.doneSets,total:item.totalSets,postEnergy:item.postEnergy}))};
}

function coachMetric(label,reading,unit) {
  return '<div><dt>'+label+'</dt><dd>'+(reading?escapeHtml(String(reading.value)+' '+unit):'—')+'</dd>'+
    (reading?'<small>'+escapeHtml(reading.date.split('-').reverse().slice(0,2).join('/'))+'</small>':'')+'</div>';
}

function coachTodayHtml(date) {
  const check=state.food[date]?.coachCheckIn;
  const garmin=coachGarminSummary(date);
  const hours=garmin.sleepMinutes;
  const sleep=hours?{...hours,value:(hours.value/60).toLocaleString('it-IT',{maximumFractionDigits:1})}:null;
  const syncKey=date+":coach_checkin";
  const status=check?(state.nutritionPending?.meals?.[syncKey]?"Check-in salvato sul telefono. Sincronizzazione in attesa.":"Check-in registrato."):"";
  return '<section class="card-box coach-today" aria-labelledby="coach-today-title"><h3 id="coach-today-title">Come sto oggi?</h3>'+
    '<dl class="coach-metrics">'+coachMetric("Sonno",sleep,"h")+coachMetric("HRV",garmin.hrv,"ms")+coachMetric("FC a riposo",garmin.restingBpm,"bpm")+'</dl>'+
    '<p class="compact-note">'+(garmin.lastSync?'Ultimo aggiornamento Garmin: '+escapeHtml(formatWorkoutDate(garmin.lastSync)):'Aggiornamento Garmin non disponibile.')+'</p>'+
    '<div class="coach-actions"><button type="button" class="btn primary" onclick="go(\'coach\')">Apri Coach</button></div>'+
    '<details id="coach-checkin"><summary>'+(check?'Aggiorna check-in':'Fai il check-in rapido')+'</summary>'+
    '<form class="coach-field" onsubmit="saveCoachCheckIn(event)">' +
    '<label for="coach-energy">Energia di oggi</label><select id="coach-energy" name="energy"><option value="">Facoltativa</option>'+
    Array.from({length:5},(_,i)=>i+1).map(value=>'<option value="'+value+'"'+(check?.energy===value?' selected':'')+'>'+value+(value===1?' · Poca energia':value===5?' · Molta energia':'')+'</option>').join('')+
    '</select><label for="coach-feeling">Come ti senti?</label><textarea id="coach-feeling" name="feeling" rows="3" maxlength="600" placeholder="Es. Gambe pesanti, ho dormito poco">'+escapeHtml(check?.feeling??"")+'</textarea>'+
    '<button type="submit" class="btn primary">Salva check-in</button></form></details><p class="compact-note" id="coach-checkin-status" role="status">'+escapeHtml(status)+'</p></section>';
}

function saveCoachCheckIn(event) {
  event.preventDefault();
  if(!currentUser)return;
  const form=event.currentTarget,date=todayKey(),day=getFoodDay(date);
  const energy=Number(form.elements.energy.value)||null;
  const feeling=form.elements.feeling.value.trim().slice(0,600);
  const status=document.getElementById("coach-checkin-status");
  if(!energy&&!feeling){status.textContent="Scrivi come ti senti o scegli il livello di energia.";return;}
  day.coachCheckIn={energy,feeling};
  queueFoodWrite(date,"coach_checkin",{meal_detail:day.coachCheckIn});
  status.textContent=navigator.onLine?"Check-in in attesa di sincronizzazione.":"Check-in salvato sul telefono. Sincronizzazione in attesa.";
}

function coachChatHtml() {
  return '<div class="coach-actions"><button type="button" class="btn" onclick="go(\'home\')" aria-label="Indietro alla Home">‹ INDIETRO</button></div>'+
    '<section class="card-box coach-conversation"><h2>Coach</h2>'+
    '<div class="suggested-q"><button type="button" onclick="askSuggested(\'Come mi consigli di allenarmi oggi?\')">Come mi alleno oggi?</button>'+
    '<button type="button" onclick="askSuggested(\'Come sto recuperando e cosa controllo alla prossima seduta?\')">Come sto recuperando?</button>'+
    '<button type="button" onclick="askSuggested(\'Sto progredendo nella forza?\')">Sto progredendo?</button></div>'+
    '<div class="chat-box" id="chat-box" role="log" aria-label="Conversazione con il Coach">'+state.chat.slice(-30).map(chatMessageHtml).join("")+'</div>'+
    '<form class="coach-field" onsubmit="event.preventDefault();askCoach()"><label for="chat-input">Scrivi al Coach</label>'+
    '<textarea id="chat-input" rows="3" maxlength="2000" placeholder="Es. Ho 40 minuti e gambe pesanti. Che seduta faccio oggi?"></textarea>'+
    '<label class="coach-share"><input type="checkbox" id="coach-share-data"> Usa check-in, Garmin e storico</label>'+
    '<p class="compact-note">Cloudflare Workers AI elabora la domanda. Con la casella selezionata invii anche il riepilogo dei dati e gli ultimi messaggi.</p>'+
    '<button type="submit" class="btn primary" id="coach-send">Invia al Coach</button></form></section>';
}

function coachSourceSummary(context) {
  if(!context)return [];
  const {garmin,checkIn,recentEnergy,daysTrainedThisWeek,progress,sessions,activities}=context;
  const dateLabel=date=>date.split("-").reverse().join("/");
  const rows=[];
  const sleep=garmin.sleepMinutes;
  if(sleep)rows.push(`Sonno: ${Math.floor(sleep.value/60)} h ${sleep.value%60} min (${dateLabel(sleep.date)}).`);
  if(garmin.hrv)rows.push(`HRV: ${garmin.hrv.value} ms (${dateLabel(garmin.hrv.date)}).`);
  if(garmin.restingBpm)rows.push(`FC a riposo: ${garmin.restingBpm.value} bpm (${dateLabel(garmin.restingBpm.date)}).`);
  if(!sleep&&!garmin.hrv&&!garmin.restingBpm)rows.push("Misure di recupero Garmin non disponibili.");
  rows.push(`Attività Garmin recenti: ${activities.length}.`);
  rows.push(sessions.length?`Sedute ApolloFit: ${sessions.length}. Ultima: ${sessions[0].title} (${dateLabel(sessions[0].date)}).`:
    "Nessuna seduta ApolloFit disponibile.");
  rows.push(`Confronti storici di forza: ${progress.length} esercizi.`);
  rows.push(`Giorni di allenamento ApolloFit registrati questa settimana: ${daysTrainedThisWeek}.`);
  rows.push(checkIn?"Check-in di oggi incluso.":"Check-in di oggi assente.");
  if(recentEnergy.length)rows.push(`Valutazioni di energia dei sei giorni precedenti: ${recentEnergy.length}.`);
  return rows;
}

function coachLocalSummary(data,question="") {
  if(!data)return "Seleziona «Usa check-in, Garmin e storico» per ottenere il riepilogo dai dati sul telefono.";
  const lines=["Coach automatico · dai dati disponibili sul telefono"];
  const {garmin,checkIn,progress,sessions}=data;
  const query=question.toLowerCase();
  const wantsStrength=/forza|caric|ripetizion|progress|squat|panca|stacco|trazion/.test(query);
  const wantsAerobic=/aerobic|cardio|cyclette|skillrun|resistenza/.test(query);
  const latestDate=garmin.sleepMinutes?.date??garmin.hrv?.date??garmin.restingBpm?.date;
  const yesterday=model.localDay(data.date+"T12:00:00Z",timeZone,-1);
  for(const [reading,name,unit] of [[garmin.sleepMinutes,"Sonno","min"],[garmin.hrv,"HRV","ms"],[garmin.restingBpm,"Battito a riposo","bpm"]]){
    if(reading)lines.push(`${name} ${reading.value} ${unit} (${reading.date})`+
      (reading.baseline===null?".":`, media delle ${reading.baselineNights} rilevazioni precedenti ${reading.baseline} ${unit}.`));
  }
  if(!garmin.sleepMinutes&&!garmin.hrv&&!garmin.restingBpm)lines.push("Dati Garmin di recupero non disponibili.");
  else if(latestDate<yesterday)lines.push("I dati Garmin di recupero sono precedenti a ieri. Per oggi usa soprattutto il tuo check-in.");
  if(checkIn?.energy)lines.push(`Energia nel check-in: ${checkIn.energy}/5.`);
  if(sessions[0]?.postEnergy)lines.push(`Energia a fine ultima seduta: ${sessions[0].postEnergy}/10.`);
  const trends={up:"in aumento nella migliore serie registrata",down:"in calo nella migliore serie registrata",stable:"stabile",mixed:"carico e ripetizioni si sono mossi in direzioni diverse"};
  for(const item of progress.slice(0,wantsStrength?3:1))lines.push(`${item.exercise}: ${item.first.kg} kg × ${item.first.reps} (${item.first.date}) → ${item.latest.kg} kg × ${item.latest.reps} (${item.latest.date}), ${trends[item.trend]}.`);
  if(!progress.length)lines.push("Per confrontare la forza, registra carico e ripetizioni dello stesso esercizio in settimane diverse.");
  if(/dolor|vertigin|capogiro/.test(query+" "+(checkIn?.feeling??"").toLowerCase())){
    lines.push("Se un esercizio provoca dolore o capogiro, interrompilo. Se il disturbo persiste o ricorre, parlane con un professionista sanitario.");
  }else if((checkIn?.energy>0&&checkIn.energy<=2)||(sessions[0]?.postEnergy>0&&sessions[0].postEnergy<=3&&sessions[0].date>=yesterday)){
    lines.push("Se ti senti ancora scarico, oggi valuta una pausa o mobilità leggera. Prima della prossima seduta di forza, ricontrolla come ti senti.");
  }else if(wantsAerobic){
    lines.push("Per l’aerobica facile apri Aerobico + Mobilità dalla Home. Mantieni un ritmo che ti permetta di parlare per frasi intere.");
  }else if(wantsStrength&&progress.length){
    lines.push("Alla prossima seduta usa la tecnica e le ripetizioni delle serie come riferimento. Cerca di confermare il risultato prima di aumentare il carico.");
  }else{
    lines.push("Confronta le misure di più giorni e le tue sensazioni prima di cambiare il carico.");
  }
  return lines.join("\n");
}
