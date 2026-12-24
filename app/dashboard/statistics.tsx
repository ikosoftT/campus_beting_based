'use client';
import Link from 'next/link';
import {ArrowUpRight,BarChart3,Percent,TrendingUp,Flame,Layers,Clock,Wallet} from 'lucide-react';
import {currency} from '@/lib/bets';
import {personalStats,marketStats,type StatBet,type StatCard} from '@/lib/statistics';

type Props={bets:StatBet[];cards?:StatCard[];personal?:boolean};

export default function Statistics({bets,cards=[],personal=false}:Props){
 if(personal){
  const s=personalStats(bets);
  const maxBucket=Math.max(1,...s.stakeBuckets.map(b=>b.count));
  const maxProject=Math.max(1,...s.byProject.map(p=>p.count));
  const cumulativeMax=Math.max(1,...s.timeline.map(t=>Math.abs(t.cumulative)));
  return <section className="stats-section" aria-label="Betting statistics">
   <div className="stats-heading"><div><small>Analysis · {s.total} predictions</small><h2>Statistics</h2></div><span>Win rate, returns, stake habits</span></div>
   {!s.total?<div className="stats-empty"><BarChart3 size={26}/><strong>No data to analyze yet</strong><p>Place your first prediction to unlock win rate, returns, and stake breakdowns.</p><Link href="/dashboard">Browse corrections <ArrowUpRight size={14}/></Link></div>:<>
    <div className="stats-metrics">{[
     {label:'Win rate',value:s.winRate===null?'—':s.winRate.toFixed(1)+'%',detail:s.won+' of '+s.settled+' settled',icon:Percent},
     {label:'Net P / L',value:(s.net>=0?'+':'')+currency(s.net),detail:'Across settled bets',icon:TrendingUp,positive:s.net>=0},
     {label:'Return on stake',value:s.roi===null?'—':(s.roi>=0?'+':'')+s.roi.toFixed(1)+'%',detail:'Net ÷ settled stakes',icon:BarChart3,positive:s.roi===null?undefined:s.roi>=0},
     {label:'Current streak',value:s.streak?(s.streak+(s.streakSide==='W'?'W':'L')):'—',detail:s.streak?'Consecutive '+(s.streakSide==='W'?'wins':'losses'):'No settled bets',icon:Flame},
     {label:'Total staked',value:currency(s.staked),detail:'Average '+currency(s.avgStake??0),icon:Layers},
     {label:'Best result',value:s.bestGain===null?'—':(s.bestGain>=0?'+':'')+currency(s.bestGain),detail:s.worstLoss===null?'No settled bets':'Worst '+currency(s.worstLoss),icon:ArrowUpRight,positive:s.bestGain===null?undefined:s.bestGain>=0}
    ].map(({label,value,detail,icon:Icon,positive})=>{
     const tone=positive===undefined?'':positive?' positive':' negative';
     return <article className="stats-metric" key={label}><div><span>{label}</span><Icon size={15}/></div><strong className={tone}>{value}</strong><small>{detail}</small></article>
    })}</div>
    <div className="stats-panels">
     <article className="stats-panel"><div className="stats-panel-heading"><h3>Performance by pick</h3><span>Settled bets</span></div>
      {s.settled?<> {s.pickStats.map(p=><div className="stats-bar-row" key={p.pick}><div className="stats-bar-label"><strong>{p.pick}</strong><span>{p.won}/{p.count} · {p.rate===null?'—':p.rate.toFixed(0)+'%'} · <em className={p.net>=0?'positive':'negative'}>{(p.net>=0?'+':'')+currency(p.net)}</em></span></div><div className="stats-bar"><span style={{width:(p.rate??0)+'%'}} className={p.pick==='Pass'?'pass-bar':'fail-bar'}/></div></div>)}</>:<p className="stats-note">Settled predictions appear here.</p>}
     </article>
     <article className="stats-panel"><div className="stats-panel-heading"><h3>Stake distribution</h3><span>$10–$30</span></div>
      <div className="stats-columns">{s.stakeBuckets.map(b=><div className="stats-column" key={b.stake} title={'$'+b.stake+': '+b.count+' bet'+(b.count===1?'':'s')}><span className="stats-column-count">{b.count||''}</span><span className={'stats-column-bar '+(b.count?'filled':'')} style={{height:Math.max(b.count?6:0,b.count/maxBucket*100)+'%'}}/><small>${b.stake}</small></div>)}</div>
     </article>
     {s.timeline.length>0&&<article className="stats-panel"><div className="stats-panel-heading"><h3>Cumulative profit</h3><span>Last {s.timeline.length} results</span></div>
      <div className="stats-timeline" role="img" aria-label="Cumulative net profit over settled bets">{s.timeline.map(t=><div className="stats-timeline-point" key={t.index} title={t.project+': '+(t.net>=0?'+':'')+currency(t.net)+' → '+currency(t.cumulative)}><span className={'stats-timeline-bar '+(t.cumulative>=0?'gain':'loss')} style={{height:Math.max(3,Math.abs(t.cumulative)/cumulativeMax*100)+'%'}}/></div>)}</div>
      <div className="stats-note">Ending balance change: <strong className={s.net>=0?'positive':'negative'}>{(s.net>=0?'+':'')+currency(s.net)}</strong></div>
     </article>}
     {s.byProject.length>0&&<article className="stats-panel"><div className="stats-panel-heading"><h3>Projects analyzed</h3><span>Top {s.byProject.length}</span></div>
      {s.byProject.map(p=><div className="stats-rank" key={p.project}><div className="stats-bar-label"><strong>{p.project}</strong><span>{p.won}/{p.count} · <em className={p.net>=0?'positive':'negative'}>{(p.net>=0?'+':'')+currency(p.net)}</em></span></div><div className="stats-bar"><span className="pass-bar" style={{width:p.count/maxProject*100+'%'}}/></div></div>)}
     </article>}
    </div>
   </>}
  </section>;
 }
 const m=marketStats(cards,bets);
 const totalOutcome=Math.max(1,m.total);
 const maxRank=Math.max(1,...m.byProject.map(p=>p.count),...m.byPromo.map(p=>p.count));
 return <section className="stats-section" aria-label="Market statistics">
  <div className="stats-heading"><div><small>Analysis · {m.total} corrections</small><h2>Statistics</h2></div><span>Market snapshot</span></div>
  {!m.total?<div className="stats-empty"><BarChart3 size={26}/><strong>No corrections in this window</strong><p>Statistics update as corrections appear.</p></div>:<>
   <div className="stats-metrics">{[
    {label:'Corrections',value:String(m.total),detail:'In the current view',icon:Layers},
    {label:'Open now',value:String(m.open),detail:'Awaiting evaluation',icon:Clock},
    {label:'Average wallet',value:m.avgWallet===null?'—':currency(m.avgWallet),detail:'Median '+(m.medianWallet===null?'—':currency(m.medianWallet)),icon:Wallet},
    {label:'My predictions',value:String(m.myBets),detail:m.myPending+' pending · '+(m.myNet>=0?'+':'')+currency(m.myNet)+' net',icon:TrendingUp}
   ].map(({label,value,detail,icon:Icon})=> <article className="stats-metric" key={label}><div><span>{label}</span><Icon size={15}/></div><strong>{value}</strong><small>{detail}</small></article>)}</div>
   <div className="stats-panels">
    <article className="stats-panel"><div className="stats-panel-heading"><h3>Outcome mix</h3><span>{m.resulted} settled</span></div>
     <div className="stats-bar-row"><div className="stats-bar-label"><strong>Pass</strong><span>{m.pass} · {(m.pass/totalOutcome*100).toFixed(0)}%</span></div><div className="stats-bar"><span className="pass-bar" style={{width:m.pass/totalOutcome*100+'%'}}/></div></div>
     <div className="stats-bar-row"><div className="stats-bar-label"><strong>Fail</strong><span>{m.fail} · {(m.fail/totalOutcome*100).toFixed(0)}%</span></div><div className="stats-bar"><span className="fail-bar" style={{width:m.fail/totalOutcome*100+'%'}}/></div></div>
     <div className="stats-bar-row"><div className="stats-bar-label"><strong>Waiting</strong><span>{m.open}</span></div><div className="stats-bar"><span style={{width:m.open/totalOutcome*100+'%'}}/></div></div>
    </article>
    <article className="stats-panel"><div className="stats-panel-heading"><h3>Top projects</h3><span>By corrections</span></div>
     {m.byProject.map(p=><div className="stats-rank" key={p.name}><div className="stats-bar-label"><strong>{p.name}</strong><span>{p.count}</span></div><div className="stats-bar"><span style={{width:p.count/maxRank*100+'%'}}/></div></div>)}
    </article>
    {m.byPromo.length>1&&<article className="stats-panel"><div className="stats-panel-heading"><h3>Promos</h3><span>Cohort volume</span></div>
     {m.byPromo.map(p=><div className="stats-rank" key={p.name}><div className="stats-bar-label"><strong>{p.name}</strong><span>{p.count}</span></div><div className="stats-bar"><span className="pass-bar" style={{width:p.count/maxRank*100+'%'}}/></div></div>)}
    </article>}
   </div>
  </>}
 </section>;
}
