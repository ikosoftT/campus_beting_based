export default function Loading() {
  return <main className="dashboard wallet-dashboard" role="status" aria-label="Loading your wallet">
   <header><div className="brand">Think<span>.</span></div><div className="main-nav"><div className="h-9 w-28 animate-pulse rounded-xl skeleton-block"/><div className="h-9 w-28 animate-pulse rounded-xl skeleton-block"/></div><div className="h-9 w-20 animate-pulse rounded-xl skeleton-block"/></header>
   <div className="portfolio-header"><div className="flex items-center gap-4"><div className="size-14 animate-pulse rounded-2xl skeleton-block"/><div><div className="h-6 w-40 animate-pulse rounded skeleton-block"/><div className="mt-2 h-3 w-28 animate-pulse rounded skeleton-block"/></div></div><div className="h-10 w-36 animate-pulse rounded-xl skeleton-block"/></div>
   <div className="portfolio-top"><div className="h-64 animate-pulse rounded-2xl skeleton-block"/><div className="h-64 animate-pulse rounded-2xl skeleton-block"/></div>
   <div className="mt-4 grid grid-cols-5 gap-3">{Array.from({length:5},(_,index)=><div key={index} className="h-24 animate-pulse rounded-2xl skeleton-block"/>)}</div>
   <div className="mt-8 h-72 animate-pulse rounded-2xl skeleton-block"/>
  </main>;
}
