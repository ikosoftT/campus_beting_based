import {ArrowUpRight,ArrowDownRight,Clock,CheckCircle2,XCircle,Inbox} from 'lucide-react';

export type ActivityBet={team:number;student:string;project:string;pick:string;stake:number;multiplier:number;result:string|null;created_at:number|null;settled_at:number|null};
const coins=(amount:number)=>amount.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
const date=(time:number)=>new Date(time).toLocaleString(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
export default function BetActivity({bets,filter}:{bets:ActivityBet[];filter:string}){
 const visible=bets.filter(b=>filter==='Pending'?!b.result:filter==='Won'?b.result===b.pick:filter==='Lost'?!!b.result&&b.result!==b.pick:true);
 if(!visible.length)return <div className="positions-empty"><Inbox size={28}/><strong>No positions here yet</strong><p>Your predictions will appear as you place bets.</p></div>;
 return <div className="positions-wrap"><table className="positions-table"><caption className="sr-only">Your prediction and wallet activity</caption><thead><tr><th>Project / Student</th><th>Prediction</th><th>Stake</th><th>Return</th><th>Net P/L</th><th>Status</th></tr></thead><tbody>{visible.map(b=>{
  const pending=!b.result,won=b.result===b.pick;
  const payout=Math.round(b.stake*b.multiplier*100)/100;
  const net=won?payout-b.stake:-b.stake;
  const Status=pending?Clock:won?CheckCircle2:XCircle;
  return <tr key={b.team}>
   <td><strong>{b.project}</strong><a href={'https://profile.intra.42.fr/users/'+encodeURIComponent(b.student)} target="_blank" rel="noreferrer">@{b.student}<ArrowUpRight size={11}/></a><time dateTime={b.created_at?new Date(b.created_at).toISOString():undefined}>{b.created_at?date(b.created_at):'Earlier bet'}</time></td>
   <td><span className={'position-pick '+b.pick.toLowerCase()}>{b.pick==='Pass'?<ArrowUpRight size={13}/>:<ArrowDownRight size={13}/>} {b.pick}</span><small>{b.multiplier.toFixed(2)}×</small></td>
   <td className="numeric">{coins(b.stake)}<small>{pending?'Reserved':'EC'}</small></td>
   <td className="numeric">{coins(pending||won?payout:0)}<small>{pending?'Potential':'Returned'}</small></td>
   <td className={'numeric '+(pending?'muted':won?'positive':'negative')}>{pending?'—':(net>=0?'+':'')+coins(net)}<small>{pending?'Unrealized':'EC'}</small></td>
   <td><span className={'position-status '+(pending?'pending':won?'won':'lost')}><Status size={12}/>{pending?'Pending':won?'Won':'Lost'}</span>{b.settled_at&&<time>{date(b.settled_at)}</time>}</td>
  </tr>;
 })}</tbody></table></div>;
}
