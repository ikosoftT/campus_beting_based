import {MIN_STAKE,MAX_STAKE} from './bets';

export type StatBet={team?:number;stake:number;multiplier:number;result:string|null;pick:string;settled_at:number|null;created_at:number|null;project:string;student:string};
export type StatCard={promo:string;project:string;wallet:number|null;result:string;open:boolean;team:number|null;closes:number};

export function personalStats(bets:StatBet[]){
 const settled=bets.filter(b=>b.result!==null);
 const won=settled.filter(b=>b.result===b.pick);
 const lost=settled.length-won.length;
 const trades=settled.map(b=>({...b,net:Math.round((b.result===b.pick?b.stake*b.multiplier-b.stake:-b.stake)*100)/100,payout:b.result===b.pick?Math.round(b.stake*b.multiplier*100)/100:0}))
  .sort((a,b)=>(a.settled_at??0)-(b.settled_at??0));
 const staked=bets.reduce((sum,b)=>sum+b.stake,0);
 const settledStaked=settled.reduce((sum,b)=>sum+b.stake,0);
 const payouts=trades.reduce((sum,t)=>sum+t.payout,0);
 const net=Math.round(trades.reduce((sum,t)=>sum+t.net,0)*100)/100;
 let streak=0,streakSide='';
 for(const t of trades){const side=t.net>=0?'W':'L';if(streakSide===side)streak++;else{streak=1;streakSide=side}}
 const pickStats=['Pass','Fail'].map(pick=>{
  const rows=settled.filter(b=>b.pick===pick);
  const hits=rows.filter(b=>b.result===pick).length;
  return {pick,count:rows.length,won:hits,rate:rows.length?hits/rows.length*100:null,
   net:Math.round(trades.filter(t=>t.pick===pick).reduce((sum,t)=>sum+t.net,0)*100)/100};
 });
 const stakeBuckets=Array.from({length:MAX_STAKE-MIN_STAKE+1},(_,i)=>({stake:MIN_STAKE+i,count:bets.filter(b=>b.stake===MIN_STAKE+i).length}));
 const projectMap=new Map<string,{project:string;count:number;won:number;net:number}>();
 for(const t of trades){
  const entry=projectMap.get(t.project)||{project:t.project,count:0,won:0,net:0};
  entry.count++;if(t.net>=0)entry.won++;entry.net=Math.round((entry.net+t.net)*100)/100;
  projectMap.set(t.project,entry);
 }
 const byProject=[...projectMap.values()].sort((a,b)=>b.count-a.count||b.net-a.net).slice(0,5);
 let running=0;
 const timeline=trades.slice(-16).map((t,index)=>{running=Math.round((running+t.net)*100)/100;return {index,net:t.net,cumulative:running,project:t.project}});
 return {total:bets.length,settled:settled.length,won:won.length,lost,pending:bets.length-settled.length,
  winRate:settled.length?won.length/settled.length*100:null,staked,settledStaked,payouts,net,
  roi:settledStaked?net/settledStaked*100:null,avgStake:bets.length?staked/bets.length:null,
  avgPayout:won.length?payouts/won.length:null,bestGain:trades.length?Math.max(...trades.map(t=>t.net)):null,
  worstLoss:trades.length?Math.min(...trades.map(t=>t.net)):null,streak,streakSide,pickStats,stakeBuckets,byProject,timeline};
}

export function marketStats(cards:StatCard[],bets:StatBet[]){
 const wallets=cards.map(c=>c.wallet).filter((w):w is number=>w!==null).sort((a,b)=>a-b);
 const pass=cards.filter(c=>c.result==='Pass').length;
 const fail=cards.filter(c=>c.result==='Fail').length;
 const open=cards.filter(c=>c.open).length;
 const countBy=(key:(c:StatCard)=>string)=>{
  const map=new Map<string,number>();
  for(const c of cards)map.set(key(c),(map.get(key(c))||0)+1);
  return [...map.entries()].map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name)).slice(0,5);
 };
 const settled=bets.filter(b=>b.result!==null);
 const net=Math.round(settled.reduce((sum,b)=>sum+(b.result===b.pick?b.stake*b.multiplier-b.stake:-b.stake),0)*100)/100;
 return {total:cards.length,open,resulted:pass+fail,pass,fail,
  avgWallet:wallets.length?wallets.reduce((a,b)=>a+b,0)/wallets.length:null,
  medianWallet:wallets.length?wallets[Math.floor(wallets.length/2)]:null,
  byPromo:countBy(c=>c.promo),byProject:countBy(c=>c.project),
  myBets:bets.length,myPending:bets.length-settled.length,myNet:net};
}
