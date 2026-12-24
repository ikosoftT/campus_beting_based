'use client';
import Link from 'next/link';
import {NavigationLink,LogoutButton} from './navigation';
import ThemeToggle from '../theme-toggle';
import CorrectionIdentity from './correction-identity';
import BetActivity from '../me/bet-activity';
import Overview from '../me/overview';
import Statistics from './statistics';
import {MIN_STAKE,MAX_STAKE,currency,validStake} from '@/lib/bets';
import {useRouter} from 'next/navigation';
import {UserRound,LayoutGrid,CheckCircle2,XCircle,Layers as LayersIcon} from 'lucide-react';
import {CAMPUSES} from '@/lib/campuses';
import {Search,MapPin,GraduationCap,SlidersHorizontal,ArrowUpRight,ArrowDownRight,Wallet,RefreshCw,LoaderCircle,Clock,Check,X} from 'lucide-react';
import {useRef,useState,useEffect,useCallback} from 'react';
type Card={mine:boolean;id:number;team:number|null;student:number;promo:string;at:string;projectSlug:string;steps:string[];name:string;login:string;project:string;photo:string;wallet:number|null;closes:number;result:string;open:boolean};
type Bet={team:number;student:string;project:string;pick:string;stake:number;created_at:number|null;settled_at:number|null;result:string|null;multiplier:number};
type Data={needsSignIn:boolean;walletError:string;profile:{name:string;login:string;photo:string}|null;wallet:{base:number;available:number;total:number;reserved:number;profit:number;payouts:number;count:number;won:number;lost:number;pending:number;syncedAt:number|null};promos:string[];settlementError:string;feedError:string;fetchedAt:string|null;promo:string;base:number;total:number;cards:Card[];bets:Bet[]};
export default function Board({campus,campusId,promo,personal=false,name,login}:{campus:string;campusId:number;promo:string;personal?:boolean;name?:string;login?:string}){
 const [selectedCampus,setSelectedCampus]=useState(CAMPUSES.some(c=>c.id===campusId)?campusId:16);
 const router=useRouter();
 const days=3;
 const campusName=CAMPUSES.find(c=>c.id===selectedCampus)?.name||campus;
 const request=useRef(0);
 const views=useRef(new Map<string,Data>());
 const [cohort,setCohort]=useState(''),[project,setProject]=useState(''),[search,setSearch]=useState('');
 const [data,setData]=useState<Data>(),[filter,setFilter]=useState(personal?'Dashboard':'Waiting'),[error,setError]=useState(''),[loading,setLoading]=useState(false),[saving,setSaving]=useState(false),[stake,setStake]=useState(String(MIN_STAKE)),[choice,setChoice]=useState<{card:Card;pick:string}|null>(null);
 const refresh=useCallback(async()=>{const sequence=++request.current;setLoading(true);setData(views.current.get(selectedCampus+':'+(personal?'Dashboard':filter)));try{const r=await fetch('/api/board?'+new URLSearchParams({view:personal?'Dashboard':filter,campus:String(selectedCampus),days:String(days)}));const d=await r.json();if(!r.ok)throw Error(d.error);if(sequence!==request.current)return;views.current.set(selectedCampus+':'+(personal?'Dashboard':filter),d);setData(d);setError('')}catch(e){if(sequence===request.current)setError((e as Error).message)}finally{if(sequence===request.current)setLoading(false)}},[filter,days,selectedCampus,personal]);
 useEffect(()=>{void refresh();const timer=setInterval(()=>void refresh(),60000);return()=>{clearInterval(timer);request.current++}},[refresh]);
 async function submit(){if(!choice||saving)return;setSaving(true);try{const r=await fetch('/api/board',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({campus:selectedCampus,project:choice.card.id,team:choice.card.team,pick:choice.pick,stake:Number(stake)})});if(!r.ok)throw Error((await r.json()).error);setChoice(null);views.current.clear();setData(undefined);router.push('/me')}catch(e){setError((e as Error).message)}finally{setSaving(false)}}
 function betLimit(c:Card){
  if(c.mine)return 'Your submission';
  if(!c.team||!c.open||c.closes<=Date.now())return 'Betting closed';
  if(data?.bets.some(b=>b.team===c.team))return 'Bet placed';
  if(c.wallet===null)return 'Peer wallet unavailable';
  if((data?.total??0)<Math.max(MIN_STAKE,c.wallet))return 'Requires '+currency(Math.max(MIN_STAKE,c.wallet))+' in your wallet';
  return '';
 }
 const rows=data?.cards.filter(c=>filter==='Waiting'?!c.result:!!c.result)||[];
 const groups=new Map<string,Card[]>();
 for(const row of rows){
  const key=row.team?row.team+':'+row.projectSlug:'row:'+row.id;
  const group=groups.get(key);
  if(group)group.push(row);else groups.set(key,[row]);
 }
 const teams=[...groups.values()].filter(team=>(!cohort||team.some(c=>c.promo===cohort))&&(!project||team[0].projectSlug===project)&&(!search||team.some(c=>(c.name+' '+c.login+' '+c.project+' '+c.steps.join(' ')).toLowerCase().includes(search.toLowerCase()))));
 const cards=teams.map(team=>team[0]);
 const promos=data?.promos??[];
 const projects=[...new Map(rows.map(c=>[c.projectSlug,c.project])).entries()];
 return <main className={personal?'dashboard wallet-dashboard':'dashboard market-dashboard'}><header><Link className="brand" href="/dashboard">Think<span>.</span></Link><nav className="main-nav" aria-label="Main navigation"><NavigationLink href="/dashboard" current={!personal}><LayoutGrid size={16}/> Corrections</NavigationLink><NavigationLink href="/me" current={personal}><UserRound size={16}/> My dashboard</NavigationLink></nav><ThemeToggle/><LogoutButton/></header>{personal?<div className="portfolio-header"><div className="portfolio-person"><div className="portfolio-avatar">{(name||login||'42').slice(0,2)}{data?.profile?.photo&&<img src={data.profile.photo} alt="" onError={e=>e.currentTarget.hidden=true}/>}</div><div><h1>{data?.profile?.name||name}</h1><span>@{login} <i/> {campus}</span></div></div><NavigationLink className="new-position-button" href="/dashboard"><ArrowUpRight size={16}/> New prediction</NavigationLink></div>:<div className="heading"><div><small>{campusName} · Last 72 hours</small><h1>Corrections</h1></div><div className="wallet"><small><Wallet size={14}/> Virtual wallet</small><strong>{data?currency(data.total):'—'}</strong></div></div>}
 {data&&personal&&<><Overview wallet={data.wallet} bets={data.bets}/><Statistics bets={data.bets} cards={data.cards} personal/></>}
 <div className="toolbar"><nav>{(personal?['Dashboard','Pending','Won','Lost']:['Waiting','Latest results']).map(f=><button aria-pressed={f===filter} key={f} onClick={()=>{setFilter(f);setProject('')}}>{personal&&(f==='Dashboard'?<LayersIcon/>:f==='Pending'?<Clock size={14}/>:f==='Won'?<CheckCircle2 size={14}/>:<XCircle size={14}/>)}{f==='Dashboard'?'All positions':f}{personal&&data&&<span className="position-count">{f==='Dashboard'?data.wallet.count:f==='Pending'?data.wallet.pending:f==='Won'?data.wallet.won:data.wallet.lost}</span>}</button>)}</nav><button disabled={loading||saving} aria-busy={loading} onClick={refresh}>{loading?<LoaderCircle size={15} className="processing-spinner" aria-hidden="true"/>:<RefreshCw size={15} aria-hidden="true"/>}<span>{loading?'Syncing…':'Refresh'}</span></button></div>{!personal&&<div className="toolbar correction-filters">
 <label className="filter-field search-field"><Search size={17}/><input aria-label="Search corrections" placeholder="Search a student or project" value={search} onChange={e=>setSearch(e.target.value)}/></label>
 <label className="filter-field"><MapPin size={16}/><span className="sr-only">Campus</span><select aria-label="Campus" value={selectedCampus} onChange={e=>{setSelectedCampus(Number(e.target.value));setCohort('');setProject('');setChoice(null)}}>{CAMPUSES.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
 <label className="filter-field"><GraduationCap size={17}/><select aria-label="Promo" value={cohort} onChange={e=>{setCohort(e.target.value);setProject('')}}><option value="">All promos</option>{promos.map(p=><option key={p}>{p}</option>)}</select></label>
 <label className="filter-field"><SlidersHorizontal size={16}/><select aria-label="Project" value={project} onChange={e=>setProject(e.target.value)}><option value="">All projects</option>{projects.map(([slug,name])=><option key={slug} value={slug}>{name}</option>)}</select></label>
 {(cohort||project||search)&&<button className="reset-filters" onClick={()=>{setCohort('');setProject('');setSearch('')}}><X size={15}/> Clear</button>}

 </div>}{data?.fetchedAt&&<small>Updated {new Date(data.fetchedAt).toLocaleString()}</small>}{(error||data?.feedError)&&<p role="alert">{error||data?.feedError}</p>}{(data?.walletError||data?.settlementError)&&<div className="sync-notice" role="status"><Clock size={13}/><span>{data.walletError||data.settlementError}</span>{data.needsSignIn&&<a href="/api/auth/login">Reconnect <ArrowUpRight size={12}/></a>}</div>}{loading&&!data&&<div className="grid skeletons" role="status" aria-label="Loading corrections">{[1,2,3,4,5,6].map(i=><article key={i} className="animate-pulse"><div className="flex items-center gap-3"><div className="size-11 rounded-full skeleton-block"/><div className="h-4 w-32 rounded skeleton-block"/></div><div className="mt-7 h-7 w-40 rounded skeleton-block"/><div className="mt-5 h-3 w-24 rounded skeleton-block"/><div className="mt-5 h-11 rounded-full skeleton-block"/></article>)}</div>}
 {data&&personal?<BetActivity bets={data.bets} filter={filter}/>:data&&<div className="grid corrections-grid">{cards.map(c=><article className="market-card" key={c.id}><CorrectionIdentity members={teams.find(team=>team[0].id===c.id)||[c]} project={c.project} at={c.at}/>{c.steps.length>0&&<small>{c.steps.join(' · ')}</small>}{c.wallet!==null&&<p>{currency(c.wallet)} Intra balance</p>}{c.result?<b className={c.result==='Pass'?'correction-result pass-text':'correction-result fail-text'}>{c.result==='Pass'?<Check size={17}/>:<X size={17}/>} {c.result}</b>:<><small>{betLimit(c)||('Closes '+new Date(c.closes).toLocaleString())}</small><div className="actions">{['Pass','Fail'].map(p=><button className={p==='Pass'?'pass':'fail'} key={p} disabled={!!betLimit(c)} onClick={()=>{setChoice({card:c,pick:p});setStake(String(MIN_STAKE));setError('')}}>{p==='Pass'?<ArrowUpRight size={17}/>:<ArrowDownRight size={17}/>} {p} <span>{p==='Pass'?'1.50×':'2.39×'}</span></button>)}</div></>}</article>)}{data&&!data.feedError&&!error&&!cards.length&&<div className="empty-state"><Search size={26}/><h2>No matching corrections</h2><p>Try another promo, project, or campus.</p></div>}</div>}
  {data&&!personal&&<Statistics bets={data.bets} cards={data.cards}/>}
 {choice&&<div className="overlay"><form role="dialog" aria-modal="true" aria-label="Place a prediction" onSubmit={e=>{e.preventDefault();void submit()}}><small>@{choice.card.login}</small><h2>{choice.pick} · {choice.card.project}</h2><label>{`Stake · $${MIN_STAKE}–$${MAX_STAKE}`}<input autoFocus required type="number" disabled={saving} min={MIN_STAKE} max={Math.min(MAX_STAKE,data?.total??0)} step="1" value={stake} onChange={e=>setStake(e.target.value)}/></label><div className="stake-presets">{[10,15,20,25,30].map(amount=><button type="button" key={amount} aria-pressed={Number(stake)===amount} disabled={amount>(data?.total??0)||saving} onClick={()=>setStake(String(amount))}>${amount}</button>)}</div><p>Total return if correct: {currency((Number(stake)||0)*(choice.pick==='Pass'?1.5:2.39))}, including your stake. Cancellation counts as Fail.</p>{error&&<p role="alert">{error}</p>}<div className="actions"><button type="button" disabled={saving} onClick={()=>setChoice(null)}>Cancel</button><button className="button" disabled={saving||!validStake(Number(stake))||Number(stake)>(data?.total??0)} aria-busy={saving}>{saving?<LoaderCircle size={15} className="processing-spinner" aria-hidden="true"/>:<Check size={15} aria-hidden="true"/>}<span>{saving?'Placing…':'Place bet'}</span></button></div></form></div>}</main>
}
