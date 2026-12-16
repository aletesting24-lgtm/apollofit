function formProgressHtml() {
  const today=todayKey(), progress=formProgressModel.formProgress(today,timeZone,state.food,workoutSessions());
  const [recent,prior]=progress.windows;
  const selected=progress.exercises.find(exercise=>exercise.key===state.progressExercise)??progress.exercises[0];
  const supplements=recent.supplements.concat(prior.supplements);
  const pending=nutritionPending();
  const dateLabels=progress.windows.map(({start,end})=>formShortDate(start)+" – "+formShortDate(end));
  const cell=(value,unit)=>value.count?
    foodNumber(value.average,unit)+'<small>'+value.count+(value.count===1?' giorno':' giorni')+'</small>':'—';
  return '<section class="card-box form-progress" aria-labelledby="form-progress-title">'+
    '<h2 id="form-progress-title">Peso, forza e alimentazione</h2>'+
    '<table class="form-compare"><caption>Confronto degli ultimi 7 giorni con i 7 precedenti</caption><thead><tr>'+
    '<th scope="col">Media</th><th scope="col">'+dateLabels[1]+'</th><th scope="col">'+dateLabels[0]+'</th></tr></thead><tbody>'+
    [["Peso","weight"," kg"],["Calorie","calories"," kcal"],["Proteine","protein"," g"]].map(([label,key,unit])=>
      '<tr><th scope="row">'+label+'</th><td>'+cell(prior.metric[key],unit)+'</td><td>'+cell(recent.metric[key],unit)+'</td></tr>').join("")+
    '</tbody></table><p class="compact-note">Le medie usano i giorni con dati. Il diario può includere giornate parziali.</p>'+
    '<h3>Carico e ripetizioni</h3>'+
    (selected?'<label for="forma-exercise">Esercizio</label><select id="forma-exercise" onchange="selectFormExercise(this.value)">'+
      progress.exercises.map(exercise=>'<option value="'+foodValue(exercise.key)+'"'+(selected.key===exercise.key?' selected':'')+'>'+
        escapeHtml(exercise.name)+'</option>').join("")+'</select>'+
      '<div id="forma-exercise-result">'+formExerciseHtml(selected,dateLabels)+'</div>'+
      '<p class="compact-note">Per ogni settimana vedi la serie completata col carico totale più alto. A parità di carico contano più ripetizioni.</p>':
      '<p class="compact-note">Qui vedrai le serie salvate con kg e ripetizioni in Cronologia.</p>')+
    '<details class="form-progress-entry"><summary>Registra peso</summary>'+
    '<form onsubmit="saveFormWeight(event)"><div class="nutrition-grid">'+
    '<label>Data<input name="date" type="date" value="'+today+'" max="'+today+'" required></label>'+
    '<label>Peso (kg)<input name="weight" type="number" inputmode="decimal" min="30" max="350" step="0.1" required></label>'+
    '</div><button class="btn primary" type="submit">Salva peso</button></form></details>'+
    '<details class="form-progress-entry"><summary>Registra integratore</summary>'+
    '<form onsubmit="saveFormSupplement(event)">'+
    '<label>Integratore<input name="name" type="text" maxlength="100" required></label>'+
    '<label>Dose<input name="dose" type="text" maxlength="60" placeholder="Es. 1 capsula" required></label>'+
    '<div class="nutrition-grid"><label>Data<input name="date" type="date" value="'+today+'" max="'+today+'" required></label>'+
    '<label>Ora<input name="time" type="time" required></label></div>'+
    '<button class="btn primary" type="submit">Salva integratore</button></form></details>'+
    (supplements.length?'<details class="form-progress-entry"><summary>Integratori registrati ('+supplements.length+')</summary>'+
      '<ul class="form-supplements">'+supplements.map(item=>'<li><strong>'+escapeHtml(item.name)+'</strong><span>'+
        formShortDate(item.date)+' · '+escapeHtml(item.time)+' · '+escapeHtml(item.dose)+'</span></li>').join("")+'</ul></details>':'')+
    '<p id="nutrition-status" role="status">'+(Object.keys(pending.meals).length||pending.profile?'Modifiche da sincronizzare.':'')+'</p>'+
    '</section>';
}

function formShortDate(value) {
  const [,month,day]=value.split("-");
  return day+"/"+month;
}

function formExerciseHtml(exercise, dateLabels) {
  return '<dl class="nutrition-totals">'+[1,0].map(index=>{
    const set=exercise.periods[index];
    return '<div><dt>'+dateLabels[index]+'</dt><dd>'+(set?
      foodNumber(set.kg," kg")+' × '+set.reps+' rip.<small>'+formShortDate(set.date)+'</small>':'—')+'</dd></div>';
  }).join("")+'</dl>';
}

function selectFormExercise(key) {
  state.progressExercise=key;
  saveLocal();
  const progress=formProgressModel.formProgress(todayKey(),timeZone,state.food,workoutSessions());
  const exercise=progress.exercises.find(entry=>entry.key===key);
  if(exercise)document.getElementById("forma-exercise-result").innerHTML=formExerciseHtml(exercise,
    progress.windows.map(({start,end})=>formShortDate(start)+" – "+formShortDate(end)));
}

function saveFormWeight(event) {
  event.preventDefault();
  const values=new FormData(event.currentTarget);
  const date=values.get("date"), weight=Number(values.get("weight"));
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date>todayKey()||!(weight>=30&&weight<=350))return;
  saveFormRecord(date,"peso",{weight},"Peso salvato.");
}

function saveFormSupplement(event) {
  event.preventDefault();
  const values=new FormData(event.currentTarget);
  const date=values.get("date"), time=values.get("time"), name=values.get("name").trim(), dose=values.get("dose").trim();
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date>todayKey()||!/^\d{2}:\d{2}$/.test(time)||!name||!dose) {
    setNutritionStatus("Indica nome, dose, data e orario.");
    return;
  }
  saveFormRecord(date,"integratore:"+crypto.randomUUID(),{name,dose,time},"Integratore salvato.");
}

function saveFormRecord(date,type,detail,message) {
  applyFoodRow({log_date:date,meal_type:type,meal_detail:detail},true);
  queueFoodWrite(date,type,{meal_detail:detail});
  const section=document.querySelector(".form-progress");
  section.outerHTML=formProgressHtml();
  setNutritionStatus(message+(navigator.onLine?"":" In attesa di connessione."));
}
