import {redirect} from 'next/navigation';
import {session} from '@/lib/intra';
import Hero from './hero';

export default async function Home({searchParams}:{searchParams:Promise<{error?:string}>}){
 if((await session())?.campusId)redirect('/dashboard');
 return <main className="minimal-landing"><header className="minimal-header"><a className="brand" href="/" aria-label="Think home">Think<span>.</span></a></header><Hero/>{(await searchParams).error&&<p className="hero-error" role="alert">Intra sign-in failed. Please try again.</p>}</main>;
}
