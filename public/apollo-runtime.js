"use strict";

function renderData(main) {
  const status = state.garminStatus;
  const success = status?.last_success_at ? formatWorkoutDate(status.last_success_at) : "In attesa della prima sincronizzazione";
  const attempt = status?.last_attempt_at ? formatWorkoutDate(status.last_attempt_at) : "—";
  const legacy = localStorage.getItem("jdt_v8_state") && !state.legacyAccepted;
  main.innerHTML =
    '<div class="card-box"><h3>Il tuo account</h3><p>' + escapeHtml(currentUser?.email || "") +
    '</p><button class="btn" onclick="signOut()">Disconnetti</button></div>' +
    '<div class="card-box"><h3>Garmin Connect</h3><p>Le attività e le misure di recupero si aggiornano ogni ora.</p>' +
    recoveryLine("Ultimo aggiornamento completo", success) + recoveryLine("Ultimo tentativo", attempt) +
    (status?.last_attempt_at ? recoveryLine("Letti all’ultimo giro", status.activity_count + " attività · " + status.health_day_count + " giorni con misure") : "") +
    (status?.last_error ? '<p class="status-line warn">' + escapeHtml(status.last_error) + '</p>' : '') +
    '<button id="garmin-sync-button" class="btn primary" onclick="syncGarmin()"' + (syncingGarmin ? ' disabled' : '') + '>Sincronizza ora</button>' +
    '<p id="garmin-status" class="status-line" role="status"></p></div>' +
    '<div class="card-box"><h3>Sedute ApolloFit</h3>' + recoveryLine("In attesa di invio", state.pending.length) +
    '<button class="btn" onclick="refreshAppData()">Ricarica dati</button>' +
    (legacy ? '<button class="btn" onclick="recoverLocalDrafts()">Riprendi carichi precedenti</button>' : '') + '</div>' +
    '<div class="card-box"><h3>Importa CSV</h3><label for="file-input">File attività Garmin</label><input id="file-input" type="file" accept=".csv,.txt">' +
    '<button class="btn primary" onclick="parseFiles()">Importa CSV</button><p id="import-result" class="status-line" role="status"></p></div>';
}

function recoverLocalDrafts() {
  if (!confirm("I carichi, le serie e le spunte salvati dalla vecchia app su questo dispositivo sono tuoi?")) return;
  try {
    const old = JSON.parse(localStorage.getItem("jdt_v8_state"));
    if (!old) return;
    for (const field of ["loads", "done", "skipped", "checks"]) {
      state[field] = { ...old[field], ...state[field] };
    }
    state.legacyAccepted = true;
    saveLocal();
    renderMain();
    setStatus("Carichi e spunte recuperati");
  } catch {
    setStatus("Impossibile leggere i dati precedenti");
  }
}

async function syncGarmin() {
  if (syncingGarmin || !currentUser) return;
  if (!navigator.onLine) { setStatus("Per sincronizzare Garmin serve una connessione"); return; }
  syncingGarmin = true;
  const button = document.getElementById("garmin-sync-button");
  if (button) button.disabled = true;
  let message = "Lettura da Garmin Connect…";
  let failed = false;
  setStatus(message);
  try {
    const { data, error } = await sb.functions.invoke("garmin-sync", { body: {} });
    if (error) {
      const payload = error.context instanceof Response ? await error.context.json().catch(() => null) : null;
      throw new Error(payload?.error || "Impossibile contattare la sincronizzazione Garmin.");
    }
    message = data.warning || data.activities + " attività aggiornate · " + data.healthDays + " giorni con misure";
    failed = Boolean(data.warning);
    await loadAllDataFromSupabase();
  } catch (error) {
    message = error.message;
    failed = true;
  } finally {
    syncingGarmin = false;
    if (["data", "recupero", "forma"].includes(state.currentTab)) renderMain();
    const status = document.getElementById("garmin-status");
    if (status) {
      status.textContent = message;
      status.className = "status-line " + (failed ? "warn" : "ok");
    }
    setStatus(message);
  }
}

function formatWorkoutDate(value) {
  return new Intl.DateTimeFormat("it-IT", { dateStyle: "medium", timeStyle: "short", timeZone }).format(new Date(value));
}

function formatKg(value) {
  return new Intl.NumberFormat("it-IT", { maximumFractionDigits: 2 }).format(value) + " kg";
}

function workoutSessions() {
  const saved = new Set(state.history.map((item) => item.id).filter(Boolean));
  const pending = state.pending.filter((item) => !saved.has(item.client_session_id))
    .map((item) => ({ ...sessionForDisplay(item), pending: true }));
  return state.history.concat(pending).sort((a,b) => Date.parse(b.date) - Date.parse(a.date));
}

function latestExerciseHtml(entry) {
  if (!entry) return "";
  const { weight, notes } = entry;
  let html = "";
  if (weight) {
    let value = formatKg(weight.kg);
    if (weight.mode === "per_hand") value += " per mano";
    if (weight.reps !== null) value += " × " + weight.reps + " rip.";
    html += '<p class="compact-note last-exercise">Ultimo carico' + (weight.legacy ? ' dalla nota' : '') +
      ' · ' + escapeHtml(value + " · " + formatWorkoutDate(weight.date)) + '</p>';
  }
  if (notes) {
    html += '<p class="compact-note last-exercise">Ultima nota · ' +
      escapeHtml(notes.text + " · " + formatWorkoutDate(notes.date)) + '</p>';
  }
  return html;
}

function exerciseDetailsHtml(detail) {
  const sets = (detail.sets || []).filter((set) => set.completed);
  const lines = sets.map((set) => {
    const kg = model.readWeight(set.kg), reps = model.readReps(set.reps);
    const values = [kg === null ? "" : formatKg(kg) + (detail.weight_mode === "per_hand" ? " per mano" : ""),
      reps === null ? "" : reps + " rip.", set.actual];
    return values.filter(Boolean).join(" × ");
  });
  let html = '<div class="history-exercise"><strong>' + escapeHtml(detail.name || "Esercizio") + '</strong>';
  if(detail.original_name)html+='<p class="compact-note">Al posto di '+escapeHtml(detail.original_name)+'</p>';
  if (detail.skipped) html += '<p class="compact-note">Saltato</p>';
  const description = lines.some(Boolean) ? lines.map((line, i) => line || "Serie " + (i + 1) + " senza dettaglio").join(" · ")
    : sets.length ? sets.length + (sets.length === 1 ? " serie completata" : " serie completate") : "";
  if (description) html += '<p>' + escapeHtml(description) + '</p>';
  if (detail.load) html += '<p class="last-exercise">Note · ' + escapeHtml(detail.load) + '</p>';
  return html + '</div>';
}

let historyFilter = "";
let historyCategory = "";
let visibleHistorySessions = 20;

function renderHistory(main) {
  const all = workoutSessions();
  const recent = model.lastExerciseEntries(all);
  const exercises = new Map();
  for (const session of all) for (const detail of session.details || []) {
    if (detail.name) exercises.set(detail.name.trim().toLowerCase(), detail.name);
  }
  const entries = [...exercises].sort((a,b) => a[1].localeCompare(b[1], "it"));
  const isExtra=session=>GUIDED_EXTRA_BLOCKS.some(block=>block.id===session.day);
  const filtered=all.filter(session=>
    (!historyCategory||(historyCategory==="extra"?isExtra(session):!isExtra(session)))&&
    (!historyFilter||historyCategory==="extra"||session.details?.some(detail=>detail.name?.trim().toLowerCase()===historyFilter)));
  let html = '<div class="day-head"><h2>Cronologia</h2><p class="compact-note">Volume = kg × ripetizioni delle serie completate con entrambi i valori.</p></div>';
  if (!all.length) {
    main.innerHTML = html + '<div class="card-box"><p>Le sedute registrate in ApolloFit compariranno qui.</p>' +
      '<button class="btn primary" onclick="go(\'A\')">Apri allenamento A</button></div>';
    return;
  }
  html+='<div class="card-box history-filter"><label for="history-category">Tipo di seduta</label><br>'+
    '<select id="history-category" onchange="setHistoryCategory(this.value)">'+
    [["","Tutte"],["workout","Allenamento e Libreria"],["extra","Extra"]].map(([key,label])=>
      '<option value="'+key+'"'+(key===historyCategory?' selected':'')+'>'+label+'</option>').join("")+'</select></div>';
  if (entries.length&&historyCategory!=="extra") {
    html += '<div class="card-box history-filter"><label for="history-exercise">Esercizio</label><br>' +
      '<select id="history-exercise" onchange="setHistoryExercise(this.value)"><option value="">Tutti gli esercizi</option>';
    for (const [key, name] of entries) html += '<option value="' + escapeHtml(key) + '"' +
      (key === historyFilter ? ' selected' : '') + '>' + escapeHtml(name) + '</option>';
    html += '</select>';
    if (historyFilter) html += latestExerciseHtml(recent.get(historyFilter)) ||
      '<p class="compact-note">Nessun carico o nota registrati per questo esercizio.</p>';
    else if (recent.size) {
      html += '<details class="recovery-session"><summary>Ultimi carichi e note per esercizio</summary>';
      for (const [key, name] of entries) if (recent.has(key)) {
        html += '<div class="history-exercise"><strong>' + escapeHtml(name) + '</strong>' + latestExerciseHtml(recent.get(key)) + '</div>';
      }
      html += '</details>';
    }
    html += '</div>';
  }
  if(!filtered.length)html+='<p class="compact-note">Nessuna seduta corrisponde al filtro.</p>';
  const linked=new Set();
  for (const [index, session] of filtered.slice(0,visibleHistorySessions).entries()) {
    const extra=isExtra(session);
    const match=extra?model.overlappingGarminActivity(session,state.garminRows??[]):null;
    const garmin=match&&!linked.has(match.garmin_activity_id)?match:null;
    if(garmin)linked.add(garmin.garmin_activity_id);
    const total = model.workoutVolume(session.details);
    const details = (session.details || []).filter((detail) =>
      (!historyFilter || detail.name?.trim().toLowerCase() === historyFilter) &&
      (detail.load || detail.skipped || detail.sets?.some((set) => set.completed)));
    html += '<details class="card-box recovery-session"' + (index === 0 ? ' open' : '') + '><summary><strong>' +
      escapeHtml(session.title) + '</strong> · ' + escapeHtml(formatWorkoutDate(session.date)) +
      (extra&&session.durationMinutes?' · '+foodNumber(session.durationMinutes," min"):
        total.counted?' · '+escapeHtml(formatKg(total.kg)):'')+'</summary>'+
      (extra?recoveryLine("Tipo","Extra")+recoveryLine("Esercizi completati",session.doneSets+"/"+session.totalSets)+
        (garmin?recoveryLine("Attività Garmin nello stesso orario",garmin.name||garmin.activity_type):""):
        recoveryLine("Volume seduta",total.counted?formatKg(total.kg):"Non disponibile")+
        recoveryLine("Serie completate",session.doneSets+"/"+session.totalSets))+
      (session.postEnergy?recoveryLine("Energia a fine seduta",session.postEnergy+"/10"):"");
    if (total.missing && total.counted) html += '<p class="compact-note">Volume parziale · ' +
      total.missing + ' serie senza peso o ripetizioni.</p>';
    if (session.pending) html += '<p class="status-line warn">In attesa di sincronizzazione</p>';
    if (!Array.isArray(session.details)) html += '<p class="compact-note">Questa seduta ha solo il riepilogo delle serie.</p>';
    html += details.map(exerciseDetailsHtml).join("") + '</details>';
  }
  if (filtered.length > visibleHistorySessions) html += '<button class="btn" onclick="showMoreHistory()">Mostra altre sedute</button>';
  main.innerHTML = html;
}

function setHistoryCategory(value) {
  historyCategory=value;
  historyFilter="";
  visibleHistorySessions=20;
  renderMain();
  document.getElementById("history-category")?.focus();
}

function setHistoryExercise(value) {
  historyFilter = value;
  visibleHistorySessions = 20;
  renderMain();
}

function showMoreHistory() {
  visibleHistorySessions += 20;
  renderMain();
}

function recoveryLine(label, value) {
  return '<div class="stat-row"><span class="k">' + escapeHtml(label) +
    '</span><span class="v">' + escapeHtml(value ?? "—") + '</span></div>';
}

function recoveryMetrics(end) {
  const recovery = model.recoveryAfter(end, state.dailyHealth, timeZone);
  if (!recovery) return "";
  const date = new Intl.DateTimeFormat("it-IT", { dateStyle: "medium", timeZone: "UTC" })
    .format(new Date(recovery.day + "T00:00:00Z"));
  const difference = (value, previous, unit) => {
    if (value == null) return "—";
    const delta = previous == null ? "" : " (" + (value > previous ? "+" : "") + (value - previous) + ")";
    return value + " " + unit + delta;
  };
  const sleep = recovery.sleep == null ? "—" : Math.floor(recovery.sleep / 60) + " h " + recovery.sleep % 60 + " min";
  const future = recovery.day > model.localDay(Date.now(), timeZone);
  let html = '<p class="compact-note">Rilevazioni Garmin del ' + escapeHtml(date) + '</p>';
  if (future) return html + '<p>La prima notte dopo la seduta è ancora da registrare.</p>';
  html += recoveryLine("Sonno", sleep);
  if (recovery.sleepScore != null) html += recoveryLine("Punteggio del sonno Garmin", recovery.sleepScore + "/100");
  html += recoveryLine("HRV notturna", difference(recovery.hrv, recovery.prior?.overnight_hrv, "ms"));
  html += recoveryLine("Frequenza a riposo del giorno", difference(recovery.restingHr, recovery.prior?.resting_hr, "bpm"));
  if (recovery.sleep == null && recovery.hrv == null && recovery.restingHr == null) {
    html += '<p class="compact-note">Misure non ancora disponibili per questa data.</p>';
  }
  return html;
}

function renderRecovery(main) {
  const visible = new Set();
  const sessions = workoutSessions().map((session) => {
    const watch = model.overlappingGarminActivity(session, state.garminRows);
    if (watch) visible.add(watch.garmin_activity_id);
    return { date: session.date, title: session.title, session, watch };
  });
  for (const watch of state.garminRows) {
    if (visible.has(watch.garmin_activity_id)) continue;
    const finish = Date.parse(watch.started_at) + (watch.duration_seconds || 0) * 1000;
    sessions.push({ date: new Date(finish).toISOString(), title: watch.name || watch.activity_type, watch });
  }
  const sorted = sessions.sort((a,b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 40);
  let html = '<div class="day-head"><h2>Recupero dopo la seduta</h2>' +
    '<p class="compact-note">Prima notte successiva e misure Garmin del giorno di risveglio. Le variazioni tra parentesi sono rispetto al giorno precedente.</p></div>';
  if (!sorted.length) html += '<div class="card-box"><p>Registra una seduta o importa un’attività da Garmin Connect.</p>' +
    '<button class="btn primary" onclick="go(\'data\')">Apri Dati</button></div>';
  for (const [index, item] of sorted.entries()) {
    html += '<details class="card-box recovery-session"' + (index === 0 ? ' open' : '') + '><summary><strong>' +
      escapeHtml(item.title) + '</strong> · ' + escapeHtml(formatWorkoutDate(item.date)) + '</summary>';
    if (item.session) {
      const session = item.session;
      const extra=GUIDED_EXTRA_BLOCKS.some(block=>block.id===session.day);
      html += recoveryLine(extra?"Esercizi completati":"Serie completate", session.doneSets + "/" + session.totalSets);
      if (extra&&session.durationMinutes)html+=recoveryLine("Durata dichiarata",session.durationMinutes+" min");
      if (session.pending) html += '<p class="status-line warn">In attesa di sincronizzazione</p>';
      if (Array.isArray(session.details)) {
        html += session.details.filter((detail) => detail.skipped || detail.load || detail.sets?.some((set) => set.completed))
          .map(exerciseDetailsHtml).join("");
      }
    }
    if (item.watch) {
      const watch = item.watch;
      html += recoveryLine(item.session ? "Attività Garmin coincidente" : "Fonte", watch.device_name || "Garmin");
      html += recoveryLine("Durata Garmin", watch.duration_seconds == null ? "—" : Math.round(watch.duration_seconds / 60) + " min");
      html += recoveryLine("Frequenza media durante l’attività", watch.average_hr == null ? "—" : watch.average_hr + " bpm");
    }
    html += recoveryMetrics(item.date) + '</details>';
  }
  main.innerHTML = html;
}

function markWorkoutStart() {
  const workout = activeWorkout();
  if (workout && workout.code !== "mob" && workout.day.kind !== "mobility" && !state.drafts[workout.key]) {
    state.drafts[workout.key] = new Date().toISOString();
  }
}

function toggleSet(key, index, seconds, timed) {
  markWorkoutStart();
  if (!state.done[key]) state.done[key] = [];
  state.done[key][index] = !model.isCompleted(state, key, index, timed);
  saveLocal();
  renderMain();
  if (state.done[key][index] && seconds > 0) startTimer(seconds);
}

function seriesInputHtml(key,index,field,label,keyboard,value) {
  return '<label>' + label + '<input data-set-field="' + field + '" aria-label="' + label + ' serie ' + (index+1) +
    '" inputmode="' + keyboard + '" maxlength="' + (field==="kg"?7:3) + '" value="' + escapeHtml(value ?? "") +
    '" oninput="setSeriesValue(\'' + key + '\',' + index + ',this)"></label>';
}

function setSeriesValue(key,index,input) {
  const field = input.dataset.setField;
  markWorkoutStart();
  if (!state.seriesInputs[key]) state.seriesInputs[key] = [];
  if (!state.seriesInputs[key][index]) state.seriesInputs[key][index] = {};
  state.seriesInputs[key][index][field] = input.value;
  const parsed = field==="kg" ? model.readWeight(input.value) : model.readReps(input.value);
  input.setAttribute("aria-invalid", Boolean(input.value.trim() && parsed===null));
  const mark = document.getElementById("set-"+key+"-"+index);
  const groupSkipped = mark.closest(".ex").classList.contains("skipped");
  const complete = !groupSkipped && model.isCompleted(state,key,index,false);
  mark.classList.toggle("on",complete);
  mark.setAttribute("aria-pressed",complete);
  saveLocal();
  updateDraftVolume();
}

function setLoadMode(key,value) {
  state.loadModes[key] = value;
  saveLocal();
  updateDraftVolume();
}

function setPostWorkoutEnergy(value) {
  const workout=activeWorkout();
  if(!workout)return;
  const energy=Number(value);
  if(Number.isInteger(energy)&&energy>=1&&energy<=10)state.postWorkoutEnergy[workout.key]=energy;
  else delete state.postWorkoutEnergy[workout.key];
  saveLocal();
}

function reusePreviousLoad(exerciseIndex,groupIndex) {
  const exercise=activeWorkout()?.day.exercises[exerciseIndex];
  if(!exercise||state.skipped[exercise.id])return;
  const original=model.exerciseGroups(exercise)[groupIndex];
  if(!original||model.groupIsTimed(original))return;
  const group=model.performedGroup(original,state);
  const weight=model.lastExerciseEntries(workoutSessions()).get(group.name.trim().toLowerCase())?.weight;
  if(!weight||weight.legacy)return;
  const inputs=state.seriesInputs[group.key]??[];
  const mode=weight.mode==="per_hand"?"per_hand":"total";
  if(inputs.some(set=>set?.kg?.trim())&&(state.loadModes[group.key]??"total")!==mode){
    setStatus("Le serie già inserite usano un’altra modalità di carico.");return;
  }
  const next=Array.from({length:group.count},(_,i)=>i).find(i=>
    !inputs[i]?.kg?.trim()&&!inputs[i]?.reps?.trim()&&!state.done[group.key]?.[i]);
  if(next===undefined){setStatus("Tutte le serie hanno già dei dati.");return;}
  markWorkoutStart();
  state.loadModes[group.key]=mode;
  inputs[next]={kg:String(weight.kg),reps:""};
  state.seriesInputs[group.key]=inputs;
  saveLocal();
  renderMain();
  document.getElementById("set-"+group.key+"-"+next)?.focus();
  setStatus("Carico ripreso. Inserisci le ripetizioni dopo la serie.");
}

function updateDraftVolume() {
  const label = document.getElementById("workout-volume");
  if (!label) return;
  const details = model.workoutSnapshot(activeWorkout().day.exercises,state);
  const total = model.workoutVolume(details);
  const completed = details.reduce((sum,item) => sum + item.sets.filter((set) => set.completed).length,0);
  label.textContent = completed + " serie completate" + (total.counted ? " · Volume " + formatKg(total.kg) : "") +
    (total.counted && total.missing ? " (parziale)" : "");
  const summary=document.getElementById("workout-finish-volume");
  if(summary)summary.textContent=label.textContent;
}

function nextExerciseHtml(id) {
  const label=id==="workout-finish"?"Fine esercizio · Riepilogo":"Fine esercizio · Successivo";
  return '<button class="btn next-exercise" type="button" onclick="jumpToExercise(\''+id+'\')">'+label+'</button>';
}

function jumpToExercise(id) {
  const target=document.getElementById(id);
  if(!target)return;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
}

function groupHasWorkoutData(key) {
  return (state.done[key]||[]).some(Boolean)||(state.actualSets[key]||[]).some(value=>value?.trim())||
    (state.seriesInputs[key]||[]).some(set=>set?.kg?.trim()||set?.reps?.trim())||Boolean(state.loads[key]?.trim());
}

function exerciseAlternativesHtml(original,performed,exerciseIndex,groupIndex) {
  const options=model.exerciseAlternatives(original);
  if(!options.length)return "";
  const locked=groupHasWorkoutData(original.key);
  const control='<label>Movimento per questa seduta<select onchange="changeExerciseAlternative('+exerciseIndex+','+groupIndex+',this.value)"'+
    (locked?' disabled':'')+'><option value="-1">'+escapeHtml(original.name)+'</option>'+
    options.map((name,i)=>'<option value="'+i+'"'+(performed.originalName&&name===performed.name?' selected':'')+'>'+escapeHtml(name)+'</option>').join("")+
    '</select></label>';
  return '<details class="exercise-guide exercise-alternatives"><summary>Attrezzatura occupata?</summary><div class="guide-content">'+control+
    '<p class="compact-note">'+(locked?'La scelta si blocca dopo aver registrato una serie, un carico o una nota.':'Scegli un carico adatto alla variante.')+'</p></div></details>';
}

function changeExerciseAlternative(exerciseIndex,groupIndex,value) {
  const original=activeWorkout()?.day.exercises[exerciseIndex];
  if(!original)return;
  const group=model.exerciseGroups(original)[groupIndex];
  if(!group||groupHasWorkoutData(group.key))return;
  const alternatives=state.exerciseAlternatives??={};
  const replacement=model.exerciseAlternatives(group)[Number(value)];
  if(replacement)alternatives[group.key]=replacement;
  else delete alternatives[group.key];
  delete state.loadModes[group.key];
  saveLocal();
  renderMain();
  jumpToExercise("workout-ex-"+exerciseIndex);
}

function executionTimerHtml(prescription,key,mode="Esecuzione") {
  const time=model.executionDuration(prescription);
  if(!time)return "";
  const seconds=state.executionSeconds[key]??time.min;
  return '<div class="execution-timer"><label>'+(mode==="Recupero"?'Secondi di recupero':'Secondi')+(time.perSide?' per lato':'')+
    '<input type="number" inputmode="numeric" id="execution-'+key+'" min="1" step="1" required value="'+escapeHtml(String(seconds))+
    '" oninput="setExecutionSeconds(\''+key+'\',this.value)"></label>'+
    '<button type="button" class="btn" onclick="startExecutionTimer(\''+key+'\''+(mode==="Recupero"?',\'Recupero\'':'')+')">'+
    (mode==="Recupero"?'Avvia recupero':'Avvia esecuzione')+'</button>'+
    (time.perSide?'<small>Avvia di nuovo quando cambi lato.</small>':'')+'</div>';
}

function setActual(key, index, value) {
  markWorkoutStart();
  if (!state.actualSets[key]) state.actualSets[key] = [];
  state.actualSets[key][index] = value;
  saveLocal();
}

async function flushWorkoutQueue() {
  if (flushing || !currentUser || !navigator.onLine || !state.pending.length) return flushing;
  const account = currentUser.id;
  flushing = (async () => {
    while (currentUser?.id === account && state.pending.length) {
      const row = state.pending[0];
      if(row.user_id!==account)return;
      const { error } = await sb.from("workout_sessions")
        .upsert(row, { onConflict: "client_session_id", ignoreDuplicates: true });
      if (error) { setStatus("Seduta in attesa di sincronizzazione"); break; }
      if (currentUser?.id !== account) return;
      state.pending = state.pending.filter((item) => item.client_session_id !== row.client_session_id);
      if (!state.history.some((item) => item.id === row.client_session_id)) state.history.unshift(sessionForDisplay(row));
      saveLocal();
    }
  })();
  try { await flushing; } catch { setStatus("Seduta in attesa di sincronizzazione"); }
  finally { flushing = null; }
}

function clearWorkout(workout, savedSession = false) {
  for (const exercise of workout.day.exercises) {
    const keys = [exercise.id, ...model.exerciseGroups(exercise).map((group) => group.key)];
    for (const key of keys) {
      delete state.done[key];
      delete state.actualSets[key];
      delete state.seriesInputs[key];
      delete state.executionSeconds[key];
      if(state.exerciseAlternatives)delete state.exerciseAlternatives[key];
      if (savedSession) delete state.loads[key];
    }
    delete state.skipped[exercise.id];
  }
  delete state.drafts[workout.key];
  delete state.postWorkoutEnergy[workout.key];
}

async function fineSeduta() {
  const workout = activeWorkout();
  if (!currentUser || !workout || workout.code === "mob" || workout.day.kind === "mobility") return;
  const { day, key, code, template } = workout;
  if (!state.drafts[key]) { setStatus("Segna almeno una serie o inserisci un carico per iniziare"); return; }
  const groups = day.exercises.filter((exercise) => !state.skipped[exercise.id]).flatMap(model.exerciseGroups)
    .map(group=>model.performedGroup(group,state));
  for (const group of groups) {
    if (model.groupIsTimed(group)) continue;
    for (const input of (state.seriesInputs[group.key] || []).slice(0,group.count)) {
      if ((input?.kg?.trim() && model.readWeight(input.kg)===null) ||
          (input?.reps?.trim() && model.readReps(input.reps)===null)) {
        setStatus("Controlla kg e ripetizioni per " + group.name);
        return;
      }
    }
  }
  const detail = model.workoutSnapshot(day.exercises, state);
  const counted = detail.filter((item) => !item.skipped).flatMap((item) => item.sets);
  const row = {
    client_session_id: crypto.randomUUID(), user_id: currentUser.id, session_date: new Date().toISOString(),
    started_at: state.drafts[key], workout_day: code, completed_sets: counted.filter((set) => set.completed).length,
    total_sets: counted.length, exercise_details: detail,
    template_id: template?.id || null,
    ...(state.postWorkoutEnergy[key]?{post_energy:state.postWorkoutEnergy[key]}:{}),
    session_title: template && template.slug !== BASE_WORKOUT_SLUG ? template.name + " · " + day.title : day.title,
  };
  state.pending.push(row);
  const saved = saveLocal();
  if (!saved && !navigator.onLine) {
    state.pending.pop();
    setStatus("Spazio locale non disponibile. Resta su questa scheda e riconnettiti per salvare.");
    return;
  }
  if (saved) {
    if(typeof stopTimer==="function"&&timerInterval)stopTimer();
    clearWorkout(workout, true);
    saveLocal();
    renderMain();
  }
  setStatus("Seduta in attesa di sincronizzazione");
  await flushWorkoutQueue();
  if (!state.pending.some((item) => item.client_session_id === row.client_session_id)) {
    if (!saved && state.drafts[key] === row.started_at) { clearWorkout(workout,true); saveLocal(); renderMain(); }
    setStatus("Seduta salvata in Supabase");
  }
}

function resetDay() {
  const workout = activeWorkout();
  if (!workout) return;
  if (!confirm("Iniziare una nuova seduta e azzerare le spunte correnti?")) return;
  if(timerInterval)stopTimer();
  if (workout.code === "mob" || workout.day.kind === "mobility") {
    for (const exercise of workout.day.exercises) delete state.checks[exercise.id];
  } else clearWorkout(workout);
  saveLocal();
  renderMain();
}
