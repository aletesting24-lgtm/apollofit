import { exerciseKey, isTimed, localDay, readReps, readWeight } from "./workout-model.mjs";
import { nutritionTargets, sumMeals } from "./nutrition.mjs";

function average(values) {
  return values.length ? values.reduce((total,value)=>total+value,0)/values.length : null;
}

export function formProgress(today, timeZone, days, sessions, profile, garminRows=[]) {
  const activities=new Map();
  for(const row of garminRows) {
    const stamp=Date.parse(row.started_at);
    if(!Number.isFinite(stamp))continue;
    const date=localDay(stamp,timeZone);
    if(!activities.has(date))activities.set(date,[]);
    activities.get(date).push(row);
  }
  const windows=Array.from({length:8},(_,week)=>{
    const offset=week*7;
    const dates=Array.from({length:7},(_,i)=>localDay(today+"T12:00:00Z",timeZone,-offset-i));
    const weights=[], calories=[], protein=[], supplements=[], trainingEnergy=[];
    for (const date of dates) {
      const day=days[date];
      if(!day)continue;
      const weight=Number(day.weight);
      if(Number.isFinite(weight)&&weight>0)weights.push(weight);
      const totals=sumMeals(Object.values(day.meals||{}));
      if(totals.kcal!==null)calories.push(totals.kcal);
      if(totals.protein!==null)protein.push(totals.protein);
      const recorded=activities.get(date);
      if(day.complete&&totals.kcal>0&&!Object.values(day.meals||{}).some(meal=>meal.partial)&&
        recorded?.length&&recorded.every(row=>row.calories>0&&row.duration_seconds>0)) {
        const target=nutritionTargets(profile,recorded);
        if(target?.maintenance)trainingEnergy.push({actual:totals.kcal,target:target.maintenance});
      }
      for (const item of Object.values(day.supplements||{})) supplements.push({...item,date});
    }
    supplements.sort((a,b)=>b.date.localeCompare(a.date)||b.time.localeCompare(a.time));
    return {
      start:dates.at(-1),end:dates[0], metric:{
        weight:{average:average(weights),count:weights.length},
        calories:{average:average(calories),count:calories.length},
        protein:{average:average(protein),count:protein.length},
      }, supplements, trainingEnergy,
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
        const record=exercises.get(key)??{key,name:detail.name,periods:windows.map(()=>null)};
        const previous=record.periods[period];
        if(!previous||kg>previous.kg||kg===previous.kg&&(reps>previous.reps||reps===previous.reps&&stamp>previous.stamp)) {
          record.periods[period]={kg,reps,date,stamp};
        }
        exercises.set(key,record);
      }
    }
  }
  return {windows,exercises:[...exercises.values()].sort((a,b)=>
    b.periods.filter(Boolean).length-a.periods.filter(Boolean).length||a.name.localeCompare(b.name,"it"))};
}

export function progressSummary(progress,exercise) {
  const weightWeeks=progress.windows.filter(week=>week.metric.weight.count>=2);
  const firstWeight=weightWeeks.at(-1)?.metric.weight.average, latestWeight=weightWeeks[0]?.metric.weight.average;
  const weight=weightWeeks.length<2?null:{from:firstWeight,to:latestWeight,change:latestWeight-firstWeight,
    status:Math.abs(latestWeight-firstWeight)<firstWeight*.005?"stable":latestWeight>firstWeight?"up":"down"};
  const sets=exercise?.periods.filter(Boolean)??[];
  const firstSet=sets.at(-1), latestSet=sets[0];
  const force=sets.length<2?null:{first:firstSet,latest:latestSet,status:compareSets(firstSet,latestSet)};
  const energyDays=progress.windows.slice(0,2).flatMap(week=>week.trainingEnergy);
  const actual=average(energyDays.map(day=>day.actual)), target=average(energyDays.map(day=>day.target));
  const energy={actual,target,count:energyDays.length,status:energyDays.length<3?null:
    actual<target*.9?"below":actual>target*1.1?"above":"near"};
  return {weight,force,energy};
}

function compareSets(first,latest) {
  const kg=Math.sign(latest.kg-first.kg), reps=Math.sign(latest.reps-first.reps);
  if(kg*reps<0)return "mixed";
  return kg+reps>0?"up":kg+reps<0?"down":"stable";
}
