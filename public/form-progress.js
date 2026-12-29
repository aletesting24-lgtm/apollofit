function currentFormProgress() {
  return formProgressModel.formProgress(todayKey(),timeZone,state.food,workoutSessions(),state.nutritionProfile,state.garminRows);
}

const formChartMetrics={weight:"Peso",force:"Forza",energy:"Energia nei giorni di allenamento",protein:"Proteine"};

function formProgressHtml() {
  const today=todayKey(), progress=currentFormProgress();
  const [recent,prior]=progress.windows;
  const selected=progress.exercises.find(exercise=>exercise.key===state.progressExercise)??progress.exercises[0];
  const supplements=recent.supplements.concat(prior.supplements);
  const pending=nutritionPending();
  const dateLabels=progress.windows.map(({start,end})=>formShortDate(start)+" – "+formShortDate(end));
  const metric=state.progressMetric??"weight";
  const todayMeals=nutritionModel.sumMeals(Object.values(state.food[today]?.meals??{}));
  const cell=(value,unit)=>value.count?
    foodNumber(value.average,unit)+'<small>'+value.count+(value.count===1?' giorno':' giorni')+'</small>':'—';
  return '<section class="card-box form-progress" aria-labelledby="form-progress-title">'+
    '<h2 id="form-progress-title">Peso, forza e alimentazione</h2>'+
    '<p class="forma-food-today"><strong>Alimentazione di oggi</strong><br>'+
    (todayMeals.kcal===null&&todayMeals.protein===null?"In attesa dei valori dei pasti.":foodNumber(todayMeals.kcal," kcal")+
    ' · '+foodNumber(todayMeals.protein," g di proteine"))+'</p>'+
    '<div id="forma-summary">'+formSummaryHtml(progress,selected)+'</div>'+
    '<details class="form-progress-entry"><summary>Grafico su 8 settimane</summary>'+
    '<label for="forma-metric">Mostra nel grafico</label><select id="forma-metric" onchange="selectFormMetric(this.value)">'+
    Object.entries(formChartMetrics).map(([key,label])=>'<option value="'+key+'"'+(key===metric?' selected':'')+'>'+label+'</option>').join("")+
    '</select><div id="forma-chart">'+formChartHtml(progress,selected,metric)+'</div></details>'+
    '<details class="form-progress-entry"><summary>Confronto tra le ultime due settimane</summary>'+
    '<table class="form-compare"><caption>Confronto degli ultimi 7 giorni con i 7 precedenti</caption><thead><tr>'+
    '<th scope="col">Media</th><th scope="col">'+dateLabels[1]+'</th><th scope="col">'+dateLabels[0]+'</th></tr></thead><tbody>'+
    [["Peso","weight"," kg"],["Calorie","calories"," kcal"],["Proteine","protein"," g"]].map(([label,key,unit])=>
      '<tr><th scope="row">'+label+'</th><td>'+cell(prior.metric[key],unit)+'</td><td>'+cell(recent.metric[key],unit)+'</td></tr>').join("")+
    '</tbody></table><p class="compact-note">Le medie usano i giorni con dati. Il diario può includere giornate parziali.</p></details>'+
    '<details class="form-progress-entry"><summary>Carico e ripetizioni per esercizio</summary>'+
    (selected?'<label for="forma-exercise">Esercizio</label><select id="forma-exercise" onchange="selectFormExercise(this.value)">'+
      progress.exercises.map(exercise=>'<option value="'+foodValue(exercise.key)+'"'+(selected.key===exercise.key?' selected':'')+'>'+
        escapeHtml(exercise.name)+'</option>').join("")+'</select>'+
      '<div id="forma-exercise-result">'+formExerciseHtml(selected,dateLabels)+'</div>'+
      '<p class="compact-note">Per ogni settimana vedi la serie completata col carico totale più alto. A parità di carico contano più ripetizioni.</p>':
      '<p class="compact-note">Qui vedrai le serie salvate con kg e ripetizioni in Cronologia.</p>')+'</details>'+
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

function formSummaryHtml(progress,exercise) {
  const {weight,force,energy}=formProgressModel.progressSummary(progress,exercise);
  const weightText=weight?'<strong>'+({stable:"Sostanzialmente stabile",up:"In aumento",down:"In calo"}[weight.status])+
    '</strong> · '+foodNumber(weight.from," kg")+' → '+foodNumber(weight.to," kg"):
    "Servono almeno 2 pesate in ciascuna di 2 settimane.";
  const forceText=force?'<strong>'+({stable:"Stabile",up:"In miglioramento",down:"In calo",mixed:"Carico e ripetizioni cambiano in direzioni diverse"}[force.status])+
    '</strong> · '+escapeHtml(exercise.name)+'<br>'+formSetLabel(force.first)+' → '+formSetLabel(force.latest):
    "Servono serie con kg e ripetizioni dello stesso esercizio in 2 settimane.";
  const energyText=energy.status?'<strong>'+({below:"Sotto la stima",near:"Vicino alla stima",above:"Sopra la stima"}[energy.status])+
    '</strong> · '+foodNumber(Math.round(energy.actual))+' vs '+foodNumber(Math.round(energy.target)," kcal/giorno")+
    '<br>'+energy.count+' giornate complete con Garmin negli ultimi 14 giorni.':
    "Servono 3 giornate complete con calorie Garmin negli ultimi 14 giorni ("+energy.count+"/3).";
  return '<dl class="forma-summary-list">'+[["Peso",weightText],["Forza",forceText],["Energia e allenamento",energyText]]
    .map(([label,body])=>'<div><dt>'+label+'</dt><dd>'+body+'</dd></div>').join("")+'</dl>';
}

function formSetLabel(set) {
  return foodNumber(set.kg," kg")+" × "+set.reps+" rip.";
}

function formChartHtml(progress,exercise,metric) {
  const unit={weight:" kg",force:" kg",energy:" kcal",protein:" g"}[metric];
  const points=progress.windows.map((week,index)=>{
    const set=exercise?.periods[index];
    if(metric==="force")return {date:week.start,value:set?.kg??null,description:set?formSetLabel(set):""};
    if(metric==="energy"){
      const count=week.trainingEnergy.length;
      const mean=key=>count?Math.round(week.trainingEnergy.reduce((sum,day)=>sum+day[key],0)/count):null;
      return {date:week.start,value:mean("actual"),reference:mean("target"),count};
    }
    return {date:week.start,value:week.metric[metric].average,count:week.metric[metric].count};
  }).reverse();
  const values=points.flatMap(({value,reference})=>[value,reference].filter(Number.isFinite));
  if(!values.length)return '<p class="compact-note">Quando avrai dati, qui compariranno le settimane registrate.</p>';
  const isWeight=metric==="weight";
  const low=isWeight?Math.floor(Math.min(...values))-1:0;
  const high=Math.max(low+1,Math.ceil(Math.max(...values))+(isWeight?1:0));
  const height=value=>((value-low)/(high-low)*100).toFixed(2)+"%";
  const bar=(value,variant)=>Number.isFinite(value)?'<span class="forma-chart-bar '+variant+'" style="--height:'+height(value)+'"></span>':'';
  return '<figure class="forma-chart-figure"><figcaption>'+formChartMetrics[metric]+
    (metric==="force"&&exercise?" · "+escapeHtml(exercise.name):"")+
    ' · scala '+foodNumber(low)+'–'+foodNumber(high,unit)+'</figcaption>'+
    '<div class="forma-chart-plot" aria-hidden="true">'+points.map(point=>'<div class="forma-chart-week"><div class="forma-chart-bars">'+
      bar(point.value,"")+(metric==="energy"?bar(point.reference,"reference"):"")+'</div><small>'+formShortDate(point.date)+'</small></div>').join("")+'</div>'+
    (metric==="energy"?'<p class="compact-note forma-chart-legend"><span>■ Registrate</span><span>■ Mantenimento stimato</span></p>':'')+
    '<details class="forma-chart-values"><summary>Valori delle settimane</summary><ul>'+points.map(point=>
      '<li><span>Dal '+formShortDate(point.date)+'</span><span>'+
      (point.value==null?"—":point.description||foodNumber(point.value,unit)+
        (point.reference==null?"":" / "+foodNumber(point.reference,unit))+' · '+point.count+(point.count===1?' giorno':' giorni'))+
      '</span></li>').join("")+'</ul></details></figure>';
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
  const progress=currentFormProgress();
  const exercise=progress.exercises.find(entry=>entry.key===key);
  if(exercise)document.getElementById("forma-exercise-result").innerHTML=formExerciseHtml(exercise,
    progress.windows.map(({start,end})=>formShortDate(start)+" – "+formShortDate(end)));
  document.getElementById("forma-summary").innerHTML=formSummaryHtml(progress,exercise);
  if(state.progressMetric==="force")document.getElementById("forma-chart").innerHTML=formChartHtml(progress,exercise,"force");
}

function selectFormMetric(key) {
  if(!Object.hasOwn(formChartMetrics,key))return;
  state.progressMetric=key;
  saveLocal();
  const progress=currentFormProgress();
  const exercise=progress.exercises.find(item=>item.key===state.progressExercise)??progress.exercises[0];
  document.getElementById("forma-chart").innerHTML=formChartHtml(progress,exercise,key);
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
