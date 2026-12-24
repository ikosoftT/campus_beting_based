import {db} from './store';
import {apiResponse,applicationToken} from './intra';
import {smallPath} from './photos';

export function cohort(begin?:string){
 const date=new Date(begin??'');
 if(!Number.isFinite(date.getTime()))return 'Unknown';
 const year=date.getUTCFullYear();
 return year===2019?(date.getUTCMonth()===2?'2019-03':'2019-10'):String(year);
}

export function cached<K,V>(ttl:number,load:(key:K)=>Promise<V>){
 const ready=new Map<K,{value:V;expires:number}>();
 const pending=new Map<K,Promise<V>>();
 return async(key:K)=>{
  const hit=ready.get(key);
  if(hit&&hit.expires>Date.now())return hit.value;
  let task=pending.get(key);
  if(!task){
   task=load(key).then(value=>{ready.set(key,{value,expires:Date.now()+ttl});return value}).finally(()=>pending.delete(key));
   pending.set(key,task);
  }
  return task;
 };
}

export type Student={id:number;login:string;name:string;wallet:number|null;path:string;promo:string};
type Enrollment={
 id:number;cursus_id:number;begin_at:string;end_at:string|null;level:number;
 user:{id:number;login:string;usual_full_name?:string;displayname?:string;wallet:number;kind:string;'active?':boolean;'staff?':boolean;'alumni?':boolean;image?:{versions?:{small?:string}}}
};
export const roster=cached(3600000,async(campus:number)=>{
 const snapshot=db().prepare('SELECT value FROM snapshots WHERE key=? AND expires>?').get('roster:'+campus,Date.now());
 if(snapshot)return new Map<number,Student>(JSON.parse(String(snapshot.value)));
 const token=await applicationToken(), seen=new Set<number>(), members=new Map<number,Student>(), active=new Set<number>();
 const exclusions=new Set((process.env.FORTYTWO_EXCLUDED_USER_IDS||'').split(',').map(Number));
 let total:number|undefined;
 for(let page=1;;page++){
  const query=new URLSearchParams({'filter[campus_id]':String(campus),sort:'id','page[size]':'100','page[number]':String(page)});
  const response=await apiResponse('cursus/21/cursus_users?'+query,token);
  const header=response.headers.get('x-total');
  if(header===null||!/^\d+$/.test(header))throw Error('Campus roster count unavailable.');
  total??=Number(header);
  const rows:Enrollment[]=await response.json();
  if(Number(header)!==total||!Array.isArray(rows)||rows.length!==Math.min(100,total-seen.size))throw Error('Campus roster incomplete.');
  for(const row of rows){
   if(!Number.isSafeInteger(row.id)||seen.has(row.id)||row.cursus_id!==21)throw Error('Campus roster changed during refresh.');
   seen.add(row.id);
   const u=row.user;
   if(!u||row.end_at&&Date.parse(row.end_at)<=Date.now()||!u['active?']||u.kind!=='student'||u['staff?']||u['alumni?']||exclusions.has(u.id)||!Number.isFinite(row.level))continue;
   if(active.has(u.id)){members.delete(u.id);continue}
   active.add(u.id);
   members.set(u.id,{id:u.id,login:u.login,name:u.usual_full_name||u.displayname||u.login,wallet:Number.isSafeInteger(u.wallet)?u.wallet:null,path:smallPath(u.image?.versions?.small),promo:cohort(row.begin_at)});
  }
  if(seen.size===total){
   db().prepare('INSERT OR REPLACE INTO snapshots VALUES(?,?,?)').run('roster:'+campus,JSON.stringify([...members]),Date.now()+3600000);
   return members;
  }
 }
});
