import { NextResponse } from 'next/server';
import { origin } from '@/lib/auth';
export async function GET(){const res=NextResponse.redirect(new URL('/',origin()));res.cookies.delete('session');return res;}
