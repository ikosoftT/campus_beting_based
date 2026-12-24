export default function Loading() {
 return <main className="dashboard" role="status" aria-label="Loading Think">
  <div className="brand">Think</div>
  <div className="my-12 h-12 w-64 animate-pulse rounded-xl bg-white/10"/>
  <div className="grid">{Array.from({length:6},(_,index)=><article key={index} className="animate-pulse">
   <div className="size-11 rounded-full bg-white/10"/>
   <div className="mt-6 h-6 w-40 rounded bg-white/10"/>
   <div className="mt-6 h-11 rounded-full bg-white/10"/>
  </article>)}</div>
 </main>;
}
