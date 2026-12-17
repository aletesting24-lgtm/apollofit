export const MEALS = [
  ["colazione","Colazione"], ["spuntino_pre_pranzo","Spuntino pre pranzo"],
  ["pranzo","Pranzo"], ["merenda","Merenda"], ["cena","Cena"],
];
export const NUTRIENTS = ["kcal","protein","carbs","fat","fiber"];
export const NUTRIENT_LABELS = ["kcal","proteine","carboidrati","grassi","fibre"];

// Approximate generic food composition per 100 g (or 100 ml for liquids).
// Dry grains, cooked grains, and common yogurt fat levels have separate entries.
const foods = [
  ["yogurt greco 0%|yogurt greco magro|yogurt greco",59,10.2,3.6,.4,0,125],
  ["yogurt greco intero|yogurt greco 5%",97,9,4,5,0,125],
  ["yogurt bianco|yogurt",61,3.5,4.7,3.3,0,125],
  ["muesli",370,10,66,8,8,30],
  ["muesli senza glutine",394,9.5,57.7,14.3,5.3,30],
  ["mandorle|mandorla",579,21.2,21.6,49.9,12.5,20,1.2],
  ["noci|noce",654,15.2,13.7,65.2,6.7,20,4],
  ["biscotti secchi|biscotti|biscotto",440,7,72,13,2.5,24,8],
  ["biscotti secchi senza glutine|biscotti senza glutine|biscotto senza glutine",447,4.4,73.5,16.7,1.9,24,8],
  ["fette biscottate senza glutine|fetta biscottata senza glutine",368,9.2,74.3,2.3,6.4,30,10],
  ["gallette di riso|galletta di riso",387,8,81,3,4,24,8],
  ["skyr naturale|skyr bianco|skyr",63,11,4,.2,0,150],
  ["fiocchi di avena|avena",379,13.2,67.7,6.5,10.1,40],
  ["banana|banane",89,1.1,22.8,.3,2.6,120,120],
  ["mela|mele",52,.3,13.8,.2,2.4,150,150],
  ["arancia|arance",47,.9,11.8,.1,2.4,140,140],
  ["fragole|fragola",32,.7,7.7,.3,2,100,15],
  ["mirtilli",57,.7,14.5,.3,2.4,80],
  ["latte scremato",34,3.4,5,.1,0,200],
  ["latte parzialmente scremato|latte",46,3.4,4.9,1.6,0,200],
  ["latte intero",61,3.2,4.8,3.3,0,200],
  ["caffe espresso|caffe",2,.1,0,0,0,30,30],
  ["pane integrale",252,12.5,43,3.5,6,40,40],
  ["pane|pane bianco",266,8.9,49,3.3,2.7,40,40],
  ["uova|uovo",143,12.6,.7,9.5,0,50,50],
  ["petto di pollo cotto|pollo cotto|petto di pollo|pollo",165,31,0,3.6,0,130],
  ["petto di pollo crudo|pollo crudo",120,22.5,0,2.6,0,150],
  ["tonno al naturale|tonno",116,25.5,0,.8,0,80],
  ["salmone cotto|salmone",206,22,0,12,0,130],
  ["pasta integrale secca|pasta integrale",348,13,72,2.5,9,80],
  ["pasta secca|pasta cruda|pasta",371,13,74.7,1.5,3.2,80],
  ["pasta cotta",158,5.8,30.9,.9,1.8,180],
  ["riso crudo|riso secco|riso",365,7.1,80,.7,1.3,80],
  ["riso cotto",130,2.7,28.2,.3,.4,170],
  ["ceci cotti|ceci",164,8.9,27.4,2.6,7.6,130],
  ["lenticchie cotte|lenticchie",116,9,20.1,.4,7.9,130],
  ["fagioli cotti|fagioli",127,8.7,22.8,.5,6.4,130],
  ["patate lesse|patate|patata",87,1.9,20.1,.1,1.8,150,150],
  ["broccoli",35,2.4,7.2,.4,3.3,150],
  ["zucchine|zucchina",17,1.2,3.1,.3,1,150],
  ["pomodori|pomodoro",18,.9,3.9,.2,1.2,120,120],
  ["parmigiano reggiano|parmigiano|grana",402,32,0,30,0,15],
  ["mozzarella",250,18,2,19,0,100],
  ["ricotta",174,11.3,3,13,0,100],
  ["bresaola",151,32,1,2.6,0,70],
  ["olio extravergine di oliva|olio evo|olio di oliva|olio",884,0,0,100,0,10],
  ["miele",304,.3,82.4,0,.2,12],
  ["zucchero",387,0,100,0,0,5],
  ["acqua",0,0,0,0,0,250],
].map(([aliases,...values])=>({aliases:aliases.split("|"),values:values.slice(0,5),portion:values[5],piece:values[6]}));

const aliases = foods.flatMap(food=>food.aliases.map(alias=>({food,alias}))).sort((a,b)=>b.alias.length-a.alias.length);
const normalMealText=text=>text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
  .replace(/\byou?gh?urt\b/g,"yogurt");
const regexLiteral=text=>text.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
const genericNames = {
  "yogurt greco":"Yogurt greco 0%", "latte":"Latte parzialmente scremato", "pasta":"Pasta secca",
  "pasta integrale":"Pasta integrale secca", "riso":"Riso crudo", "pollo":"Pollo cotto",
  "petto di pollo":"Petto di pollo cotto", "tonno":"Tonno al naturale", "salmone":"Salmone cotto",
  "ceci":"Ceci cotti", "lenticchie":"Lenticchie cotte", "fagioli":"Fagioli cotti", "patate":"Patate lesse",
};
const words = {un:1,uno:1,una:1,due:2,tre:3,quattro:4,cinque:5,sei:6,sette:7,otto:8,nove:9,dieci:10};
const amount = "(\\d+(?:[.,]\\d+)?|un|uno|una|due|tre|quattro|cinque|sei|sette|otto|nove|dieci)";
const metric = new RegExp("\\b"+amount+"\\s*(kg|grammi|grammo|g|ml|cl|litri|litro|l)\\b","i");
const household = new RegExp("\\b(?:"+amount+"\\s+)?(manciat[ae]|cucchiain[oi]|cucchiai[oi]|bicchier[ei]|fett[ae]|vasett[oi]|tazz[ae])\\b","i");
const pieces = new RegExp("^"+amount+"(?:\\s+(?:pezzi|pezzo|di))?\\s+","i");
const number = value=>words[value]??Number(String(value).replace(",","."));
const round = value=>Math.round(value*10)/10;
export const validNumber = value=>value!==null && value!==undefined && String(value).trim()!=="" && Number.isFinite(Number(value)) && Number(value)>=0;

export function interpretMeal(text,products=[]) {
  const productAliases=products.filter(item=>item?.code&&item.name&&item.values?.length===5)
    .map(item=>({alias:normalMealText(item.name),food:{values:item.values,portion:item.quantity||100,product:item}}))
    .sort((a,b)=>b.alias.length-a.alias.length);
  return normalMealText(text).replace(/^(?:ho mangiato|a colazione ho preso|colazione)\s*[:–-]?\s+/,"")
    .split(/\s*(?:[+;\n]+|,(?!\d)|\.(?!\d)|\s+(?:con|e|piu)\s+)\s*/).filter(Boolean).map(part=>{
      const match = [...productAliases,...aliases].find(({alias})=>new RegExp("(^|\\W)"+regexLiteral(alias)+"($|\\W)").test(part));
      const measured=part.match(metric), serving=part.match(household), count=part.match(pieces);
      let quantity=null, assumption="";
      if(measured) {
        const unit=measured[2];
        quantity=number(measured[1])*({kg:1000,cl:10,l:1000,litri:1000,litro:1000}[unit]||1);
        if(["ml","cl","l","litri","litro"].includes(unit)) assumption="Volume nominale: i liquidi diversi dall’acqua possono avere densità diversa.";
      } else if (match) {
        const {food}=match;
        if (serving) {
          const unit=serving[2];
          const typical=unit.startsWith("manciat")?food.portion:unit.startsWith("cucchiain")?5:
            unit.startsWith("cucchiai")?10:unit.startsWith("bicchier")?200:unit.startsWith("fett")?food.piece??30:
              unit.startsWith("vasett")?125:unit.startsWith("tazz")&&food.portion===30?30:200;
          quantity=typical*(serving[1]?number(serving[1]):1);
          assumption="Porzione stimata. Correggi il peso se lo conosci.";
        } else if (count&&food.piece) {
          quantity=food.piece*number(count[1]);assumption="Peso per pezzo stimato.";
        } else if (count) {
          assumption="Indicati dei pezzi. Aggiungi il peso totale.";
        } else {
          quantity=food.portion;assumption="Quantità assente. Proposta una porzione tipica.";
        }
      }
      const label=match?(genericNames[match.alias]||match.alias):part;
      const name=label[0].toUpperCase()+label.slice(1);
      const glutenCheck=/\b(muesli|avena|biscott\w*|pane|pasta|farina|pizza|cracker\w*|cereali|salsa|salse|impanat\w*|barrett\w*|granola)\b/.test(part);
      const glutenFree=/\bsenza glutine\b/.test(part);
      const product=match?.food.product;
      const gfEstimate=glutenFree&&!product&&match?.alias.endsWith("senza glutine");
      const useLabel=glutenFree&&!gfEstimate&&!product;
      return {name:product?.name||(useLabel&&match?name+" senza glutine":name),quantity,glutenCheck:glutenCheck||Boolean(product),
        ...(product?{code:product.code}:{}),
        values:match&&!useLabel?[...match.food.values]:NUTRIENTS.map(()=>null),
        assumption:[assumption,product?"Valori del prodotto scansionato.":gfEstimate?"Stima per la versione senza glutine.":
          useLabel||!match?"Valori non disponibili. Usa l’etichetta oppure salva i dati disponibili.":""].filter(Boolean).join(" ")};
    });
}

export function sumItems(items) {
  const total={};
  for (const [i,key] of NUTRIENTS.entries()) {
    let value=0, known=0;
    for (const item of items) {
      if(!validNumber(item.quantity)||!validNumber(item.values?.[i]))continue;
      value+=Number(item.quantity)*Number(item.values[i])/100;
      known++;
    }
    total[key]={value:known?round(value):null,complete:known===items.length&&known>0};
  }
  return total;
}

export function sumMeals(meals) {
  return Object.fromEntries(NUTRIENTS.map(key=>{
    const values=meals.map(meal=>meal.totals?.[key]??(key==="protein"?meal.prot:key==="kcal"?meal.kcal:null)).filter(validNumber);
    return [key,values.length?round(values.reduce((acc,value)=>acc+Number(value),0)):null];
  }));
}

export function nutritionTargets(profile, activities) {
  const weight=Number(profile?.weight), height=Number(profile?.height), age=Number(profile?.age);
  if(!(weight>=30&&weight<=350&&age>=19&&age<=78))return null;
  const protein=[Math.round(1.4*weight),Math.round(2*weight)];
  const factors={sedentary:1.4,moving:1.55,physical:1.7};
  const factor=factors[profile.movement];
  const sexTerm={female:-161,male:5}[profile.sex];
  if(!(height>=120&&height<=230&&factor&&Number.isFinite(sexTerm)))return {protein};
  const resting=10*weight+6.25*height-5*age+sexTerm;
  let end=0, exercise=0, count=0;
  // A multisport recording can overlap its component activities; favor the longest when start times match.
  const ordered=activities.filter(item=>item.calories>0&&item.duration_seconds>0&&Date.parse(item.started_at)>0)
    .sort((a,b)=>Date.parse(a.started_at)-Date.parse(b.started_at)||b.duration_seconds-a.duration_seconds);
  for(const item of ordered) {
    const start=Date.parse(item.started_at);
    if(start<end)continue;
    end=start+item.duration_seconds*1000;
    exercise+=Math.max(0,item.calories-resting*item.duration_seconds/86400);
    count++;
  }
  return {protein, exercise:Math.round(exercise), activityCount:count, maintenance:Math.round((resting*factor+exercise)/50)*50};
}
