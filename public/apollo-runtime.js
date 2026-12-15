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
  const cloud = new Set(state.history.map((item) => item.id).filter(Boolean));
  const pending = state.pending.filter((item) => !cloud.has(item.client_session_id)).map(sessionForDisplay);
  const visible = new Set();
  const sessions = state.history.concat(pending).map((session) => {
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
      html += recoveryLine("Serie completate", session.doneSets + "/" + session.totalSets);
      if (pending.includes(session)) html += '<p class="status-line warn">In attesa di sincronizzazione</p>';
      if (Array.isArray(session.details)) {
        html += '<ul>';
        for (const detail of session.details) {
          const sets = Array.isArray(detail.sets) ? detail.sets : [];
          const completed = sets.filter((set) => set.completed);
          const actual = completed.map((set) => set.actual).filter(Boolean);
          const parts = [detail.name, detail.skipped ? "saltato" : completed.length + "/" + sets.length + " serie", detail.load];
          if (actual.length) parts.push(actual.join(" / "));
          html += '<li>' + escapeHtml(parts.filter(Boolean).join(" · ")) + '</li>';
        }
        html += '</ul>';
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
  const day = state.currentTab;
  if (PROGRAM[day] && day !== "mob" && !state.drafts[day]) state.drafts[day] = new Date().toISOString();
}

function toggleSet(key, index, seconds) {
  markWorkoutStart();
  if (!state.done[key]) state.done[key] = [];
  state.done[key][index] = !state.done[key][index];
  saveLocal();
  renderMain();
  if (state.done[key][index] && seconds > 0) startTimer(seconds);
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
    for (const row of state.pending.slice()) {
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

function clearWorkout(day) {
  for (const exercise of PROGRAM[day].exercises) {
    const keys = [exercise.id, ...model.exerciseGroups(exercise).map((group) => group.key)];
    for (const key of keys) {
      delete state.done[key];
      delete state.actualSets[key];
    }
    delete state.skipped[exercise.id];
  }
  delete state.drafts[day];
}

async function fineSeduta() {
  const day = state.currentTab;
  if (!currentUser || !PROGRAM[day] || day === "mob") return;
  if (!state.drafts[day]) { setStatus("Segna almeno una serie o inserisci un carico per iniziare"); return; }
  const detail = model.workoutSnapshot(PROGRAM[day].exercises, state);
  const counted = detail.filter((item) => !item.skipped).flatMap((item) => item.sets);
  const row = {
    client_session_id: crypto.randomUUID(), user_id: currentUser.id, session_date: new Date().toISOString(),
    started_at: state.drafts[day], workout_day: day, completed_sets: counted.filter((set) => set.completed).length,
    total_sets: counted.length, exercise_details: detail,
  };
  state.pending.push(row);
  const saved = saveLocal();
  if (!saved && !navigator.onLine) {
    state.pending.pop();
    setStatus("Spazio locale non disponibile. Resta su questa scheda e riconnettiti per salvare.");
    return;
  }
  if (saved) {
    clearWorkout(day);
    saveLocal();
    renderMain();
  }
  setStatus("Seduta in attesa di sincronizzazione");
  await flushWorkoutQueue();
  if (!state.pending.some((item) => item.client_session_id === row.client_session_id)) {
    if (!saved && state.drafts[day] === row.started_at) { clearWorkout(day); saveLocal(); renderMain(); }
    setStatus("Seduta salvata in Supabase");
  }
}

function resetDay() {
  const day = state.currentTab;
  if (!PROGRAM[day]) return;
  if (!confirm("Iniziare una nuova seduta e azzerare le spunte correnti?")) return;
  if (day === "mob") state.checks = {};
  else clearWorkout(day);
  saveLocal();
  renderMain();
}
