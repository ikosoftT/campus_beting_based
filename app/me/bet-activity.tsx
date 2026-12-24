import {ArrowUpRight,ArrowDownRight,Clock,CheckCircle2,XCircle,Inbox} from 'lucide-react';
import {currency} from '@/lib/bets';

export type ActivityBet={team:number;student:string;project:string;pick:string;stake:number;multiplier:number;result:string|null;created_at:number|null;settled_at:number|null};
const date=(time:number)=>new Date(time).toLocaleString(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
export default function BetActivity({bets,filter}:{bets:ActivityBet[];filter:string}){
  const visible=bets.filter(b=>filter==='Pending'?!b.result:filter==='Won'?b.result===b.pick:filter==='Lost'?!!b.result&&b.result!==b.pick:true);
  if(!visible.length)return <div className="positions-empty"><Inbox size={28}/><strong>No activity yet</strong><p>Your predictions will appear here as you place bets.</p></div>;
  return <section className="activity-section"><div className="activity-heading"><h2>Activity</h2><span>{visible.length} {visible.length===1?'prediction':'predictions'}</span></div><div className="activity-list">{visible.map(b=>{
   const pending=!b.result,won=b.result===b.pick;
   const payout=Math.round(b.stake*b.multiplier*100)/100;
   const net=won?payout-b.stake:-b.stake;
   const Status=pending?Clock:won?CheckCircle2:XCircle;
   return <article className="activity-row" key={b.team}>
    <div className={'activity-icon '+(pending?'pending':won?'won':'lost')}><Status size={17}/></div>
    <div className="activity-details"><strong>{b.project}</strong><div className="activity-meta"><a href={'https://profile.intra.42.fr/users/'+encodeURIComponent(b.student)} target="_blank" rel="noreferrer">@{b.student}<ArrowUpRight size={11}/></a><span className={'position-pick '+b.pick.toLowerCase()}>{b.pick==='Pass'?<ArrowUpRight size={12}/>:<ArrowDownRight size={12}/>} {b.pick} · {b.multiplier.toFixed(2)}×</span><time dateTime={b.created_at?new Date(b.created_at).toISOString():undefined}>{b.created_at?date(b.created_at):'Earlier bet'}</time></div></div>
    <div className="activity-amounts"><strong className={pending?'muted':won?'positive':'negative'}>{pending?currency(b.stake):(net>=0?'+':'')+currency(net)}</strong><span>{pending?'Reserved · potential '+currency(payout):won?'Returned '+currency(payout):'Stake '+currency(b.stake)}</span></div>
    <span className={'position-status '+(pending?'pending':won?'won':'lost')}><Status size={11}/>{pending?'Pending':won?'Won':'Lost'}</span>
   </article>;
  })}</div></section>;
}
