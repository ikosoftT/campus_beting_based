import {cohort} from '@/lib/campus';
import {api} from '@/lib/intra';
import { db, syncWallet } from '@/lib/store';
import { NextRequest, NextResponse } from 'next/server';
import { clientId, clientSecret, origin, sign } from '@/lib/auth';
export async function GET(req:NextRequest){
 let stage='state';
 const state=req.nextUrl.searchParams.get('state');
 const code=req.nextUrl.searchParams.get('code');
 if(!state||state!==req.cookies.get('oauth_state')?.value||!code)return NextResponse.redirect(new URL('/?error=auth',origin()));
 try{
  stage='token';
  const tokenRes=await fetch('https://api.intra.42.fr/oauth/token',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({grant_type:'authorization_code',client_id:clientId(),client_secret:clientSecret(),code,redirect_uri:origin()+'/api/auth/callback'}),signal:AbortSignal.timeout(15000)});
  if(!tokenRes.ok)throw Error('token exchange failed ('+tokenRes.status+')');
  const token=await tokenRes.json();
  stage='me';
  const me=await api('me',token.access_token);
  const campus=me.campus?.find((c:{id:number})=>me.campus_users?.some((u:{campus_id:number;is_primary:boolean})=>u.campus_id===c.id&&u.is_primary))||me.campus?.[0];
  stage='account';
  db().prepare('INSERT INTO accounts(id,token,base) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET token=excluded.token').run(me.id,token.access_token,me.wallet);
  syncWallet(me.id,me.wallet);
  stage='session';
  const user={campusId:campus?.id,id:me.id,login:me.login,name:me.usual_full_name||me.displayname,campus:campus?.name||'Your campus',promo:cohort(me.cursus_users?.find((c:{cursus_id:number;end_at:string|null})=>c.cursus_id===21&&(!c.end_at||Date.parse(c.end_at)>Date.now()))?.begin_at),expires:Date.now()+86400000};
  const res=NextResponse.redirect(new URL('/dashboard',origin()));
  res.cookies.set('session',sign(user),{httpOnly:true,secure:origin().startsWith('https'),sameSite:'lax',maxAge:86400,path:'/'});
  res.cookies.delete('oauth_state');
  return res;
 }catch(error){console.error('[auth/callback] failed at '+stage,error);return NextResponse.redirect(new URL('/?error=auth',origin()));}
}
