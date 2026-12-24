function homeTile(tab, symbol, label, description) {
  return '<button class="home-tile" type="button" onclick="go(\''+tab+'\')">'+
    '<span class="home-icon" aria-hidden="true">'+symbol+'</span><span><strong>'+label+'</strong>'+
    '<small>'+escapeHtml(description)+'</small></span><span aria-hidden="true" class="home-arrow">›</span></button>';
}

function renderHome(main) {
  const date=todayKey(), day=getFoodDay(date);
  const meals=nutritionModel.sumMeals(Object.values(day.meals));
  const today=new Intl.DateTimeFormat("it-IT",{dateStyle:"full",timeZone}).format(new Date());
  const ready=computeReadiness(state.garminActivities||[]).score;
  const last=workoutSessions()[0];
  main.innerHTML='<header class="home-heading"><h2>Home</h2><p>'+escapeHtml(today)+'</p></header>'+
    coachTodayHtml(date)+
    '<div class="home-grid">'+
    homeTile("training","▤","Allenamento","Apri le sedute e la Libreria")+
    homeTile("guided-training","◇",GUIDED_TRAINING_LABEL,"Mobilità, forza, reattività e verticale")+
    GUIDED_EXTRA_BLOCKS.map((block,index)=>homeTile(block.id,index===0?"∿":"◆",block.title,block.extra+" · "+block.duration)).join("")+
    homeTile("forma","↗","Consulta la tua forma",ready===null?"Peso, forza e recupero":"Recupero stimato "+ready+" / 100")+
    homeTile("diary","◷","Diario del giorno","Oggi: sedute, pasti e note")+
    homeTile("food","◉","Alimentazione",meals.kcal===null&&meals.protein===null?"Registra un pasto":
      foodNumber(meals.kcal," kcal")+" · "+foodNumber(meals.protein," g di proteine"))+
    homeTile("cronologia","≡","Cronologia",last?"Ultima seduta: "+last.title:"Ritrova sedute, carichi e note")+
    homeTile("protein","✦","Apollo Proteine","Obiettivo e registrazione rapida")+
    '</div>';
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
