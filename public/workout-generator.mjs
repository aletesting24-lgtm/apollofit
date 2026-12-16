import { exerciseGuidance } from "./exercise-guidance.mjs";

export const MAX_SESSION_MINUTES = 45;
export const GENERATOR_SPORTS = { snowboard:"Snowboard", trail_running:"Trail running", fitness:"Fitness" };
export const GENERATOR_GOALS = {
  preparazione_atletica:"Preparazione atletica", forza:"Forza", potenza:"Potenza",
  definizione:"Definizione full body", ipertrofia:"Ipertrofia full body", endurance:"Resistenza trail",
};
export const SPORT_GOALS = {
  snowboard:["preparazione_atletica","forza","potenza","definizione"],
  trail_running:["definizione","forza","endurance"],
  fitness:["definizione","forza","ipertrofia"],
};
export const GENERATOR_EQUIPMENT = {
  manubri:"Manubri", kettlebell:"Kettlebell", bilanciere:"Bilanciere con supporti",
  box:"Box o panca stabile", elastici:"Elastici con ancoraggio", trx:"TRX",
  barra_trazioni:"Barra trazioni", palla_medica:"Palla medica e spazio adatto", zaino:"Zaino caricabile",
  outdoor:"Percorso all’aperto",
};

function exercise(key,name,equipment,options={}) {
  return {key,name,equipment,unit:"reps",perSide:false,known:false,...options};
}

const MOVEMENTS = {
  squat:[
    exercise("front-squat","Front Squat",["bilanciere"],{known:true}),
    exercise("goblet-squat","Goblet squat",["kettlebell"]),
    exercise("squat-con-manubri","Squat con manubri",["manubri"]),
    exercise("squat-a-corpo-libero","Squat a corpo libero",[]),
  ],
  single:[
    exercise("step-up-su-box","Step-up su box",["box"],{known:true,perSide:true}),
    exercise("bulgarian-split-squat","Bulgarian Split Squat",["box"],{known:true,perSide:true}),
    exercise("split-squat","Split squat",[],{perSide:true}),
  ],
  hinge:[
    exercise("stacco-rumeno","Stacco Rumeno",["bilanciere"],{known:true}),
    exercise("stacco-rumeno-manubri","Stacco rumeno con manubri",["manubri"]),
    exercise("single-leg-rdl","Single-Leg RDL",["manubri"],{known:true,perSide:true}),
    exercise("ponte-glutei","Ponte glutei",[]),
  ],
  push:[
    exercise("push-up-trx","Push-up TRX",["trx"],{known:true}),
    exercise("floor-press-manubri","Floor press con manubri",["manubri"]),
    exercise("push-up","Push-up",[]),
  ],
  pull:[
    exercise("rematore-manubrio","Rematore con manubrio",["manubri"],{perSide:true}),
    exercise("trazioni","Trazioni",["barra_trazioni"],{known:true,min:4,max:6}),
    exercise("rematore-trx","Rematore TRX",["trx"]),
    exercise("rematore-elastico","Rematore con elastico",["elastici"]),
    exercise("rematore-zaino","Rematore con zaino ben chiuso",["zaino"]),
    exercise("tirata-prona-w","Tirata prona a W",[],{tracking:"reps"}),
  ],
  core:[
    exercise("copenhagen-plank","Copenhagen Plank",["box"],{known:true,unit:"seconds",perSide:true,min:20,max:25}),
    exercise("dead-bug","Dead bug",[],{perSide:true,min:6,max:8}),
    exercise("plank-laterale","Plank laterale",[],{unit:"seconds",perSide:true,min:20,max:30}),
  ],
  calves:[
    exercise("sl-calf","SL Calf",[],{known:true,perSide:true,min:8,max:12}),
  ],
  power:[
    exercise("lancio-rotazionale-mb","Lancio rotazionale MB",["palla_medica"],{known:true,perSide:true,min:3,max:4,tracking:"reps"}),
    exercise("broad-jump","Broad Jump",[],{known:true,min:3,max:4,tracking:"reps"}),
  ],
};

export const GENERATOR_EXERCISES = Object.values(MOVEMENTS).flat();
const GROUPS = {
  squat:"Forza delle gambe", single:"Controllo e forza su una gamba", hinge:"Catena posteriore",
  push:"Spinta della parte alta", pull:"Tirata della parte alta", core:"Controllo del tronco",
  calves:"Forza del polpaccio", power:"Potenza",
};
const RESERVE_SECONDS = 180;
const CHANGE_SECONDS = 45;
const STRENGTH_SOURCE = "https://pubmed.ncbi.nlm.nih.gov/41843416/";
const SPORT_SOURCES = {
  snowboard:["https://bmjopensem.bmj.com/content/11/3/e002623"],
  trail_running:[
    "https://uphillathlete.com/strength-training/strength-training-for-the-mountain-athlete/",
    "https://jasonkoop.com/koopcast/213-strength-training-masterclass-with-cts-coaches-sarah-scozzaro-and-nicole-rasmuss",
  ],
};

export function estimateSessionSeconds(session) {
  let total = RESERVE_SECONDS;
  for (const [index,block] of session.blocks.entries()) {
    const largestSetCount = Math.max(...block.exercises.map((item)=>item.sets));
    if (index>0) total += CHANGE_SECONDS;
    total += Math.max(0, largestSetCount-1) * (block.rest_seconds || 0);
    for (const exercise of block.exercises) {
      const { unit,max,per_side } = exercise.target;
      const multiplier = unit==="seconds" ? 1 : unit==="meters" ? 2 : 4;
      total += exercise.sets * max * multiplier * (per_side ? 2 : 1);
    }
    if (block.kind==="superset") total += largestSetCount * (block.exercises.length-1) * 15;
  }
  return total;
}

export function formatBlockPrescription(block) {
  return block.exercises.map(({sets,target,rir}) => {
    const range = target.min===target.max ? target.min : target.min+"-"+target.max;
    const unit = target.unit==="seconds" ? "s" : target.unit==="meters" ? "m" : "";
    return sets+"x"+range+unit+(target.per_side ? "/lato" : "")+
      (rir ? " - RIR "+rir.min+(rir.min===rir.max ? "" : "-"+rir.max) : "");
  }).join(" + ") + (block.rest_seconds===null ? "" : " - rec "+block.rest_seconds+"s");
}

function blockFor(item, group,{sets,min,max,rest,rir}) {
  const block = {
    kind:"single",rest_seconds:rest,
    source_cues:{breathing:"",posture:"",note:item.key==="tirata-prona-w" ?
      "Tirata leggera a corpo libero. Con un attrezzo puoi scegliere un rematore con carico." : "",goal:GROUPS[group] || ""},
    exercises:[{
      id:item.key,exercise_key:item.key,name:item.name,sets,
      target:{unit:item.unit,min:item.min??min,max:item.max??max,per_side:item.perSide},
      rir:rir===null ? null : {min:rir,max:rir},
      tracking:item.tracking || (item.unit==="seconds" ? "time" : "load_reps"),
      guidance:exerciseGuidance(item.name),
    }],
  };
  block.prescription_text = formatBlockPrescription(block);
  return block;
}

function timedBlock(key,name,seconds,note) {
  const block = blockFor(exercise(key,name,[],{unit:"seconds"}),"",{sets:1,min:seconds,max:seconds,rest:null,rir:null});
  block.source_cues.note=note;
  return block;
}

function selectMovement(group, index, available, excluded) {
  const eligible = MOVEMENTS[group].filter((item) => !excluded.has(item.key) &&
    item.equipment.every((needed) => available.has(needed)));
  if (!eligible.length) throw new Error("Per " + GROUPS[group].toLowerCase() +
    " serve un’alternativa. Rivedi le esclusioni o l’attrezzatura selezionata.");
  const equipped = eligible.filter((item) => item.equipment.length);
  const options = equipped.length ? equipped : eligible;
  return options[index % options.length];
}

function makeStrengthDay(index,selection,available,excluded) {
  const inSeason = selection.sport==="snowboard" && selection.phase==="in_stagione";
  const force = selection.goal==="forza";
  const compact = inSeason || (selection.sport==="trail_running" && selection.goal==="endurance");
  const singleLeg = index%2===1;
  const day = {
    code:"ABC"[index],kind:"workout",name:"GIORNO "+"ABC"[index]+" FULL BODY",
    focus:inSeason ? "Forza di mantenimento per lo snowboard" : "Gambe, spinta, tirata e core",
    blocks:[timedBlock("riscaldamento-full-body","Riscaldamento",360,"Mobilità dinamica e serie leggere di avvicinamento.")],
  };
  const wantsPower = selection.sport==="snowboard" && !inSeason && index<2 &&
    ["potenza","preparazione_atletica"].includes(selection.goal);
  if (wantsPower && MOVEMENTS.power.some((item)=>!excluded.has(item.key)&&item.equipment.every((key)=>available.has(key)))) {
    day.blocks.push(blockFor(selectMovement("power",index,available,excluded),"power",
      {sets:2,min:3,max:4,rest:75,rir:null}));
  }
  const groups = [singleLeg?"single":"squat","hinge","push","pull","core"];
  for (const group of groups) {
    const item = selectMovement(group,index,available,excluded);
    const isCore = group==="core";
    const isMain = group==="squat" || group==="hinge";
    day.blocks.push(blockFor(item,group,{sets:compact||isCore ? 2 : 3,
      min:force && isMain && item.equipment.length ? 5 : 8,max:force && isMain && item.equipment.length ? 7 : 12,
      rest:isMain ? 105 : isCore ? 45 : 75,rir:isCore ? null : compact ? 3 : 2}));
  }
  if (selection.sport==="trail_running" && !excluded.has("sl-calf")) {
    const calves = blockFor(MOVEMENTS.calves[0],"calves",{sets:2,min:8,max:12,rest:45,rir:2});
    day.blocks.push(calves);
    if (estimateSessionSeconds(day)>MAX_SESSION_MINUTES*60) day.blocks.pop();
  }
  while (estimateSessionSeconds(day)>MAX_SESSION_MINUTES*60) {
    const accessory = day.blocks.slice(1).reverse().find((block) => block.exercises[0].sets>2);
    if (!accessory) throw new Error("La selezione supera il limite di 45 minuti. Prova con un’attrezzatura alternativa.");
    accessory.exercises[0].sets--;
    accessory.prescription_text = formatBlockPrescription(accessory);
  }
  return day;
}

function makeTrailDay(index,hills) {
  return {
    code:"ABC"[index],kind:"workout",name:"GIORNO "+"ABC"[index]+(hills?" TRAIL COLLINARE":" TRAIL FACILE"),
    focus:hills ? "Terreno ondulato a ritmo controllato" : "Fondo aerobico su percorso semplice",
    blocks:[
      timedBlock("avvio-trail","Avvio graduale",420,"Cammina o corri piano."),
      timedBlock(hills?"trail-collinare":"trail-facile",hills?"Trail su terreno ondulato":"Trail facile",hills?1500:1680,
        hills?"Alterna corsa facile e cammino in salita. Scendi con passo controllato.":"Tieni un ritmo a cui riesci a parlare."),
      timedBlock("chiusura-trail","Chiusura facile",300,"Rallenta fino al cammino."),
    ],
  };
}

export function generateWorkoutTemplate(selection) {
  const { sport,goal,days,phase } = selection;
  if (!SPORT_GOALS[sport]?.includes(goal) || !Number.isInteger(days) || days<1 || days>3) {
    throw new Error("Scegli sport, obiettivo e da uno a tre giorni.");
  }
  const available = new Set((selection.equipment || []).filter((key)=>Object.hasOwn(GENERATOR_EQUIPMENT,key)));
  const excluded = new Set(selection.excluded || []);
  const trailEndurance = sport==="trail_running" && goal==="endurance";
  if (trailEndurance && !available.has("outdoor")) throw new Error("Seleziona un percorso all’aperto per la resistenza trail.");
  const sessions = Array.from({length:days},(_,index) => {
    if (trailEndurance && (index===0 || index===2)) return makeTrailDay(index,index===2);
    return makeStrengthDay(index,selection,available,excluded);
  });
  return {
    schema_version:1,slug:"bozza",version:1,
    name:GENERATOR_SPORTS[sport]+" · "+GENERATOR_GOALS[goal],
    category:goal==="definizione"?"ipertrofia":goal,
    sports:{primary:sport,secondary:[]},
    phase:sport==="snowboard" && phase==="in_stagione" ? "in_stagione" : sport==="snowboard" ? "prestagione" : "generale",
    level:"da_valutare",frequency_per_week:days,goals:[goal],equipment:[...available],progression:null,sessions,
    generation:{max_minutes:MAX_SESSION_MINUTES,goal,excluded_exercises:[...excluded],
      sources:[STRENGTH_SOURCE,...(SPORT_SOURCES[sport] || [])]},
  };
}

