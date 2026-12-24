import {createHmac,timingSafeEqual} from 'node:crypto';
export function smallPath(value:unknown){
 if(typeof value!=='string')return '';
 try{const u=new URL(value);return u.origin==='https://cdn.intra.42.fr'&&!u.username&&!u.password&&/^\/[a-zA-Z0-9_./-]+$/.test(u.pathname)?u.pathname:''}catch{return ''}
}
function signature(id:number,path:string){return createHmac('sha256',process.env.AUTH_SECRET!).update(id+'|'+path).digest('hex')}
export function photoUrl(id:number,path:string){return path?'/api/photos/'+id+'?'+new URLSearchParams({path,s:signature(id,path)}):''}
export function validPhoto(id:number,path:string,s:string){return path.startsWith('/')&&smallPath('https://cdn.intra.42.fr'+path)===path&&/^[0-9a-f]{64}$/.test(s)&&timingSafeEqual(Buffer.from(signature(id,path)),Buffer.from(s))}
