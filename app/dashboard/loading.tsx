export default function Loading() {
  return <main className="dashboard" role="status" aria-label="Loading Think">
   <header><div className="brand">Think<span>.</span></div><div className="main-nav"><div className="h-9 w-28 animate-pulse rounded-xl skeleton-block"/><div className="h-9 w-28 animate-pulse rounded-xl skeleton-block"/></div><div className="h-9 w-20 animate-pulse rounded-xl skeleton-block"/></header>
   <div className="heading"><div><div className="h-3 w-36 animate-pulse rounded skeleton-block"/><div className="mt-3 h-9 w-48 animate-pulse rounded skeleton-block"/></div><div className="h-16 w-48 animate-pulse rounded-2xl skeleton-block"/></div>
   <div className="toolbar"><div className="h-10 w-64 animate-pulse rounded-full skeleton-block"/><div className="h-10 w-24 animate-pulse rounded-xl skeleton-block"/></div>
   <div className="grid corrections-grid">{Array.from({length:6},(_,index)=><article key={index} className="market-card animate-pulse">
    <div className="flex items-center gap-3"><div className="size-10 rounded-full skeleton-block"/><div className="h-4 w-32 rounded skeleton-block"/></div>
    <div className="mt-6 h-5 w-44 rounded skeleton-block"/>
    <div className="mt-6 h-10 rounded-xl skeleton-block"/>
   </article>)}</div>
  </main>;
}
