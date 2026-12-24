// Calendar boundaries follow the campus timezone, including Ramadan UTC changes.
const zone = 'Africa/Casablanca';
export function dayKey(date = new Date()) {
 return new Intl.DateTimeFormat('en-CA', {timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
}
export function todayRange() {
 const key=dayKey();
 const midnight=Date.parse(key+'T00:00:00Z');
 const offset=Number(new Intl.DateTimeFormat('en-US',{timeZone:zone,timeZoneName:'shortOffset'}).formatToParts(new Date(midnight)).find(p=>p.type==='timeZoneName')?.value.replace('GMT','')||0);
 return {key,from:new Date(midnight-offset*3600000),to:new Date()};
}
