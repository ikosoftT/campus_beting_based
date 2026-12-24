type Bet = {stake:number;multiplier:number;result:string|null;pick:string;settled_at:number|null;team:number};
export function performance(bets:Bet[]){
 const settled=bets.filter(b=>b.result!==null);
 const volume=bets.reduce((sum,b)=>sum+b.stake,0);
 const settledVolume=settled.reduce((sum,b)=>sum+b.stake,0);
 const trades=settled.map(b=>({...b,net:Math.round((b.result===b.pick?b.stake*b.multiplier-b.stake:-b.stake)*100)/100}));
 const profit=Math.round(trades.reduce((sum,b)=>sum+b.net,0)*100)/100;
 return {volume,roi:settledVolume?profit/settledVolume*100:null,
  average:bets.length?volume/bets.length:null,
  trades:trades.filter(b=>b.settled_at!==null).sort((a,b)=>a.settled_at!-b.settled_at!).slice(-16)};
}
