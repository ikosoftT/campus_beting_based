import {allowedCampus} from '@/lib/campuses';
import {session} from '@/lib/intra';
import {board,place} from '@/lib/board';
async function handle(req?:Request,query?:URLSearchParams){
 const u=await session();if(!u?.campusId)return Response.json({error:'Sign in with Intra.'},{status:401});
 try{
 const input=req?await req.json():null;
 const campus=Number(input?.campus??query?.get('campus')??u.campusId);
 if(!allowedCampus(campus))return Response.json({error:'Choose a supported campus.'},{status:400});
 if(req){await place(u.id,campus,input);return Response.json({ok:true})}
 return Response.json(await board(u.id,campus,query?.get('view')==='Dashboard'?'Dashboard':query?.get('view')==='My bets'?'My bets':query?.get('view')==='Latest results'?'Latest results':'Waiting',[14,30,60].includes(Number(query?.get('days')))?Number(query?.get('days')):14),{headers:{'Cache-Control':'no-store'}});
 }catch(e){return Response.json({error:e instanceof Error?e.message:'Unable to load corrections.'},{status:400})}
}
export const GET=(req:Request)=>handle(undefined,new URL(req.url).searchParams);
export const POST=(req:Request)=>handle(req);
