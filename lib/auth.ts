import { createHmac, timingSafeEqual } from 'node:crypto';
export const origin = () => process.env.AUTH_URL || 'http://localhost:3000';
export const clientId = () => process.env.FORTYTWO_CLIENT_ID || process.env.INTRA_UUID;
export const clientSecret = () => process.env.FORTYTWO_CLIENT_SECRET || process.env.INTRA_SEC;
export function sign(value: object) { const data=Buffer.from(JSON.stringify(value)).toString('base64url');return data+'.'+createHmac('sha256',secret()).update(data).digest('base64url'); }
function secret(){if(!process.env.AUTH_SECRET)throw new Error('AUTH_SECRET is required');return process.env.AUTH_SECRET;}
export function verify(value:string){try{const [data,sig]=value.split('.');const expected=createHmac('sha256',secret()).update(data).digest();const actual=Buffer.from(sig,'base64url');if(actual.length!==expected.length||!timingSafeEqual(actual,expected))return null;const user=JSON.parse(Buffer.from(data,'base64url').toString());return user.expires>Date.now()?user:null;}catch{return null;}}
