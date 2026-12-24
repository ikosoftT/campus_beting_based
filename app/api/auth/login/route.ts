import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { clientId, origin } from '@/lib/auth';
export async function GET(){if(!clientId())return NextResponse.redirect(new URL('/?error=configuration',origin()));const state=randomBytes(32).toString('hex');const url=new URL('https://api.intra.42.fr/oauth/authorize');url.search=new URLSearchParams({client_id:clientId()!,redirect_uri:origin()+'/api/auth/callback',response_type:'code',scope:'public',state}).toString();const res=NextResponse.redirect(url);res.cookies.set('oauth_state',state,{httpOnly:true,sameSite:'lax',secure:origin().startsWith('https'),maxAge:600,path:'/'});return res;}
