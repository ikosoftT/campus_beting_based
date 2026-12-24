import { cookies } from 'next/headers';
import { verify } from '@/lib/auth';
export async function GET(){const user=verify((await cookies()).get('session')?.value||'');return Response.json({user},{headers:{'Cache-Control':'no-store'}});}
