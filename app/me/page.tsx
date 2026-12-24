import {redirect} from 'next/navigation';
import {session} from '@/lib/intra';
import Board from '../dashboard/board';

export const metadata = {title:'Your dashboard — Think'};

export default async function UserDashboard(){
 const user=await session();
 if(!user?.campusId)redirect('/');
 return <Board campus={user.campus} campusId={user.campusId} promo={user.promo} personal name={user.name||user.login} login={user.login}/>;
}
