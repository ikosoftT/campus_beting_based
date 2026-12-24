import {session,applicationToken} from '@/lib/intra';
import {validPhoto} from '@/lib/photos';
export async function GET(req:Request,{params}:{params:Promise<{id:string}>}){
 if(!await session())return new Response(null,{status:401});
 const id=Number((await params).id), q=new URL(req.url).searchParams,path=q.get('path')||'';
 if(!validPhoto(id,path,q.get('s')||''))return new Response(null,{status:403});
 try{
 const r=await fetch('https://cdn.intra.42.fr'+path,{headers:{Authorization:'Bearer '+await applicationToken()},redirect:'error',signal:AbortSignal.timeout(8000),cache:'no-store'});
 if(!r.ok)throw Error();const b=Buffer.from(await r.arrayBuffer());
 const type=b.subarray(0,3).equals(Buffer.from([255,216,255]))?'jpeg':b.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'))?'png':b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP'?'webp':'';
 if(!type||b.length>2000000)throw Error();return new Response(b,{headers:{'Content-Type':'image/'+type,'Cache-Control':'private, max-age=86400, immutable','X-Content-Type-Options':'nosniff'}});
 }catch{return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}})}
}
