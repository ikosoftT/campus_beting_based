import {Clock3} from 'lucide-react';

type Member={student:number;name:string;login:string;photo:string;promo:string};
function age(timestamp:string){
 const elapsed=Math.max(0,Date.now()-Date.parse(timestamp));
 if(!Number.isFinite(elapsed))return '';
 const days=Math.floor(elapsed/86400000);
 if(days)return days+' day'+(days===1?'':'s')+' ago';
 const hours=Math.floor(elapsed/3600000);
 if(hours)return hours+' hour'+(hours===1?'':'s')+' ago';
 const minutes=Math.floor(elapsed/60000);
 return minutes?minutes+' min ago':'Just now';
}

export default function CorrectionIdentity({members,project,at}:{members:Member[];project:string;at:string}){
 const promos=[...new Set(members.map(m=>m.promo).filter(p=>p&&p!=='Unknown'))];
 return <div className="correction-identity">
  <div className="identity-team">
   <div className="identity-avatars">{members.map(member=><a key={member.student} href={'https://profile.intra.42.fr/users/'+encodeURIComponent(member.login)} target="_blank" rel="noreferrer" aria-label={'Open @'+member.login+' on Intra'}><span>{member.login.slice(0,2).toUpperCase()}</span>{member.photo&&<img src={member.photo} alt="" onError={event=>event.currentTarget.hidden=true}/>}</a>)}</div>
   <div className="identity-info"><div className="identity-logins">{members.map((member,index)=><span key={member.student}>{index>0&&<i>·</i>}<a href={'https://profile.intra.42.fr/users/'+encodeURIComponent(member.login)} target="_blank" rel="noreferrer">{member.login}</a></span>)}</div><div className="identity-meta"><strong>{members.length>1?'Team of '+members.length:'Solo'}</strong>{promos.length>0&&<><i>·</i><span>{promos.join(' / ')}</span></>}</div></div>
  </div>
  <div className="identity-project"><span className="identity-project-badge">{project}</span><time dateTime={at}><Clock3 size={10}/>{age(at)}</time></div>
 </div>;
}
