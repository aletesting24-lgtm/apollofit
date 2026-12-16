"use strict";

const BASE_WORKOUT_SLUG = "snowboard-forza-potenza-abc";
const WORKOUT_CATEGORIES = {
  preparazione_atletica: "Preparazione atletica", forza: "Forza", ipertrofia: "Ipertrofia",
  potenza: "Potenza", endurance: "Endurance", mobilita: "Mobilità", recupero: "Recupero",
};

function activeWorkout() {
  const tab = state.currentTab;
  if (tab === "template-session") {
    const selection = state.templateSelection;
    const template = state.templates.find((item) => item.id === selection?.id);
    const day = template && model.templateSession(template, selection.code);
    return day ? { day, key: template.id + ":" + selection.code, code: selection.code, template } : null;
  }
  const day = PROGRAM[tab];
  if (!day) return null;
  const template = state.templates.find((item) => item.slug === BASE_WORKOUT_SLUG && item.version === 1);
  return { day, key: tab, code: tab, template };
}

function renderLibrary(main) {
  let html = '<div class="day-head"><h2>Libreria</h2></div>';
  if (state.libraryDraft) {
    main.innerHTML = html + templateEditorHtml(state.libraryDraft);
    return;
  }
  if (!state.templates.length) {
    main.innerHTML = html + '<div class="card-box"><p>Nessun modello disponibile.</p>' +
      '<button class="btn" onclick="refreshAppData()">Ricarica libreria</button></div>';
    return;
  }
  for (const [index, template] of state.templates.entries()) {
    const definition = template.definition;
    const sessions = definition.sessions.filter((session) => session.kind === "workout");
    const summary = [WORKOUT_CATEGORIES[template.category], template.primary_sport?.replace(/_/g," "),
      sessions.length + (sessions.length === 1 ? " seduta" : " sedute")].filter(Boolean).join(" · ");
    html += '<details class="card-box recovery-session"' + (index === 0 ? ' open' : '') + '><summary><strong>' +
      escapeHtml(template.name) + '</strong></summary><p class="compact-note">' + escapeHtml(summary) + '</p>';
    for (const [sessionIndex, session] of definition.sessions.entries()) {
      html += '<button type="button" class="btn" onclick="openTemplateSession(' + index + ',' + sessionIndex + ')">' +
        escapeHtml(session.name) + '</button> ';
    }
    html += '<p><button type="button" class="btn primary" onclick="duplicateTemplate(' + index + ')">Duplica modello</button></p></details>';
  }
  main.innerHTML = html;
}

function openTemplateSession(index, sessionIndex) {
  const template = state.templates[index];
  const session = template?.definition.sessions[sessionIndex];
  if (!session) return;
  if (template.slug === BASE_WORKOUT_SLUG && template.version === 1 && PROGRAM[session.code]) {
    go(session.code);
    return;
  }
  state.templateSelection = { id: template.id, code: session.code };
  go("template-session");
}

function duplicateTemplate(index) {
  const template = state.templates[index];
  if (!template) return;
  const definition = structuredClone(template.definition);
  definition.name = (template.name.slice(0,92) + " (copia)");
  state.libraryDraft = { id: crypto.randomUUID(), copiedFrom: template.id, definition };
  saveLocal();
  renderMain();
}

function setTemplateInfo(field,value) {
  const definition = state.libraryDraft.definition;
  if (field === "sport") definition.sports.primary = value.trim() || null;
  else definition[field] = value;
  saveLocal();
}

function editTemplateSession(index,field,value) {
  state.libraryDraft.definition.sessions[index][field] = value;
  saveLocal();
}

function editTemplateExercise(s,b,e,field,value) {
  const block = state.libraryDraft.definition.sessions[s].blocks[b];
  const exercise = block.exercises[e];
  if (field === "rest_seconds") block.rest_seconds = value === "" ? null : Number(value);
  else if (field === "note") block.source_cues.note = value;
  else if (field === "name") {
    exercise.name = value;
    exercise.exercise_key = value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
      .replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"") || exercise.id;
  } else if (field === "sets") exercise.sets = Number(value);
  else if (field === "unit") {
    exercise.target.unit = value;
    exercise.tracking = value === "seconds" ? "time" : "load_reps";
  } else if (field === "per_side") exercise.target.per_side = value;
  else exercise.target[field] = Number(value);
  saveLocal();
}

function addTemplateExercise(sessionIndex) {
  const session = state.libraryDraft.definition.sessions[sessionIndex];
  const id = "exercise-" + crypto.randomUUID();
  session.blocks.push({
    kind: "single", rest_seconds: null, prescription_text: "",
    source_cues: { breathing: "", posture: "", note: "", goal: "" },
    exercises: [{id, exercise_key:id, name:"", sets:3, target:{unit:"reps",min:8,max:8,per_side:false},rir:null,tracking:"load_reps"}],
  });
  saveLocal();
  renderLibraryEditorAt(sessionIndex);
}

function removeTemplateExercise(s,b,e) {
  const blocks = state.libraryDraft.definition.sessions[s].blocks;
  const block = blocks[b];
  block.exercises.splice(e,1);
  if (!block.exercises.length) blocks.splice(b,1);
  else block.kind = block.exercises.length===1 ? "single" : "superset";
  saveLocal();
  renderLibraryEditorAt(s);
}

function renderLibraryEditorAt(index) {
  renderMain();
  const section = document.getElementById("template-day-"+index);
  if (section) section.open = true;
}

function cancelTemplateDraft() {
  if (!confirm("Scartare questa bozza?")) return;
  state.libraryDraft = null;
  saveLocal();
  renderMain();
}

function templateEditorHtml(draft) {
  const definition = draft.definition;
  let html = '<form class="template-editor" onsubmit="saveTemplateCopy(event)"><div class="card-box"><h3>Nuovo modello</h3>' +
    '<div class="field"><label>Nome<input required maxlength="100" value="' + escapeHtml(definition.name) +
    '" oninput="setTemplateInfo(\'name\',this.value)"></label></div>' +
    '<div class="field"><label>Categoria<select onchange="setTemplateInfo(\'category\',this.value)">';
  for (const [value,name] of Object.entries(WORKOUT_CATEGORIES)) {
    html += '<option value="' + value + '"' + (definition.category===value?' selected':'') + '>' + name + '</option>';
  }
  html += '</select></label></div><div class="field"><label>Sport<input maxlength="60" value="' +
    escapeHtml(definition.sports.primary || "") + '" oninput="setTemplateInfo(\'sport\',this.value)"></label></div></div>';
  for (const [s,session] of definition.sessions.entries()) {
    html += '<details id="template-day-' + s + '" class="card-box recovery-session"><summary>' + escapeHtml(session.name) + '</summary>' +
      '<div class="field"><label>Titolo seduta<input required maxlength="100" oninvalid="this.closest(\'details\').open=true" value="' + escapeHtml(session.name) +
      '" oninput="editTemplateSession(' + s + ',\'name\',this.value)"></label></div>';
    for (const [b,block] of session.blocks.entries()) {
      if (block.kind==="superset") html += '<p class="compact-note">Superserie</p>';
      for (const [e,exercise] of block.exercises.entries()) {
        const args = s + "," + b + "," + e;
        const field = (label,key,value,min,max) => '<label>' + label + '<input type="number" min="' + min +
          '" max="' + max + '" value="' + (value ?? "") + '" oninput="editTemplateExercise(' + args + ',\'' + key + '\',this.value)"></label>';
        html += '<div class="history-exercise"><div class="field"><label>Esercizio<input required maxlength="100" oninvalid="this.closest(\'details\').open=true" value="' + escapeHtml(exercise.name) +
          '" oninput="editTemplateExercise(' + args + ',\'name\',this.value)"></label></div>' +
          '<div class="set-entry">' + field("Serie","sets",exercise.sets,1,100) +
          field("Da","min",exercise.target.min,1,9999) + field("A","max",exercise.target.max,1,9999) + '</div>' +
          '<div class="field"><label>Unità<select onchange="editTemplateExercise(' + args + ',\'unit\',this.value)">' +
          '<option value="reps">Ripetizioni</option><option value="seconds"' + (exercise.target.unit==="seconds"?' selected':'') +
          '>Secondi</option></select></label></div>' +
          '<label><input type="checkbox"' + (exercise.target.per_side?' checked':'') + ' onchange="editTemplateExercise(' +
          args + ',\'per_side\',this.checked)"> Per lato</label>';
        if (e===0) html += '<div class="field">' + field("Recupero (secondi)","rest_seconds",block.rest_seconds,0,9999) +
          '<label>Nota del modello<input maxlength="400" value="' + escapeHtml(block.source_cues.note) +
          '" oninput="editTemplateExercise(' + args + ',\'note\',this.value)"></label></div>';
        html += '<button type="button" class="btn" onclick="removeTemplateExercise(' + args + ')">Rimuovi esercizio</button></div>';
      }
    }
    html += '<button type="button" class="btn" onclick="addTemplateExercise(' + s + ')">Aggiungi esercizio</button></details>';
  }
  return html + '<div class="card-box"><button type="submit" class="btn primary">Salva modello</button> ' +
    '<button type="button" class="btn" onclick="cancelTemplateDraft()">Annulla</button>' +
    '<p id="template-save-status" class="status-line" role="status"></p></div></form>';
}

async function saveTemplateCopy(event) {
  event.preventDefault();
  if (!currentUser || !state.libraryDraft) return;
  const form = event.currentTarget;
  const status = document.getElementById("template-save-status");
  if (!navigator.onLine) { status.textContent = "Bozza conservata. Riconnettiti per salvarla in Libreria."; return; }
  const draft = state.libraryDraft;
  const definition = structuredClone(draft.definition);
  definition.name = definition.name.trim();
  if (!definition.name) { status.textContent = "Inserisci il nome del modello."; return; }
  const valid = definition.sessions.every((session) => session.name.trim() && session.blocks.length &&
    session.blocks.every((block) => block.exercises.every((exercise) => exercise.name.trim() &&
      [exercise.sets,exercise.target.min,exercise.target.max].every((value) => Number.isInteger(value) && value>0) &&
      exercise.sets<=100 && exercise.target.min<=exercise.target.max)));
  if (!valid) { status.textContent = "Controlla titoli, esercizi, serie e intervalli della copia."; return; }
  const account = currentUser.id;
  definition.slug = "modello-" + draft.id;
  definition.version = 1;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const { error } = await sb.from("workout_templates").upsert({
      id: draft.id, user_id: account, copied_from: draft.copiedFrom, slug: definition.slug,
      version: definition.version, name: definition.name, category: definition.category,
      primary_sport: definition.sports.primary, definition,
    }, {onConflict:"id",ignoreDuplicates:true});
    if (error) throw error;
    const saved = await sb.from("workout_templates").select("*").eq("id",draft.id).eq("user_id",account).single();
    if (saved.error) throw saved.error;
    if (currentUser?.id !== account) return;
    state.templates = [saved.data,...state.templates.filter((template) => template.id!==draft.id)];
    state.libraryDraft = null;
    saveLocal();
    renderMain();
    setStatus("Modello salvato in Libreria");
  } catch {
    status.textContent = "Salvataggio non confermato. La bozza è ancora disponibile.";
  } finally {
    button.disabled = false;
  }
}
