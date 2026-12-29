function getFoodDay(date) {
  return state.food[date] ??= {meals:{},notes:""};
}

function nutritionPending() {
  return state.nutritionPending ??= {meals:{},profile:null};
}

function foodNumber(value, suffix="") {
  return value==null?"—":Number(value).toLocaleString("it-IT",{maximumFractionDigits:1})+suffix;
}

function foodValue(value) {
  return escapeHtml(value??"");
}

function applyFoodRow(entry, hasDayNote) {
  const day=getFoodDay(entry.log_date);
  if(entry.meal_type==="diario_note")day.notes=entry.notes??"";
  else if(entry.meal_type==="coach_checkin")day.coachCheckIn=entry.meal_detail??null;
  else if(entry.meal_type==="giornata_completa")day.complete=entry.meal_detail?.complete===true;
  else if(entry.meal_type==="peso")day.weight=entry.meal_detail?.weight??null;
  else if(entry.meal_type.startsWith("integratore:")) {
    if(entry.meal_detail)(day.supplements??={})[entry.meal_type]=entry.meal_detail;
  } else {
    day.meals[entry.meal_type]=entry.meal_detail??{kcal:entry.calories,prot:entry.protein};
    if(entry.notes&&!hasDayNote)day.notes=entry.notes;
  }
}

function loadFoodData(rows, profile) {
  if(profile) {
    state.nutritionProfile=nutritionPending().profile?.nutrition_profile??profile.nutrition_profile??{weight:profile.weight??""};
  }
  if(!rows)return;
  const noteDates=new Set(rows.filter(row=>row.meal_type==="diario_note").map(row=>row.log_date));
  for(const entry of rows)applyFoodRow(entry,noteDates.has(entry.log_date));
  for(const entry of Object.values(nutritionPending().meals))applyFoodRow(entry,true);
}

function queueFoodWrite(date,mealType,fields) {
  nutritionPending().meals[date+":"+mealType]={user_id:currentUser.id,log_date:date,meal_type:mealType,...fields};
  saveLocal();
  flushNutritionQueue();
}

var flushingNutrition;
async function flushNutritionQueue() {
  if(flushingNutrition)return flushingNutrition;
  if(!currentUser||!navigator.onLine)return;
  const pending=nutritionPending();
  if(!pending.profile&&!Object.keys(pending.meals).length)return;
  flushingNutrition=(async()=>{
    try {
      while(pending.profile||Object.keys(pending.meals).length) {
        const profile=pending.profile;
        if(profile) {
          const result=await sb.from("profiles").upsert(profile,{onConflict:"id"});
          if(result.error)throw result.error;
          if(pending.profile===profile)pending.profile=null;
          saveLocal();
        }
        for(const [key,row] of Object.entries(pending.meals)) {
          const result=await sb.from("food_log").upsert(row,{onConflict:"user_id,log_date,meal_type"});
          if(result.error)throw result.error;
          if(pending.meals[key]===row)delete pending.meals[key];
          saveLocal();
        }
      }
      setNutritionStatus("Salvato su Supabase.");
    } catch {
      setNutritionStatus("Salvato su questo dispositivo. Sincronizzazione da riprovare.");
    }
  })();
  try { await flushingNutrition; } finally { flushingNutrition=null; updateMealSyncLabels(); }
}

function updateMealSyncLabels() {
  const date=state.currentDay||todayKey();
  const pending=nutritionPending();
  const checkDate=todayKey(), checkStatus=document.getElementById("coach-checkin-status");
  if(checkStatus&&state.food[checkDate]?.coachCheckIn)checkStatus.textContent=pending.meals[checkDate+":coach_checkin"]?
    "Check-in salvato sul telefono. Sincronizzazione in attesa.":"Check-in registrato.";
  const retry=document.getElementById("nutrition-retry");
  if(retry)retry.hidden=!pending.profile&&!Object.keys(pending.meals).length;
  for(const [key] of nutritionModel.MEALS)updateMealLabel(date,key);
  const dayStatus=document.getElementById("food-day-status");
  if(dayStatus)dayStatus.textContent=foodDayStatus(date);
}

function setNutritionStatus(message) {
  const status=document.getElementById("nutrition-status");
  if(status)status.textContent=message;
}

function foodProfileHtml(profile) {
  const option=(value,label,key)=>'<option value="'+value+'"'+(profile[key]===value?' selected':'')+'>'+label+'</option>';
  return '<details class="card-box nutrition-profile"'+(!profile.age?' open':'')+'><summary>Profilo nutrizionale</summary>'+
    '<form onsubmit="saveNutritionProfile(event)"><p class="compact-note">Dati usati per stimare proteine e mantenimento del peso.</p>'+
    '<div class="nutrition-grid"><label>Età<input type="number" name="age" min="19" max="78" required value="'+foodValue(profile.age)+'"></label>'+
    '<label>Peso (kg)<input type="number" name="weight" min="30" max="350" step="0.1" required value="'+foodValue(profile.weight)+'"></label>'+
    '<label>Altezza (cm)<input type="number" name="height" min="120" max="230" required value="'+foodValue(profile.height)+'"></label>'+
    '<label>Sesso per la formula<select name="sex" required><option value="">Scegli</option>'+
    option("female","Femminile","sex")+option("male","Maschile","sex")+'</select></label></div>'+
    '<label>Movimento fuori dallo sport<select name="movement" required><option value="">Scegli</option>'+
    option("sedentary","Lavoro sedentario","movement")+option("moving","Spesso in piedi o in movimento","movement")+
    option("physical","Lavoro fisico","movement")+'</select></label>'+
    '<label class="nutrition-check"><input type="checkbox" name="gluten"'+(profile.gluten?' checked':'')+
    '> Mostra i promemoria sul glutine</label><button class="btn" type="submit">Salva profilo</button></form></details>';
}

function renderFood(main) {
  const date=state.currentDay||todayKey(), day=getFoodDay(date);
  const profile=state.nutritionProfile||{};
  const activities=(state.garminRows||[]).filter(row=>Number.isFinite(Date.parse(row.started_at))&&model.localDay(Date.parse(row.started_at),timeZone)===date);
  const totals=nutritionModel.sumMeals(Object.values(day.meals));
  const targets=nutritionModel.nutritionTargets(profile,activities);
  const pending=nutritionPending();
  const waiting=Boolean(pending.profile||Object.keys(pending.meals).length);
  const drafts=state.foodDrafts?.[date];
  const savedMeals=Object.keys(day.meals).length;
  const firstDraft=nutritionModel.MEALS.find(([key])=>drafts?.[key]?.trim())?.[0];
  let html='<section class="card-box nutrition-overview"><div class="food-heading"><h2>Alimentazione</h2>'+
    '<label><span class="sr-only">Data del diario</span><input type="date" id="food-date" value="'+foodValue(date)+
    '" max="'+todayKey()+'" onchange="setFoodDate(this.value)"></label></div>'+
    '<dl class="food-quick-totals"><div><dt>Proteine</dt><dd>'+foodNumber(totals.protein," g")+
    (targets?'<small>Riferimento '+targets.protein.join("–")+' g</small>':'')+'</dd></div>'+
    '<div><dt>Calorie registrate</dt><dd>'+foodNumber(totals.kcal," kcal")+'</dd></div></dl>'+
    (targets&&totals.protein!==null?'<p class="compact-note">'+proteinDayHint(totals.protein,targets.protein)+'</p>':'')+
    '<div class="nutrition-actions food-quick-actions">'+
    '<button type="button" class="btn primary" onclick="openNextMeal()">Aggiungi pasto</button>'+
    '<button type="button" class="btn" onclick="scanFoodForDay()">Scansiona</button></div>'+
    '<div class="nutrition-close-day"><div><strong id="food-day-status">'+foodDayStatus(date)+'</strong>'+
    '<p id="food-day-hint" class="compact-note" role="status">'+
    (day.complete?(Object.values(day.meals).some(meal=>meal.partial)?"Valori parziali.":""):savedMeals?
      savedMeals+(savedMeals===1?" pasto registrato":" pasti registrati"):"")+'</p></div>'+
    '<button class="btn" type="button" onclick="toggleFoodDayComplete()">'+
    (day.complete?"Riapri giornata":"Chiudi giornata")+'</button></div>'+
    '<p id="nutrition-status" role="status">'+(waiting?"Modifiche da sincronizzare.":"")+'</p>'+
    '<button id="nutrition-retry" type="button" class="btn" onclick="retryNutritionSync()"'+(waiting?'':' hidden')+
    '>Riprova sincronizzazione</button></section>'+
    '<h3 class="nutrition-meals-heading">Pasti</h3>'+
    nutritionModel.MEALS.map(([key,label])=>foodMealHtml(key,label,day.meals[key],drafts?.[key],key===firstDraft,
      Boolean(pending.meals[date+":"+key]))).join("")+
    '<details class="card-box nutrition-extra"><summary>Fabbisogno e altri nutrienti</summary><dl class="nutrition-totals">'+[
      ["Carboidrati",foodNumber(totals.carbs," g")],["Grassi",foodNumber(totals.fat," g")],
      ["Fibre",foodNumber(totals.fiber," g")],
    ].map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join("")+'</dl>'+
    (targets?.maintenance?'<p><strong>Mantenimento stimato '+foodNumber(targets.maintenance," kcal")+'</strong><br><span class="compact-note">'+
      (targets.activityCount?"Di cui circa "+foodNumber(targets.exercise," kcal")+" extra da Garmin.":
        "Stima di base. Nessuna attività Garmin con calorie utilizzabili per questa data.")+'</span></p>':'')+'</details>';
  html+=foodProfileHtml(profile);
  if(profile.gluten)html+='<details class="card-box nutrition-method"><summary>Controllo glutine attivo</summary><p>Per i prodotti a rischio verifica l’etichetta e considera la contaminazione in preparazione. <a href="https://www.celiachia.it/dieta-senza-glutine/labc-della-dieta-del-celiaco/" target="_blank" rel="noopener">Guida AIC</a></p></details>';
  const old=day.meals.spuntini;
  if(old&&(old.kcal!=null||old.prot!=null))html+='<div class="card-box"><h3>Spuntini precedenti</h3><p>'+
    foodNumber(old.kcal," kcal")+' · '+foodNumber(old.prot," g di proteine")+'</p></div>';
  html+='<details class="card-box nutrition-method"><summary>Note della giornata</summary><label class="sr-only" for="food-notes">Note della giornata</label>'+
    '<textarea id="food-notes" maxlength="2000" oninput="keepFoodDraft(\'notes\',this.value)">'+foodValue(state.foodDrafts?.[date]?.notes??day.notes)+
    '</textarea><button type="button" class="btn" onclick="saveFoodNotes()">Salva note</button></details>'+
    '<details class="card-box nutrition-method"><summary>Come sono calcolate le stime</summary>'+
    '<p>Gli alimenti comuni usano valori indicativi per 100 g o 100 ml. Per i prodotti scansionati si usano i dati di Open Food Facts. In caso di valori mancanti, i totali sono parziali.</p>'+
    '<p>Il riferimento proteico è 1,4–2 g/kg per adulti fisicamente attivi. Il mantenimento usa Mifflin–St Jeor e il movimento quotidiano. Le calorie Garmin vengono aggiunte dopo aver sottratto il dispendio a riposo del tempo di allenamento.</p>'+
    '<p><a href="https://fdc.nal.usda.gov/" rel="noopener" target="_blank">USDA FoodData Central</a> · '+
    '<a href="https://www.mdpi.com/2072-6643/14/19/4171" rel="noopener" target="_blank">Composizione degli alimenti senza glutine</a> · '+
    '<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5477153/" rel="noopener" target="_blank">ISSN</a> · '+
    '<a href="https://pubmed.ncbi.nlm.nih.gov/2305711/" rel="noopener" target="_blank">Mifflin–St Jeor</a></p></details>';
  main.innerHTML=html;
}

function mealLabel(meal,draft,pending) {
  if(draft?.trim())return "Bozza";
  if(!meal)return "";
  const sync=pending?"Sul telefono":"Sincronizzato";
  return meal.partial?sync+" · parziale":sync;
}

function updateMealLabel(date,key) {
  const label=document.getElementById("meal-label-"+key);
  if(label)label.textContent=mealLabel(getFoodDay(date).meals[key],state.foodDrafts?.[date]?.[key],nutritionPending().meals[date+":"+key]);
}

function foodDayStatus(date) {
  const day=getFoodDay(date);
  if(!day.complete)return "Giornata aperta";
  return nutritionPending().meals[date+":giornata_completa"]?"Giornata chiusa sul telefono":"Giornata chiusa";
}

function nextFoodMeal(date) {
  const day=getFoodDay(date);
  return (nutritionModel.MEALS.find(([key])=>state.foodDrafts?.[date]?.[key]?.trim())||
    nutritionModel.MEALS.find(([key])=>!day.meals[key])||nutritionModel.MEALS.at(-1))[0];
}

function openNextMeal() {
  const key=nextFoodMeal(state.currentDay||todayKey());
  const panel=document.getElementById("meal-panel-"+key);
  panel.open=true;
  document.getElementById("meal-"+key).focus();
}

function scanFoodForDay() {
  state.proteinDate=state.currentDay||todayKey();
  const drafts=state.foodDrafts?.[state.proteinDate];
  const saved=getFoodDay(state.proteinDate).meals;
  const available=nutritionModel.MEALS.filter(([key])=>!drafts?.[key]?.trim());
  state.proteinMeal=(available.find(([key])=>!saved[key])??available[0])?.[0]??nextFoodMeal(state.proteinDate);
  go("protein");
  openBarcodeScanner(true);
}

function foodMealHtml(key,label,meal,draft,open,pending) {
  const totals=meal?.totals??{kcal:meal?.kcal,protein:meal?.prot};
  const analyzedText=draft??meal?.text??"";
  const saved=meal&&Object.values(totals).some(nutritionModel.validNumber);
  const editing=Boolean(draft?.trim());
  return '<details class="meal-box nutrition-meal" name="nutrition-meals" id="meal-panel-'+key+'"'+(open?' open':'')+'>'+
    '<summary><span>'+label+'</span>'+
    '<small id="meal-label-'+key+'">'+mealLabel(meal,draft,pending)+'</small></summary>'+
    (saved?'<p class="compact-note meal-sync">'+foodNumber(totals.kcal," kcal")+' · '+foodNumber(totals.protein," g di proteine")+'</p>':'')+
    '<div class="meal-body">'+
    '<label class="nutrition-label" for="meal-'+key+'">Cosa hai mangiato?</label><textarea id="meal-'+key+'" rows="2" maxlength="800"'+
    ' placeholder="Es. 100 g di yogurt greco e 20 g di mandorle" oninput="updateMealText(\''+key+'\',this.value)">'+
    foodValue(analyzedText)+'</textarea><div class="nutrition-actions">'+
    '<button type="button" class="btn primary" onclick="quickSaveMeal(\''+key+'\')">'+(meal?"Aggiorna pasto":"Calcola e salva")+'</button>'+
    '<button type="button" class="btn" onclick="analyzeFood(\''+key+'\')">Controlla stima</button></div>'+
    '<p class="compact-note meal-hint">'+(editing?"Aggiungi il pasto per calcolare e registrare i valori.":"")+'</p>'+
    '<div id="review-'+key+'"></div></div></details>';
}

function setFoodDate(value) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||value>todayKey())return;
  state.currentDay=value;
  saveLocal();
  renderMain();
}

function keepFoodDraft(key,value) {
  const date=state.currentDay||todayKey();
  state.foodDrafts??={};
  (state.foodDrafts[date]??={})[key]=value;
  saveLocal();
}

function updateMealText(key,value) {
  const date=state.currentDay||todayKey(), meal=getFoodDay(date).meals[key];
  keepFoodDraft(key,value.trim()===meal?.text?undefined:value);
  const section=document.getElementById("meal-panel-"+key);
  section.querySelector(".meal-hint").textContent=value.trim()?"Le calorie e le proteine vengono calcolate al salvataggio.":"";
  updateMealLabel(date,key);
  document.getElementById("review-"+key).replaceChildren();
}

function readMealEntry(key) {
  const input=document.getElementById("meal-"+key), text=input.value.trim();
  const meal=getFoodDay(state.currentDay||todayKey()).meals[key];
  const products=new Map();
  for(const item of state.nutritionProfile?.proteinTracker?.favorites??[])if(item.code)products.set(item.code,item);
  for(const date of Object.keys(state.food).sort().slice(-60)) {
    for(const entry of Object.values(state.food[date].meals??{})) {
      for(const item of entry.items??[])if(item.code)products.set(item.code,item);
    }
  }
  const items=text===meal?.text&&meal.items?.length?meal.items:nutritionModel.interpretMeal(text,[...products.values()]);
  if(!items.length){
    input.focus();
    document.getElementById("meal-panel-"+key).querySelector(".meal-hint").textContent="Scrivi gli alimenti e le quantità del pasto.";
    return null;
  }
  return {text,items};
}

function quickSaveMeal(key) {
  const review=document.querySelector("#review-"+key+" form");
  if(review) {
    if(!review.reportValidity())return;
    storeMeal(key,document.getElementById("meal-"+key).value.trim(),readMealReview(review));
    return;
  }
  const entry=readMealEntry(key);
  if(entry)storeMeal(key,entry.text,entry.items);
}

function analyzeFood(key) {
  const entry=readMealEntry(key);
  if(entry)renderMealReview(key,entry.items);
}

function renderMealReview(key,items) {
  const checkGluten=state.nutritionProfile?.gluten;
  const statusId="meal-review-status-"+key;
  let html='<form class="nutrition-review" oninput="refreshMealReview(this,\''+key+'\')" onsubmit="saveMealReview(event,\''+key+'\')">'+
    '<p class="nutrition-saved" id="meal-review-total-'+key+'">'+reviewTotalHtml(items)+'</p>'+
    '<p class="compact-note">Controlla le quantità. Apri l’etichetta solo per correggere i valori del prodotto.</p>';
  for(const [i,item] of items.entries()) {
    const values=nutritionModel.NUTRIENT_LABELS;
    const hasMissingCore=!nutritionModel.validNumber(item.values[0])||!nutritionModel.validNumber(item.values[1]);
    html+='<fieldset><legend>'+escapeHtml(item.name)+'</legend>'+
      '<input type="hidden" name="name-'+i+'" value="'+foodValue(item.name)+'">'+
      '<input type="hidden" name="assumption-'+i+'" value="'+foodValue(item.assumption)+'">'+
      '<input type="hidden" name="gluten-'+i+'" value="'+(item.glutenCheck?'1':'')+'">'+
      '<input type="hidden" name="code-'+i+'" value="'+foodValue(item.code)+'">'+
      '<label class="meal-quantity">Quantità (g/ml)<input type="number" name="quantity-'+i+'" min="0" max="20000" step="any" value="'+foodValue(item.quantity)+'"></label>'+
      (item.assumption?'<p class="compact-note">'+escapeHtml(item.assumption)+'</p>':'')+
      (checkGluten&&item.glutenCheck?'<p class="nutrition-gluten">Verifica sulla confezione la dicitura «senza glutine».</p>':'')+
      '<details'+(hasMissingCore?' open':'')+'><summary>'+(hasMissingCore?'Aggiungi i valori dell’etichetta':'Modifica valori da etichetta')+'</summary><div class="nutrition-grid">'+
      values.map((value,j)=>'<label>'+value+'<input type="number" min="0" max="'+(j?100:1000)+'" step="any" name="value-'+i+'-'+j+
        '" value="'+foodValue(item.values[j])+'"></label>').join("")+'</div></details>'+
      '</fieldset>';
  }
  html+='<p id="'+statusId+'" role="status"></p><div class="nutrition-actions">'+
    '<button class="btn primary" type="submit">Salva pasto</button>'+
    '<button class="btn" type="submit" name="partial" value="1"'+(mealIsComplete(items)?' hidden':'')+'>Salva anche se incompleto</button></div></form>';
  const review=document.getElementById("review-"+key);
  review.innerHTML=html;
  review.scrollIntoView({block:"start",behavior:"smooth"});
}

function readMealReview(element) {
  const form=new FormData(element), items=[];
  const readNumber=name=>form.get(name)===""?null:Number(form.get(name));
  for(let i=0;form.has("name-"+i);i++)items.push({
    name:form.get("name-"+i),quantity:readNumber("quantity-"+i),
    values:nutritionModel.NUTRIENTS.map((_,j)=>readNumber("value-"+i+"-"+j)),
    assumption:form.get("assumption-"+i),glutenCheck:form.get("gluten-"+i)==="1",
    ...(form.get("code-"+i)?{code:form.get("code-"+i)}:{}),
  });
  return items;
}

function reviewTotalHtml(items) {
  const totals=nutritionModel.sumItems(items);
  const label=totals.kcal.complete&&totals.protein.complete?"Stima del pasto":"Totale parziale";
  return label+' · '+foodNumber(totals.kcal.value," kcal")+' · '+foodNumber(totals.protein.value," g di proteine");
}

function refreshMealReview(form,key) {
  const items=readMealReview(form);
  document.getElementById("meal-review-total-"+key).textContent=reviewTotalHtml(items);
  form.querySelector('button[name="partial"]').hidden=mealIsComplete(items);
}

function mealIsComplete(items) {
  const totals=nutritionModel.sumItems(items);
  return totals.protein.complete&&totals.kcal.complete;
}

function toggleFoodDayComplete() {
  const date=state.currentDay||todayKey(), day=getFoodDay(date);
  const complete=!day.complete;
  if(complete) {
    const hint=document.getElementById("food-day-hint");
    if(nutritionModel.MEALS.some(([key])=>state.foodDrafts?.[date]?.[key]?.trim())){
      hint.textContent="Aggiungi i pasti in bozza prima di chiudere la giornata.";return;
    }
    if(!Object.keys(day.meals).length){hint.textContent="Aggiungi almeno un pasto prima di chiudere.";return;}
  }
  queueFoodDayComplete(date,complete);
  renderMain();
  document.querySelector(".nutrition-close-day button")?.focus();
}

function queueFoodDayComplete(date,complete) {
  getFoodDay(date).complete=complete;
  queueFoodWrite(date,"giornata_completa",{meal_detail:{complete}});
}

function saveMealReview(event,key) {
  event.preventDefault();
  const items=readMealReview(event.currentTarget);
  const summed=nutritionModel.sumItems(items);
  const partial=!summed.protein.complete||!summed.kcal.complete;
  if(partial&&event.submitter?.name!=="partial") {
    document.getElementById("meal-review-status-"+key).textContent="Mancano quantità, kcal o proteine. Compila i campi oppure scegli «Salva anche se incompleto».";
    return;
  }
  storeMeal(key,document.getElementById("meal-"+key).value.trim(),items,summed);
}

function storeMeal(key,text,items,summed=nutritionModel.sumItems(items),date=state.currentDay||todayKey()) {
  const partial=!summed.protein.complete||!summed.kcal.complete;
  const totals=Object.fromEntries(Object.entries(summed).map(([field,result])=>[field,result.value]));
  const detail={text,items,totals,partial};
  getFoodDay(date).meals[key]=detail;
  if(state.foodDrafts?.[date])delete state.foodDrafts[date][key];
  queueFoodWrite(date,key,{calories:totals.kcal,protein:totals.protein,meal_detail:detail});
  if(getFoodDay(date).complete)queueFoodDayComplete(date,false);
  renderMain();
  document.querySelector("#meal-panel-"+key+" > summary")?.focus();
  setNutritionStatus(navigator.onLine?(partial?"Pasto aggiunto con i valori disponibili.":"Pasto aggiunto al diario."):
    "Pasto aggiunto sul telefono. Si sincronizzerà quando torni online.");
}

function retryNutritionSync() {
  if(!navigator.onLine){setNutritionStatus("Connessione assente. I dati restano sul telefono.");return;}
  setNutritionStatus("Sincronizzazione in corso.");
  flushNutritionQueue();
}

function saveFoodNotes() {
  const date=state.currentDay||todayKey();
  const text=document.getElementById("food-notes").value.trim();
  getFoodDay(date).notes=text;
  if(state.foodDrafts?.[date])delete state.foodDrafts[date].notes;
  queueFoodWrite(date,"diario_note",{notes:text});
  setNutritionStatus(navigator.onLine?"Note salvate. Sincronizzazione in corso.":"Note salvate offline.");
}

function saveNutritionProfile(event) {
  event.preventDefault();
  const form=new FormData(event.currentTarget);
  const profile={age:Number(form.get("age")),weight:Number(form.get("weight")),height:Number(form.get("height")),
    sex:form.get("sex"),movement:form.get("movement"),gluten:form.has("gluten")};
  if(state.nutritionProfile?.proteinTracker)profile.proteinTracker=state.nutritionProfile.proteinTracker;
  state.nutritionProfile=profile;
  nutritionPending().profile={id:currentUser.id,weight:profile.weight,nutrition_profile:profile};
  saveLocal();
  renderMain();
  setNutritionStatus(navigator.onLine?"Profilo salvato. Sincronizzazione in corso.":"Profilo salvato offline.");
  flushNutritionQueue();
}

function proteinDayHint(value,[min,max]) {
  if(value<min)return "Finora "+foodNumber(min-value," g")+" sotto il minimo di riferimento.";
  if(value>max)return foodNumber(value-max," g")+" sopra l’intervallo di riferimento.";
  return "Proteine nell’intervallo di riferimento.";
}
