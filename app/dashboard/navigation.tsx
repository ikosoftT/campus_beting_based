'use client';

import Link,{useLinkStatus} from 'next/link';
import {useEffect,useState,type ReactNode} from 'react';
import {LoaderCircle,LogOut} from 'lucide-react';

function LinkContent({children}:{children:ReactNode}){
 const {pending}=useLinkStatus();
 return <span className="navigation-content" aria-busy={pending}>{pending&&<LoaderCircle size={14} className="processing-spinner" aria-hidden="true"/>}{children}</span>;
}
export function NavigationLink({href,children,className,current}:{href:string;children:ReactNode;className?:string;current?:boolean}){
 return <Link href={href} className={className} aria-current={current?'page':undefined}><LinkContent>{children}</LinkContent></Link>;
}
export function LogoutButton(){
 const [pending,setPending]=useState(false);
 useEffect(()=>{
  const reset=()=>setPending(false);
  window.addEventListener('pageshow',reset);
  return()=>window.removeEventListener('pageshow',reset);
 },[]);
 return <button className="logout-button" disabled={pending} aria-busy={pending} onClick={()=>{if(pending)return;setPending(true);window.location.assign('/api/auth/logout')}}>{pending?<LoaderCircle size={15} className="processing-spinner" aria-hidden="true"/>:<LogOut size={15} aria-hidden="true"/>}<span>{pending?'Signing out…':'Sign out'}</span></button>;
}
