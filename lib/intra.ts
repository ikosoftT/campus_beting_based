import {clientId,clientSecret,verify} from './auth';
import {cookies} from 'next/headers';
import {db} from './store';
export async function session(){return verify((await cookies()).get('session')?.value||'')}
let appToken='', expires=0;
export async function applicationToken(){
 if(Date.now()<expires)return appToken;
 const r=await fetch('https://api.intra.42.fr/oauth/token',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({grant_type:'client_credentials',client_id:clientId(),client_secret:clientSecret()}),signal:AbortSignal.timeout(30000)});
 if(!r.ok)throw Error('Application token unavailable');
 const t=await r.json();appToken=t.access_token;expires=Date.now()+(t.expires_in-60)*1000;return appToken;
}
export function userToken(id:number){return String(db().prepare('SELECT token FROM accounts WHERE id=?').get(id)?.token||'')}
export class IntraError extends Error { constructor(public status:number,message:string){super(message)} }
const sleep = (ms:number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const shared = globalThis as typeof globalThis & { intraBudget?: {starts:number[]; queue:Promise<void>; resume:number} };
const budget = shared.intraBudget ??= {starts:[],queue:Promise.resolve(),resume:0};
function reserve(){
 const slot = budget.queue.then(async()=>{
  const starts=budget.starts;
  const delay=Math.max(budget.resume,(starts[starts.length-1]??0)+600)-Date.now();
  if(delay>30000)throw new IntraError(429,'Intra rate limit reached. Try again later.');
  if(delay>0)await sleep(delay);
  const now=Date.now();
  while(starts.length && starts[0]<=now-3600000)starts.shift();
  if(starts.length>=1180)throw new IntraError(429,'Hourly Intra request budget reached.');
  starts.push(now);
 });
 budget.queue=slot.catch(()=>{});
 return slot;
}
export async function apiResponse(path:string,token:string){
 for(let attempt=0;;attempt++){
  await reserve();
  const response=await fetch('https://api.intra.42.fr/v2/'+path,{headers:{Authorization:'Bearer '+token},cache:'no-store',signal:AbortSignal.timeout(30000)});
  if(response.ok)return response;
  const status=response.status;
  const retryAfter=response.headers.get('retry-after');
  const retryMs=retryAfter?(Number.isFinite(Number(retryAfter))?Number(retryAfter)*1000:Date.parse(retryAfter)-Date.now()):0;
  const delay=Math.max(750*2**attempt,retryMs||0);
  if(status===429)budget.resume=Math.max(budget.resume,Date.now()+delay);
  if(attempt>=2||delay>30000||(status!==429&&status<500))
   throw new IntraError(status,status===401?'Your Intra session expired. Sign in again.':'Intra is temporarily unavailable ('+status+').');
  await sleep(delay);
 }
}
export async function api(path:string,token:string){return (await apiResponse(path,token)).json()}
