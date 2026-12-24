import {session} from '@/lib/intra';
import {redirect} from 'next/navigation';
import Board from './board';
export default async function Dashboard(){const u=await session();if(!u?.campusId)redirect('/');return <Board campus={u.campus} campusId={u.campusId} promo={u.promo}/>}
