import {validStake} from './bets';

import {api,userToken,IntraError} from './intra';
import {db,balance,syncWallet,walletSummary} from './store';
import {roster,cached,type Student} from './campus';
import {applicationToken,apiResponse} from './intra';
import {unstable_cache} from 'next/cache';
import {photoUrl,smallPath} from './photos';
type Project={id:number;current_team_id:number;status:string;'validated?' :boolean|null;updated_at:string;marked_at:string|null;occurrence:number|null;project:{name:string;slug:string;parent_id?:number|null};cursus_ids:number[];user:{id:number;login:string;wallet?:number};teams:{id:number;closed_at:string;status:string}[]};
const DAY=86400000;

function result(p:Project){if(['cancelled','canceled'].includes(p.status))return 'Fail';if(p.status==='finished'&&typeof p['validated?']==='boolean')return p['validated?']?'Pass':'Fail';return ''}
function card(p:Project,student:Student){
 const team=p.teams?.find(t=>t.id===p.current_team_id);
 if(!p.cursus_ids?.includes(21))return null;
 const closes=Date.parse(team?.closed_at??'')+DAY;
 const wallet=Number.isSafeInteger(p.user.wallet)?p.user.wallet!:student.wallet;
 return {id:p.id,team:team?.id??null,student:student.id,name:student.name,login:student.login,steps:[] as string[],project:p.project.name,projectSlug:p.project.slug,promo:student.promo,at:p.marked_at||p.updated_at,attempt:p.occurrence,wallet,path:student.path,closes:Number.isFinite(closes)?closes:0,result:result(p),open:p.status==='waiting_for_correction'&&Date.now()<closes};
}
type Card=NonNullable<ReturnType<typeof card>>;
async function fetchCorrections(campus:number,view:string,days:number){
 const students=await roster(campus),token=await applicationToken();
 const now=new Date(),from=new Date(now.getTime()-72*3600000);
 const marked=view!=='Waiting';
 const base:Record<string,string>={'filter[campus]':String(campus),sort:'id','page[size]':'100'};
 if(marked){base['filter[marked]']='true';base['range[marked_at]']=from.toISOString()+','+now.toISOString()}
 else{base['filter[status]']='waiting_for_correction';base['range[updated_at]']=from.toISOString()+','+now.toISOString()}
 const rows:Project[]=[];
 const ids=new Set<number>();
 let total:number|undefined;
 const maxPages=marked?Math.ceil(days/14)*8:10;
 for(let page=1;;page++){
  const response=await apiResponse('projects_users?'+new URLSearchParams({...base,'page[number]':String(page)}),token);
  const count=response.headers.get('x-total');
  if(count===null||!/^\d+$/.test(count))throw Error('Corrections total count is unavailable.');
  total??=Number(count);
  if(total>maxPages*100)throw Error('Corrections exceed the bounded request budget.');
  const batch:Project[]=await response.json();
  if(Number(count)!==total||!Array.isArray(batch)||batch.length!==Math.min(100,total-rows.length))throw Error('The 42 API returned an incomplete corrections list.');
  for(const row of batch){
   if(!Number.isSafeInteger(row.id)||ids.has(row.id))throw Error('Corrections changed during pagination.');
   ids.add(row.id);rows.push(row);
  }
  if(rows.length===total)break;
 }
 const cards:Card[]=[];
 for(const row of rows){
  const student=students.get(row.user.id);
  if(!student||!row.cursus_ids.includes(21))continue;
  if(marked&&(!row.marked_at||row.project.parent_id||typeof row['validated?']!=='boolean'||!row['validated?']&&row.status!=='finished'))continue;
  if(!marked&&row.status!=='waiting_for_correction')continue;
  const item=card(row,student);
  if(item)cards.push(item);
 }
 cards.sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)||b.id-a.id);
 const internships=new Map<string,Card>();
 const merged=cards.filter(c=>{
  const family=/^(?:42cursus-)?(work-experience-i+)(?=-|$)/.exec(c.projectSlug)?.[1];
  if(!family)return true;
  const [name,step]=c.project.split(/\s+-\s+/,2);
  const key=c.student+':'+family,existing=internships.get(key);
  if(existing){if(step)existing.steps.push(step);return false}
  c.project=name;c.projectSlug=family;c.team=null;c.open=false;
  if(step)c.steps.push(step);
  internships.set(key,c);return true;
 });
 return {cards:merged,fetchedAt:now.toISOString()};
}
const pendingFeed=cached(60000,(key:string)=>{
 const campus=Number(key.split(':')[0]);
 return unstable_cache(()=>fetchCorrections(campus,'Waiting',1),['think-72h-waiting-v1',key],{revalidate:60})();
});
const marksFeed=cached(60000,(key:string)=>{
 const [campus,days]=key.split(':').map(Number);
 return unstable_cache(()=>fetchCorrections(campus,'Latest results',days),['think-72h-marks-v1',key],{revalidate:60})();
});
const refreshWallet=cached(60000,async(id:number)=>{
 const me=await api('me',userToken(id));
 syncWallet(id,me.wallet);
 return {name:me.usual_full_name||me.displayname||me.login,login:me.login,photo:photoUrl(id,smallPath(me.image?.versions?.small))};
});
export const reconcile=cached(30000,async(id:number)=>{
 const pending=db().prepare('SELECT team,project_id FROM bets WHERE owner=? AND result IS NULL').all(id);
 if(!pending.length)return {unverified:0};
 const token=await applicationToken();
 let unverified=0;
 for(const bet of pending){
  try{
   const project:Project|null=bet.project_id?await api('projects_users/'+bet.project_id,token):null;
   let outcome='';
   if(project?.current_team_id===bet.team)outcome=result(project);
   // A project record can advance to a later attempt. Check the original team then.
   if(!project||project.current_team_id!==bet.team||project.status==='in_progress'){
    const team=await api('teams/'+bet.team,token);
    if(['cancelled','canceled'].includes(team.status))outcome='Fail';
    if(team.status==='finished'&&typeof team['validated?']==='boolean')outcome=team['validated?']?'Pass':'Fail';
   }
   if(outcome)db().prepare('UPDATE bets SET result=?,settled_at=? WHERE team=? AND result IS NULL').run(outcome,Date.now(),bet.team);
  }catch(error){
   unverified++;
   if(error instanceof IntraError&&(error.status===429||error.status===401))throw error;
  }
 }
 return {unverified};
});
export async function board(id:number,campus:number,view='Waiting',days=1){
 let settlementError='',walletError='';
 let needsSignIn=false;
 let profile:Awaited<ReturnType<typeof refreshWallet>>|null=null;
 const refreshes=await Promise.allSettled([refreshWallet(id),reconcile(id)]);
 if(refreshes[0].status==='fulfilled')profile=refreshes[0].value;
 if(refreshes[0].status==='rejected'){
  needsSignIn=refreshes[0].reason instanceof IntraError&&refreshes[0].reason.status===401;
  walletError=needsSignIn?'Reconnect Intra to refresh your wallet.':'Wallet sync delayed';
 }
 if(refreshes[1].status==='rejected'||refreshes[1].value.unverified>0){
  settlementError='Some results are awaiting verification';
 }
 let cards:Card[]=[];
 let promos:string[]=[];
 let feedError='',promo='Unknown',fetchedAt:string|null=null;
 try{
  if(!['My bets','Dashboard'].includes(view)){
  const members=await roster(campus);
  promo=members.get(id)?.promo??'Unknown';
  promos=[...new Set([...members.values()].map(m=>m.promo))].sort().reverse();
  if(members.size&&!['My bets','Dashboard'].includes(view)){
   const feed=view==='Waiting'?await pendingFeed(String(campus)):await marksFeed(campus+':3');
   cards=feed.cards;fetchedAt=feed.fetchedAt;
  }
  }
 }catch(error){
  feedError=error instanceof Error?'Corrections temporarily unavailable. '+error.message:'Corrections temporarily unavailable.';
 }
 const total=balance(id);
 return {needsSignIn,walletError,profile,promos,settlementError,feedError,fetchedAt,promo,wallet:walletSummary(id),base:Number(db().prepare('SELECT base FROM accounts WHERE id=?').get(id)?.base),total,cards:cards.map(({path,...c})=>({...c,mine:c.student===id,photo:photoUrl(c.student,path)})),bets:db().prepare('SELECT team,student,project,pick,stake,result,multiplier,created_at,settled_at FROM bets WHERE owner=? ORDER BY rowid DESC').all(id)};
}
export async function place(id:number,campus:number,input:{project:number;team:number;pick:string;stake:number}){
 if(!Number.isSafeInteger(input.project)||!Number.isSafeInteger(input.team)||!validStake(input.stake)||!['Pass','Fail'].includes(input.pick))throw Error('Choose a whole-number stake between 10 and 30 EC and a valid outcome.');
 await refreshWallet(id);
 const token=await applicationToken(),p:Project=await api('projects_users/'+input.project,token);const student=(await roster(campus)).get(p.user.id);
 const c=student?card(p,student):null;
 db().exec('BEGIN IMMEDIATE');try{
 const total=balance(id);
 if(!c?.open||c.closes<=Date.now()||c.team!==input.team||c.student===id||!Number.isSafeInteger(p.user.wallet)||c.wallet===null||c.wallet>total||input.stake>total)throw Error('This prediction is no longer eligible.');
 if(db().prepare('SELECT 1 FROM bets WHERE owner=? AND team=?').get(id,c.team))throw Error('You already predicted this correction.');
 db().prepare('INSERT INTO bets(owner,team,project,student,pick,stake,result,project_id,multiplier,created_at) VALUES(?,?,?,?,?,?,NULL,?,?,?)').run(id,c.team,c.project,c.login,input.pick,input.stake,c.id,input.pick==='Pass'?1.5:2.39,Date.now());
 db().exec('COMMIT');
 }catch(e){db().exec('ROLLBACK');throw e}
}
