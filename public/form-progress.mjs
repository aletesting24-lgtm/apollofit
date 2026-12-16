import { exerciseKey, isTimed, localDay, readReps, readWeight } from "./workout-model.mjs";
import { sumMeals } from "./nutrition.mjs";

function average(values) {
  return values.length ? values.reduce((total,value)=>total+value,0)/values.length : null;
}

export function formProgress(today, timeZone, days, sessions) {
  const windows=[0,7].map(offset=>{
    const dates=Array.from({length:7},(_,i)=>localDay(today+"T12:00:00Z",timeZone,-offset-i));
    const weights=[], calories=[], protein=[], supplements=[];
    for (const date of dates) {
      const day=days[date];
      if(!day)continue;
      const weight=Number(day.weight);
      if(Number.isFinite(weight)&&weight>0)weights.push(weight);
      const totals=sumMeals(Object.values(day.meals||{}));
      if(totals.kcal!==null)calories.push(totals.kcal);
      if(totals.protein!==null)protein.push(totals.protein);
      for (const item of Object.values(day.supplements||{})) supplements.push({...item,date});
    }
    supplements.sort((a,b)=>b.date.localeCompare(a.date)||b.time.localeCompare(a.time));
    return {
      start:dates.at(-1),end:dates[0], metric:{
        weight:{average:average(weights),count:weights.length},
        calories:{average:average(calories),count:calories.length},
        protein:{average:average(protein),count:protein.length},
      }, supplements,
    };
  });

  const exercises=new Map();
  for (const session of sessions) {
    const stamp=Date.parse(session.date);
    if(!Number.isFinite(stamp))continue;
    const date=localDay(stamp,timeZone);
    const period=windows.findIndex(({start,end})=>date>=start&&date<=end);
    if(period===-1)continue;
    for (const detail of session.details||[]) {
      const key=exerciseKey(detail.name);
      if(!key||detail.skipped||isTimed(detail.prescription))continue;
      for (const set of detail.sets||[]) {
        const weight=readWeight(set.kg), reps=readReps(set.reps);
        if(!set.completed||weight===null||reps===null)continue;
        const kg=detail.weight_mode==="per_hand"?Math.round(weight*200)/100:weight;
        const record=exercises.get(key)??{key,name:detail.name,periods:[null,null]};
        const previous=record.periods[period];
        if(!previous||kg>previous.kg||kg===previous.kg&&(reps>previous.reps||reps===previous.reps&&stamp>previous.stamp)) {
          record.periods[period]={kg,reps,date,stamp};
        }
        exercises.set(key,record);
      }
    }
  }
  return {windows,exercises:[...exercises.values()].sort((a,b)=>
    Number(b.periods.every(Boolean))-Number(a.periods.every(Boolean))||a.name.localeCompare(b.name,"it"))};
}
