import { createClient } from 'npm:@supabase/supabase-js@2';

const API='https://personal.connectapi.garmin.com';
class GarminError extends Error {
  blocksFollowup:boolean;
  constructor(metric:string,status?:number){
    super(status===401||status===403?'Accesso Garmin rifiutato. Verifica la chiave personale e la sua scadenza.':status===429?'Garmin ha raggiunto il limite di richieste. Riproveremo al prossimo giro.':'Risposta Garmin non disponibile ('+metric+(status?', HTTP '+status:'')+').');
    this.blocksFollowup=status===401||status===403||status===429;
  }
}
function garminDay(date:Date,timeZone:string,offset=0){
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
  const part=(name:string)=>Number(parts.find((value)=>value.type===name)?.value);
  return new Date(Date.UTC(part('year'),part('month')-1,part('day')+offset)).toISOString().slice(0,10);
}
function number(value:unknown){
  if(value===null||value===undefined||value==='')return null;
  const parsed=Number(value);return Number.isFinite(parsed)&&parsed>=0?parsed:null;
}
function timestamp(value:unknown){
  const source=typeof value==='string'&&!/^\d+$/.test(value)?value.trim().replace(' ','T'):Number(value);
  if(!source)return null;
  const utc=typeof source==='string'&&!/(?:Z|[+-]\d{2}:?\d{2})$/i.test(source)?source+'Z':source;
  const parsed=new Date(utc);return Number.isNaN(parsed.getTime())?null:parsed.toISOString();
}
function mapActivity(a:any,ownerId:string){
  const started=timestamp(a.startTimeGMT??a.beginTimestamp);
  if(a.activityId==null||!started)return null;
  return {user_id:ownerId,garmin_activity_id:String(a.activityId),started_at:started,activity_type:a.activityType?.typeKey??a.activityTypeKey??'other',name:a.activityName??null,duration_seconds:number(a.duration??a.elapsedDuration),average_hr:number(a.averageHR),max_hr:number(a.maxHR),calories:number(a.calories),device_name:a.deviceName??null};
}
function sleepMetrics(payload:any,day:string){
  const sleep=payload?.dailySleepDTO??payload?.dailySleep??payload;
  if(!sleep||(sleep.calendarDate&&sleep.calendarDate!==day))return {};
  const seconds=number(sleep.sleepTimeSeconds), score=number(sleep.sleepScores?.overall?.value??sleep.sleepScore), start=timestamp(sleep.sleepStartTimestampGMT);
  return {...(seconds&&seconds>0?{sleep_minutes:Math.round(seconds/60)}:{}),...(start?{sleep_started_at:start}:{}),...(score&&score>0?{sleep_score:score}:{})};
}
function dailyHrv(payload:any,day:string){
  const summary=payload?.hrvSummary??payload;
  if(summary?.calendarDate&&summary.calendarDate!==day)return {};
  const value=number(summary?.lastNightAvg);return value&&value>0?{overnight_hrv:value}:{};
}
function restingHeartRate(payload:any,day:string){
  const summary=Array.isArray(payload)?payload.find(item=>item.calendarDate===day):payload;
  if(summary?.calendarDate&&summary.calendarDate!==day)return {};
  const value=number(summary?.restingHeartRate??summary?.restingHR);return value&&value>0?{resting_hr:value}:{};
}
async function garminFetch(path:string,metric:string,options:RequestInit,allowNoData=false){
  const response=await fetch(API+path,{...options,signal:AbortSignal.timeout(8000)}).catch(()=>{throw new GarminError(metric);});
  if(response.status===204||(allowNoData&&response.status===404))return null;
  if(!response.ok)throw new GarminError(metric,response.status);
  return response.text();
}
async function connectGarmin(key:string){
  const body=await garminFetch('/personalapitoken-service/personal-api/personal-api-key/token','accesso',{method:'POST',headers:{Authorization:'ApiKey '+key,Accept:'*/*'}});
  let token;try{const result=JSON.parse(body??'null');token=typeof result==='string'?result:result?.access_token??result?.accessToken??result?.token;}catch{token=body?.trim();}
  if(typeof token!=='string'||!/^[-\w]+\.[-\w]+\.[-\w]+$/.test(token))throw new GarminError('accesso');
  return async(path:string,metric:string,allowNoData=false)=>{
    const data=await garminFetch(path,metric,{headers:{Authorization:'Bearer '+token,Accept:'application/json'}},allowNoData);
    try{return JSON.parse(data??'null');}catch{throw new GarminError(metric);}
  };
}
type GarminRead = Awaited<ReturnType<typeof connectGarmin>>;
async function* activityPages(readGarmin:GarminRead,ownerId:string,fromDay:string,toDay:string){
  const pageSize=50, seen=new Set<string>();
  for(let page=0;page<40;page++){
    const query=new URLSearchParams({start:String(page*pageSize),limit:String(pageSize),startDate:fromDay,endDate:toDay});
    const payload=await readGarmin('/activitylist-service/activities/search/activities?'+query,'attività');
    const list=Array.isArray(payload)?payload:payload?.activities??payload?.activityList;
    if(!Array.isArray(list))throw new GarminError('formato attività');if(!list.length)return;
    const rows=new Map();
    for(const activity of list){const row=mapActivity(activity,ownerId);if(!row)throw new GarminError('data o ID attività');if(!seen.has(row.garmin_activity_id))rows.set(row.garmin_activity_id,row);}
    if(!rows.size)throw new GarminError('paginazione attività'); rows.forEach(row=>seen.add(row.garmin_activity_id)); yield [...rows.values()];
    if(list.length<pageSize)return;
  }
  throw new GarminError('limite paginazione attività');
}
async function healthForDay(readGarmin:GarminRead,day:string){
  const date=encodeURIComponent(day);
  const results=await Promise.allSettled([
    readGarmin('/sleep-service/sleep/dailySleep?date='+date,'sonno',true).then(data=>sleepMetrics(data,day)),
    readGarmin('/hrv-service/hrv/'+date,'HRV',true).then(data=>dailyHrv(data,day)),
    readGarmin('/usersummary-service/usersummary/daily?calendarDate='+date,'frequenza a riposo',true).then(data=>restingHeartRate(data,day)),
  ]);
  return {metrics:Object.assign({},...results.filter(result=>result.status==='fulfilled').map(result=>result.value)),errors:results.filter(result=>result.status==='rejected').map(result=>result.reason.message)};
}
const cors = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, apikey, x-client-info, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'};
const respond = (data: object, status=200) => Response.json(data,{status,headers:cors});
async function matchesSecret(value: string|null, secret: string) {
  if (!value || value.length>512 || !secret) return false;
  const encoder=new TextEncoder();
  const [submitted,expected]=await Promise.all([value,secret].map(async text=>new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(text)))));
  let diff=0; for(let i=0;i<expected.length;i++)diff|=submitted[i]^expected[i]; return diff===0;
}
Deno.serve(async(request)=>{
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
  if(request.method!=='POST')return respond({error:'Usa POST.'},405);
  const url=Deno.env.get('SUPABASE_URL'), serviceKey=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const ownerId=Deno.env.get('APOLLOFIT_OWNER_ID'), personalKey=Deno.env.get('GARMIN_PERSONAL_API_KEY');
  const cronSecret=Deno.env.get('APOLLOFIT_CRON_SECRET')??'', timeZone=Deno.env.get('APOLLOFIT_TIMEZONE')??'Europe/Rome';
  if(!url||!serviceKey||!ownerId||!personalKey)return respond({error:'Sincronizzazione Garmin da configurare.'},503);
  const db=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
  if(!await matchesSecret(request.headers.get('x-apollofit-cron-secret'),cronSecret)){
    const token=request.headers.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1];
    if(!token)return respond({error:'Accedi ad ApolloFit.'},401);
    const {data,error}=await db.auth.getUser(token);
    if(error||!data.user)return respond({error:'Sessione scaduta. Accedi di nuovo.'},401);
    if(data.user.id!==ownerId)return respond({error:'Account non autorizzato.'},403);
  }
  const runId=crypto.randomUUID();
  const {data:acquired,error:lockError}=await db.rpc('apollofit_start_garmin_sync',{owner_id:ownerId,run_id:runId});
  if(lockError)return respond({error:'Sincronizzazione Garmin da configurare in Supabase.'},503);
  if(!acquired)return respond({error:'Sincronizzazione in corso o appena avviata.'},409);
  let activities=0, healthDays=0, activitySuccess=false;
  const errors=new Set<string>(), now=new Date();
  try{
    const {data:previous,error:statusError}=await db.from('garmin_sync_state').select('last_success_at,last_activity_success_at').eq('user_id',ownerId).single();
    if(statusError)throw new Error('Impossibile leggere lo stato in Supabase.');
    const age=(value:string|null)=>value?Math.ceil(Math.max(0,now.getTime()-Date.parse(value))/86400000):45;
    const gap=age(previous?.last_success_at), activityGap=age(previous?.last_activity_success_at);
    const readGarmin=await connectGarmin(personalKey);
    let skipHealth=false;
    try{
      for await(const rows of activityPages(readGarmin,ownerId,garminDay(now,timeZone,-Math.min(45,Math.max(7,activityGap+3))),garminDay(now,timeZone))){
        const {error}=await db.from('garmin_activities').upsert(rows,{onConflict:'user_id,garmin_activity_id'});
        if(error)throw new Error('Salvataggio delle attività Garmin non riuscito.');
        activities+=rows.length;
      }
      activitySuccess=true;
    }catch(error){
      errors.add(error instanceof Error?error.message:'Import attività non riuscito.');
      skipHealth=error instanceof GarminError&&error.blocksFollowup;
    }
    const healthLookback=Math.min(6,Math.max(2,gap));
    for(let offset=0;!skipHealth&&offset>=-healthLookback;offset--){
      const day=garminDay(now,timeZone,offset), health=await healthForDay(readGarmin,day);
      health.errors.forEach((message:string)=>errors.add(message));
      if(Object.keys(health.metrics).length){
        const {error}=await db.from('garmin_daily_health').upsert({user_id:ownerId,log_date:day,...health.metrics},{onConflict:'user_id,log_date'});
        if(error)errors.add('Salvataggio delle misure Garmin non riuscito.');else healthDays++;
      }
      if(health.errors.some((message:string)=>/limite di richieste|Accesso Garmin rifiutato/.test(message)))break;
    }
  }catch(error){errors.add(error instanceof GarminError?error.message:'Sincronizzazione non completata. Verifica la configurazione.');}
  const updates={activity_count:activities,health_day_count:healthDays,last_error:errors.size?[...errors].join(' '):null,
    ...(activitySuccess?{last_activity_success_at:now.toISOString()}:{}),...(errors.size?{}:{last_success_at:new Date().toISOString()}),lease_id:null,lease_until:null};
  const {error:saveError}=await db.from('garmin_sync_state').update(updates).eq('user_id',ownerId).eq('lease_id',runId);
  if(saveError)return respond({error:'Impossibile salvare lo stato della sincronizzazione.'},503);
  return respond({activities,healthDays,warning:updates.last_error});
});
