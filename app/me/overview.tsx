'use client';
import Link from 'next/link';
import {ArrowUpRight,Wallet,TrendingUp,Activity,Percent,Layers,ArrowDownLeft,Coins} from 'lucide-react';
import {performance} from '@/lib/performance';
import {currency} from '@/lib/bets';
import type {ActivityBet} from './bet-activity';

type WalletData={base:number;available:number;total:number;reserved:number;profit:number;payouts:number;count:number;won:number;lost:number;pending:number;syncedAt:number|null};

export default function Overview({wallet,bets}:{wallet:WalletData;bets:ActivityBet[]}){
 const stats=performance(bets);
 const settled=wallet.won+wallet.lost;
 const scale=Math.max(1,...stats.trades.map(t=>Math.abs(t.net)));
 return <div className="portfolio-overview">
  <div className="portfolio-top">
   <section className="portfolio-balance">
    <div className="portfolio-caption"><Wallet size={16}/> Total wallet <span>USD</span></div>
    <div className="portfolio-value">{currency(wallet.total)}</div>
    <div className={'portfolio-pnl '+(wallet.profit<0?'negative':'positive')}><TrendingUp size={15}/>{wallet.profit>=0?'+':''}{currency(wallet.profit)} <span>realized profit / loss</span></div>
    <div className="portfolio-allocation"><div><span>Available to bet</span><strong>{currency(wallet.available)}</strong></div><div><span>Reserved</span><strong>{currency(wallet.reserved)}</strong></div></div>
    <div className="portfolio-source"><span>Intra balance</span><strong>{currency(wallet.base)}</strong></div>
    {wallet.syncedAt&&<small className="portfolio-sync">Synced {new Date(wallet.syncedAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</small>}
   </section>
   <section className="returns-panel">
    <div className="portfolio-panel-heading"><div><Activity size={16}/><h2>Realized returns</h2></div><span>Last {stats.trades.length} settled bets</span></div>
    {stats.trades.length?<><div className="returns-chart" role="img" aria-label="Net profit and loss per settled bet">
     <div className="chart-zero"/>
     {stats.trades.map((trade,index)=><div className="return-column" key={trade.team}><div className={'return-bar '+(trade.net>=0?'gain':'loss')} style={{height:Math.max(2,Math.abs(trade.net)/scale*44)+'%',...(trade.net>=0?{bottom:'50%'}:{top:'50%'})}} title={'Bet '+(index+1)+': '+currency(trade.net)}/><span className="sr-only">Bet {index+1}: {currency(trade.net)}</span></div>)}
    </div><div className="chart-legend"><span><i/> Profit</span><span><i/> Loss</span><span>$ · settlement order</span></div></>:<div className="returns-empty"><Activity size={26}/><strong>Your first result starts the chart</strong><span>Settled predictions appear here.</span><Link href="/dashboard">Find a correction <ArrowUpRight size={14}/></Link></div>}
    <div className="portfolio-outcomes"><span><i className="gain-dot"/>{wallet.won} won</span><span><i className="loss-dot"/>{wallet.lost} lost</span><span><i className="pending-dot"/>{wallet.pending} pending</span><span>{settled} settled</span></div>
   </section>
  </div>
  <div className="portfolio-metrics">{[
   {label:'Win rate',value:settled?(wallet.won/settled*100).toFixed(1)+'%':'—',detail:wallet.won+' of '+settled+' settled',icon:Percent},
   {label:'Return on stake',value:stats.roi===null?'—':(stats.roi>=0?'+':'')+stats.roi.toFixed(1)+'%',detail:'Settled profit ÷ settled stakes',icon:TrendingUp},
   {label:'Total staked',value:currency(stats.volume),detail:wallet.count+' predictions',icon:Layers},
   {label:'Average stake',value:stats.average===null?'—':currency(stats.average),detail:'Across all predictions',icon:Coins},
   {label:'Total payouts',value:currency(wallet.payouts),detail:'Includes returned stakes',icon:ArrowDownLeft}
  ].map(({label,value,detail,icon:Icon})=><section className="portfolio-metric" key={label}><div><span>{label}</span><Icon size={15}/></div><strong>{value}</strong><small>{detail}</small></section>)}</div>
 </div>;
}
