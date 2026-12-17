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
  const day = Object.hasOwn(PROGRAM,tab)?PROGRAM[tab]:null;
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
  if (state.libraryGenerator) {
    main.innerHTML = html + generatorFormHtml(state.generatorSelection);
    return;
  }
  html += '<div class="card-box"><button type="button" class="btn primary" onclick="showWorkoutGenerator(true)">Genera allenamento</button></div>';
  if (!state.templates.length) {
    main.innerHTML = html + '<div class="card-box"><p>Nessun modello disponibile.</p>' +
      '<button class="btn" onclick="refreshAppData()">Ricarica libreria</button></div>';
    return;
  }
  for (const [index, template] of state.templates.entries()) {
    const definition = template.definition;
    const sessions = definition.sessions.filter((session) => session.kind === "workout");
    const goal = definition.generation?.goal;
    const summary = [generatorModel.GENERATOR_GOALS[goal] ?? WORKOUT_CATEGORIES[template.category], template.primary_sport?.replace(/_/g," "),
      sessions.length + (sessions.length === 1 ? " seduta" : " sedute"),
      template.primary_sport==="trail_running" && goal==="definizione" ? "Trail extra" : ""].filter(Boolean).join(" · ");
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

function showWorkoutGenerator(open) {
  state.libraryGenerator = open;
  saveLocal();
  renderMain();
}

function generatorOptions(options,selected) {
  return Object.entries(options).map(([key,label]) => '<option value="' + escapeHtml(key) + '"' +
    (selected===key ? ' selected' : '') + '>' + escapeHtml(label) + '</option>').join("");
}

function goalOptions(sport,selected) {
  return generatorOptions(Object.fromEntries(generatorModel.SPORT_GOALS[sport].map((key) =>
    [key,generatorModel.GENERATOR_GOALS[key]])),selected);
}

function updateGeneratorGoals(sport) {
  const field = document.getElementById("generator-goal");
  field.innerHTML = goalOptions(sport,field.value);
  document.getElementById("generator-phase-field").hidden = sport!=="snowboard";
}

function generatorFormHtml(saved={}) {
  const sport = Object.hasOwn(generatorModel.GENERATOR_SPORTS,saved.sport) ? saved.sport : "trail_running";
  let html = '<form class="template-editor card-box" onsubmit="createGeneratedDraft(event)"><h3>Genera allenamento</h3>' +
    '<p class="compact-note">Ogni seduta ha un massimo stimato di 45 minuti. Il trail resta extra quando scegli Definizione full body.</p>' +
    '<div class="field"><label>Sport<select name="sport" onchange="updateGeneratorGoals(this.value)">' +
    generatorOptions(generatorModel.GENERATOR_SPORTS,sport) + '</select></label></div>' +
    '<div class="field"><label>Obiettivo<select id="generator-goal" name="goal">' + goalOptions(sport,saved.goal) + '</select></label></div>' +
    '<div class="field"><label>Giorni a settimana<select name="days">' +
    generatorOptions({1:"1 giorno",2:"2 giorni",3:"3 giorni"},String(saved.days??3)) + '</select></label></div>' +
    '<div class="field" id="generator-phase-field"' + (sport==="snowboard" ? '' : ' hidden') + '><label>Fase<select name="phase">' +
    generatorOptions({in_stagione:"In stagione",prestagione:"Prestagione"},saved.phase??"in_stagione") + '</select></label></div>' +
    '<fieldset class="generator-choices"><legend>Attrezzatura disponibile</legend><p class="compact-note">Il corpo libero è sempre disponibile.</p>';
  for (const [key,label] of Object.entries(generatorModel.GENERATOR_EQUIPMENT)) {
    html += '<label><input type="checkbox" name="equipment" value="' + key + '"' +
      (saved.equipment?.includes(key) ? ' checked' : '') + '> ' + label + '</label>';
  }
  html += '</fieldset><details class="recovery-session"><summary>Escludi esercizi</summary><div class="generator-choices">';
  for (const item of generatorModel.GENERATOR_EXERCISES) {
    html += '<label><input type="checkbox" name="excluded" value="' + item.key + '"' +
      (saved.excluded?.includes(item.key) ? ' checked' : '') + '> ' + item.name + '</label>';
  }
  return html + '</div></details><p><button class="btn primary" type="submit">Genera anteprima</button> ' +
    '<button class="btn" type="button" onclick="showWorkoutGenerator(false)">Annulla</button></p>' +
    '<p id="generator-status" class="status-line" role="status"></p></form>';
}

function createGeneratedDraft(event) {
  event.preventDefault();
  const fields = new FormData(event.currentTarget);
  const selection = {
    sport:fields.get("sport"),goal:fields.get("goal"),days:Number(fields.get("days")),phase:fields.get("phase"),
    equipment:fields.getAll("equipment"),excluded:fields.getAll("excluded"),
  };
  state.generatorSelection = selection;
  saveLocal();
  try {
    const definition = generatorModel.generateWorkoutTemplate(selection);
    state.libraryDraft = { id:crypto.randomUUID(), copiedFrom:null, definition };
    state.libraryGenerator = false;
    saveLocal();
    renderMain();
  } catch (error) {
    document.getElementById("generator-status").textContent = error.message;
  }
}

function reviewTimeLabel(session,cap) {
  const minutes = Math.ceil(generatorModel.estimateSessionSeconds(session)/60);
  return " · " + minutes + " min stimati" + (minutes>cap ? " · supera "+cap+" min" : "");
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
    const previousKey = exercise.exercise_key;
    exercise.name = value;
    exercise.exercise_key = model.exerciseKey(value) || exercise.id;
    if (previousKey!==exercise.exercise_key) {
      exercise.guidance = model.exerciseGuidance(value);
      const editor = document.getElementById("guide-editor-"+s+"-"+b+"-"+e);
      if (editor) for (const input of editor.querySelectorAll("[data-guide-field]")) {
        const content = exercise.guidance[input.dataset.guideField];
        input.value = Array.isArray(content) ? content.join(", ") : content;
      }
    }
  } else if (field === "sets") exercise.sets = Number(value);
  else if (field === "unit") {
    exercise.target.unit = value;
    exercise.tracking = value === "seconds" ? "time" : "load_reps";
  } else if (field === "per_side") exercise.target.per_side = value;
  else exercise.target[field] = Number(value);
  const definition = state.libraryDraft.definition;
  const duration = document.getElementById("template-time-"+s);
  if (definition.generation && duration) duration.textContent = reviewTimeLabel(definition.sessions[s],definition.generation.max_minutes);
  saveLocal();
}

function editExerciseGuide(s,b,e,field,value) {
  const exercise = state.libraryDraft.definition.sessions[s].blocks[b].exercises[e];
  if (!exercise.guidance) exercise.guidance = model.exerciseGuidance(exercise.name);
  exercise.guidance[field] = field==="muscles" ? value.split(",").map((name)=>name.trim()).filter(Boolean) : value;
  saveLocal();
}

function exerciseGuideEditor(s,b,e,exercise) {
  const guidance = model.exerciseGuidance(exercise.name,exercise.guidance);
  const fields = {technique:"Tecnica",muscles:"Muscoli, separati da virgola",breathing:"Respirazione",advice:"Consiglio"};
  let html = '<details class="guide-editor" id="guide-editor-' + s + '-' + b + '-' + e + '"><summary>Guida esercizio</summary>';
  for (const [field,label] of Object.entries(fields)) {
    const value = Array.isArray(guidance[field]) ? guidance[field].join(", ") : guidance[field];
    html += '<div class="field"><label>' + label + '<textarea maxlength="400" data-guide-field="' + field +
      '" oninput="editExerciseGuide(' + s + ',' + b + ',' + e + ',\'' + field + '\',this.value)">' +
      escapeHtml(value) + '</textarea></label></div>';
  }
  return html + '</details>';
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
  const generation = definition.generation;
  let html = '<form class="template-editor" onsubmit="saveTemplateCopy(event)"><div class="card-box"><h3>' +
    (generation ? "Anteprima da rivedere" : "Nuovo modello") + '</h3>' +
    (generation ? '<p class="compact-note">Controlla ogni seduta e le proposte nuove. Le stime comprendono riscaldamento, pause, cambi e tre minuti di margine.</p>' : '') +
    (definition.sports.primary==="trail_running" && generation?.goal==="definizione" ?
      '<p class="compact-note">L’uscita trail resta fuori dalle sedute full body.</p>' : '') +
    '<div class="field"><label>Nome<input required maxlength="100" value="' + escapeHtml(definition.name) +
    '" oninput="setTemplateInfo(\'name\',this.value)"></label></div>' +
    '<div class="field"><label>Categoria<select onchange="setTemplateInfo(\'category\',this.value)">';
  for (const [value,name] of Object.entries(WORKOUT_CATEGORIES)) {
    html += '<option value="' + value + '"' + (definition.category===value?' selected':'') + '>' + name + '</option>';
  }
  html += '</select></label></div><div class="field"><label>Sport<input maxlength="60" value="' +
    escapeHtml(definition.sports.primary || "") + '" oninput="setTemplateInfo(\'sport\',this.value)"></label></div></div>';
  for (const [s,session] of definition.sessions.entries()) {
    html += '<details id="template-day-' + s + '" class="card-box recovery-session"' + (generation && s===0 ? ' open' : '') +
      '><summary>' + escapeHtml(session.name) + (generation ? '<span id="template-time-' + s + '">' +
      escapeHtml(reviewTimeLabel(session,generation.max_minutes)) + '</span>' : '') + '</summary>' +
      '<div class="field"><label>Titolo seduta<input required maxlength="100" oninvalid="this.closest(\'details\').open=true" value="' + escapeHtml(session.name) +
      '" oninput="editTemplateSession(' + s + ',\'name\',this.value)"></label></div>';
    for (const [b,block] of session.blocks.entries()) {
      if (block.kind==="superset") html += '<p class="compact-note">Superserie</p>';
      for (const [e,exercise] of block.exercises.entries()) {
        const args = s + "," + b + "," + e;
        const catalogItem = generation && generatorModel.GENERATOR_EXERCISES.find((item)=>item.key===exercise.exercise_key);
        const field = (label,key,value,min,max) => '<label>' + label + '<input type="number" min="' + min +
          '" max="' + max + '" value="' + (value ?? "") + '" oninput="editTemplateExercise(' + args + ',\'' + key + '\',this.value)"></label>';
        html += '<div class="history-exercise"><div class="field"><label>Esercizio<input required maxlength="100" oninvalid="this.closest(\'details\').open=true" value="' + escapeHtml(exercise.name) +
          '" onchange="editTemplateExercise(' + args + ',\'name\',this.value)"></label></div>' +
          (catalogItem && !catalogItem.known ? '<p class="compact-note">Proposta nuova rispetto a Snowboard A/B/C</p>' : '') +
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
        html += exerciseGuideEditor(s,b,e,exercise) +
          '<button type="button" class="btn" onclick="removeTemplateExercise(' + args + ')">Rimuovi esercizio</button></div>';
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
  for (const [s,session] of definition.sessions.entries()) {
    for (const [b,block] of session.blocks.entries()) for (const [e,exercise] of block.exercises.entries()) {
      exercise.guidance = model.exerciseGuidance(exercise.name,exercise.guidance);
      const {technique,muscles,breathing,advice} = exercise.guidance;
      if (!technique || !muscles.length || !breathing || !advice) {
        status.textContent = "Completa la guida per " + exercise.name + ".";
        const day = document.getElementById("template-day-"+s);
        const editor = document.getElementById("guide-editor-"+s+"-"+b+"-"+e);
        if (day && editor) {
          day.open=true;
          editor.open=true;
          editor.scrollIntoView({block:"start"});
        }
        return;
      }
    }
  }
  if (definition.generation) {
    const cap = definition.generation.max_minutes;
    const longSession = definition.sessions.find((session)=>generatorModel.estimateSessionSeconds(session)>cap*60);
    if (longSession) {
      status.textContent = "La stima di " + longSession.name + " supera " + cap + " minuti. Riduci il lavoro previsto nella seduta.";
      return;
    }
    for (const session of definition.sessions) for (const block of session.blocks) {
      block.prescription_text = generatorModel.formatBlockPrescription(block);
    }
  }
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
