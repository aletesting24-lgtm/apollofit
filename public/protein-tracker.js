function renderProteinTracker(main) {
  const date=state.proteinDate||todayKey(), data=getFoodDay(date), profile=state.nutritionProfile||{};
  const settings=profile.proteinTracker||{};
  const target=settings.goal||nutritionModel.nutritionTargets(profile,[])?.protein[0];
  const protein=nutritionModel.sumMeals(Object.values(data.meals)).protein;
  const days=Array.from({length:7},(_,i)=>model.localDay(date+"T12:00:00Z",timeZone,i-6));
  const points=days.map(key=>nutritionModel.sumMeals(Object.values(state.food[key]?.meals??{})).protein);
  const ceiling=Math.max(1,target||0,...points.filter(Number.isFinite));
  const favorites=settings.favorites||[];
  const suggestedMeal=state.proteinMeal||"colazione";
  main.innerHTML='<header class="home-heading"><h2>Apollo Proteine</h2></header>'+
    '<section class="card-box protein-hero"><label>Data<input type="date" id="protein-date" value="'+foodValue(date)+
    '" max="'+todayKey()+'" onchange="setProteinDate(this.value)"></label>'+
    '<p class="protein-amount">'+foodNumber(protein," g")+'</p><p>Proteine registrate'+
    (target?" · obiettivo "+foodNumber(target," g"):"")+'</p>'+
    (target?'<progress value="'+Math.min(protein??0,target)+'" max="'+target+'" aria-label="Obiettivo proteico"></progress>'+
      '<p class="compact-note">'+(protein>=target?"Obiettivo raggiunto.":"Mancano "+foodNumber(Math.max(0,target-(protein??0))," g"))+'</p>':'')+
    '</section><section class="card-box protein-card"><h3>Aggiungi alimento</h3>'+
    (favorites.length?'<label>Preferiti<select id="protein-favorites" onchange="pickProteinFavorite(this.value)"><option value="">Scegli un preferito</option>'+
      favorites.map((item,index)=>'<option value="'+index+'">'+escapeHtml(item.name)+'</option>').join("")+'</select></label>':'')+
    '<form id="protein-add" onsubmit="addProteinFood(event)"><label>Alimento<input name="name" maxlength="100" required></label>'+
    '<label>Pasto<select name="meal">'+nutritionModel.MEALS.map(([key,label])=>'<option value="'+key+'"'+
      (key===suggestedMeal?' selected':'')+'>'+label+'</option>').join("")+'</select></label>'+
    '<div class="nutrition-grid"><label>Porzione (g o ml)<input type="number" name="quantity" min="1" max="2000" step="any" required></label>'+
    '<label>Proteine della porzione (g)<input type="number" name="protein" min="0" max="200" step="any" required></label></div>'+
    '<label>Calorie della porzione (facoltative)<input type="number" name="kcal" min="0" max="3000" step="any"></label>'+
    '<label class="protein-check"><input type="checkbox" name="favorite">Salva nei preferiti</label>'+
    '<button type="submit" class="btn primary">Registra alimento</button></form>'+
    '<p id="nutrition-status" role="status">'+(Object.keys(nutritionPending().meals).length||nutritionPending().profile?"Modifiche da sincronizzare.":"")+'</p></section>'+
    '<section class="card-box protein-card"><h3>Ultimi 7 giorni</h3><ul class="protein-days">'+
    days.map((key,i)=>'<li><span>'+formShortDate(key)+'</span><span class="protein-track" aria-hidden="true"><i style="width:'+
      (points[i]===null?0:100*points[i]/ceiling)+'%"></i></span><strong>'+foodNumber(points[i]," g")+'</strong></li>').join("")+'</ul></section>'+
    '<details class="card-box protein-card"><summary>Obiettivo giornaliero</summary><form onsubmit="saveProteinGoal(event)">'+
    '<label>Proteine (g)<input name="goal" type="number" min="1" max="350" value="'+foodValue(settings.goal)+
    '" placeholder="'+(target||"")+'"></label><button class="btn" type="submit">Salva obiettivo</button></form></details>'+
    '<div class="protein-links"><button class="btn" type="button" onclick="openProteinFoodDiary()">Apri il diario alimentare</button>'+
    '<button class="btn" type="button" onclick="go(\'data\')">Il tuo account</button></div>';
}

function setProteinDate(date) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date>todayKey())return;
  state.proteinDate=date;
  saveLocal();
  renderMain();
}

function openProteinFoodDiary() {
  state.currentDay=state.proteinDate||todayKey();
  go("food");
}

function pickProteinFavorite(index) {
  if(index==="")return;
  const item=state.nutritionProfile?.proteinTracker?.favorites?.[Number(index)];
  if(!item)return;
  const form=document.getElementById("protein-add");
  for(const key of ["name","quantity","protein","kcal"])form.elements.namedItem(key).value=item[key]??"";
}

function saveProteinSettings(settings) {
  const profile=state.nutritionProfile={...state.nutritionProfile,proteinTracker:settings};
  nutritionPending().profile={id:currentUser.id,nutrition_profile:profile};
  if(nutritionModel.validNumber(profile.weight))nutritionPending().profile.weight=profile.weight;
  saveLocal();
  flushNutritionQueue();
}

function saveProteinGoal(event) {
  event.preventDefault();
  const raw=new FormData(event.currentTarget).get("goal");
  const goal=raw===""?null:Number(raw);
  if(goal!==null&&(!Number.isFinite(goal)||goal<1||goal>350))return;
  saveProteinSettings({...state.nutritionProfile?.proteinTracker,goal});
  renderMain();
  setNutritionStatus("Obiettivo salvato.");
}

function addProteinFood(event) {
  event.preventDefault();
  const form=new FormData(event.currentTarget), meal=form.get("meal"), date=state.proteinDate||todayKey();
  const name=String(form.get("name")??"").trim(), quantity=Number(form.get("quantity")), protein=Number(form.get("protein"));
  const kcal=form.get("kcal")===""?null:Number(form.get("kcal"));
  if(!name||!nutritionModel.MEALS.some(([key])=>key===meal)||!(quantity>=1&&quantity<=2000)||
    !nutritionModel.validNumber(protein)||protein>Math.min(quantity,200)||(kcal!==null&&(!nutritionModel.validNumber(kcal)||kcal>3000||kcal*100/quantity>1000))) {
    setNutritionStatus("Controlla porzione, proteine e calorie.");
    return;
  }
  if(state.foodDrafts?.[date]?.[meal]?.trim()){
    setNutritionStatus("C’è una bozza per questo pasto. Apri il diario alimentare e salvala prima di aggiungere l’alimento.");
    return;
  }
  const prior=getFoodDay(date).meals[meal];
  let items=prior?.items||[];
  if(!items.length&&(nutritionModel.validNumber(prior?.kcal)||nutritionModel.validNumber(prior?.prot))) {
    items=[{name:"Totale precedente",quantity:100,values:[prior.kcal??null,prior.prot??null,null,null,null],assumption:"Valori già registrati."}];
  }
  const amount=[kcal,protein].map(value=>value===null?null:value*100/quantity);
  const entry={name,quantity,values:[...amount,null,null,null],assumption:"Valori inseriti per la porzione."};
  const text=[prior?.text,foodNumber(quantity," g/ml")+" "+name].filter(Boolean).join("\n");
  state.proteinMeal=meal;
  if(form.has("favorite")) {
    const settings=state.nutritionProfile?.proteinTracker||{};
    const favorites=[{name,quantity,protein,kcal},...(settings.favorites||[]).filter(item=>item.name.toLowerCase()!==name.toLowerCase())];
    saveProteinSettings({...settings,favorites:favorites.slice(0,40)});
  }
  storeMeal(meal,text,[...items,entry],undefined,date);
}
