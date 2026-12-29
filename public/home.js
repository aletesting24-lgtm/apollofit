function latestWorkoutDraft() {
  const keys=Object.keys(state.drafts).filter(key=>Number.isFinite(Date.parse(state.drafts[key])))
    .sort((a,b)=>Date.parse(state.drafts[b])-Date.parse(state.drafts[a]));
  for(const key of keys){
    if(Object.hasOwn(PROGRAM,key)&&key!=="mob")return {key,day:PROGRAM[key]};
    const [id,code]=key.split(":");
    const template=state.templates.find(item=>item.id===id);
    const day=template&&model.templateSession(template,code);
    if(day&&day.kind!=="mobility")return {key:"template-session",day,selection:{id,code}};
  }
  return null;
}

function resumeLatestWorkout() {
  const draft=latestWorkoutDraft();
  if(!draft){go("training");return;}
  if(draft.selection)state.templateSelection=draft.selection;
  go(draft.key);
  const index=draft.day.exercises.findIndex(exercise=>!state.skipped[exercise.id]&&
    model.exerciseGroups(exercise).some(group=>Array.from({length:group.count},(_,i)=>
      !model.isCompleted(state,group.key,i,model.groupIsTimed(group))).some(Boolean)));
  if(index>0)jumpToExercise("workout-ex-"+index);
}

function homeTile(tab, symbol, label, description) {
  return '<button class="home-tile" type="button" onclick="go(\''+tab+'\')">'+
    '<span class="home-icon" aria-hidden="true">'+symbol+'</span><span><strong>'+label+'</strong>'+
    '<small>'+escapeHtml(description)+'</small></span><span aria-hidden="true" class="home-arrow">›</span></button>';
}

function renderHome(main) {
  const date=todayKey(), day=getFoodDay(date);
  const meals=nutritionModel.sumMeals(Object.values(day.meals));
  const today=new Intl.DateTimeFormat("it-IT",{dateStyle:"full",timeZone}).format(new Date());
  const last=workoutSessions()[0];
  const draft=latestWorkoutDraft();
  main.innerHTML='<header class="home-heading"><h2>Home</h2><p>'+escapeHtml(today)+'</p></header>'+
    '<div class="home-next">'+(draft?
      '<button class="home-tile" type="button" onclick="resumeLatestWorkout()"><span class="home-icon" aria-hidden="true">▶</span>'+
      '<span><strong>Riprendi seduta</strong><small>'+escapeHtml(draft.day.title)+'</small></span>'+
      '<span class="home-arrow" aria-hidden="true">›</span></button>':
      homeTile("training","▶","Apri allenamento","Giorni A/B/C e Libreria"))+'</div>'+
    coachTodayHtml(date)+
    '<section class="home-section"><h3>Allenamento e movimento</h3><div class="home-grid">'+
    homeTile("guided-training","◇",GUIDED_TRAINING_LABEL,"Mobilità, forza, reattività e verticale")+
    GUIDED_EXTRA_BLOCKS.map((block,index)=>homeTile(block.id,index===0?"∿":"◆",block.title,block.extra+" · "+block.duration)).join("")+
    '</div></section><section class="home-section"><h3>Diario e progressi</h3><div class="home-grid">'+
    homeTile("forma","↗","Consulta la tua forma","Peso, forza e recupero")+
    homeTile("diary","◷","Diario del giorno","Oggi: sedute, pasti e note")+
    homeTile("food","◉","Alimentazione",meals.kcal===null&&meals.protein===null?"Registra un pasto":
      foodNumber(meals.kcal," kcal")+" · "+foodNumber(meals.protein," g di proteine"))+
    homeTile("cronologia","≡","Cronologia",last?"Ultima seduta: "+last.title:"Ritrova sedute, carichi e note")+
    homeTile("protein","✦","Apollo Proteine","Obiettivo e registrazione rapida")+
    '</div></section>';
}

function renderTrainingOverview(main) {
  main.innerHTML='<div class="home-heading"><h2>Allenamento</h2></div><div class="home-grid">'+
    Object.entries(PROGRAM).map(([key,day])=>homeTile(key,"▤",escapeHtml(TABS.find(tab=>tab.id===key).label),
      state.drafts[key]?"Seduta da riprendere":day.subtitle)).join("")+
    homeTile("library","▥","Libreria","Richiama, duplica o genera una scheda")+'</div>';
}

function openTodayFood() {
  state.currentDay=todayKey();
  go("food");
}

function renderDayDiary(main) {
  const date=todayKey(), day=getFoodDay(date);
  const totals=nutritionModel.sumMeals(Object.values(day.meals));
  const sessions=workoutSessions().filter(item=>model.localDay(item.date,timeZone)===date);
  main.innerHTML='<div class="home-heading"><h2>Diario del giorno</h2></div>'+
    '<div class="home-grid">'+homeTile("cronologia","▤","Sedute di oggi",sessions.length?
      sessions.map(item=>item.title).join(" · "):"Nessuna seduta registrata oggi")+
    '<button type="button" class="home-tile" onclick="openTodayFood()"><span class="home-icon" aria-hidden="true">◉</span>'+
    '<span><strong>Pasti di oggi</strong><small>'+foodNumber(totals.kcal," kcal")+' · '+foodNumber(totals.protein," g di proteine")+
    '</small></span><span class="home-arrow" aria-hidden="true">›</span></button></div>'+
    '<div class="card-box day-diary-note"><label for="day-diary-note">Note di oggi</label>'+
    '<textarea id="day-diary-note" maxlength="2000" rows="4">'+foodValue(day.notes)+'</textarea>'+
    '<button type="button" class="btn primary" onclick="saveTodayDiary()">Salva note</button><p id="nutrition-status" role="status"></p></div>';
}

function saveTodayDiary() {
  const date=todayKey(), text=document.getElementById("day-diary-note").value.trim();
  getFoodDay(date).notes=text;
  if(state.foodDrafts?.[date])delete state.foodDrafts[date].notes;
  queueFoodWrite(date,"diario_note",{notes:text});
  setNutritionStatus("Note salvate.");
}
