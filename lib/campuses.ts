export const CAMPUSES = [
 {id:16,name:'Khouribga'},
 {id:21,name:'Benguerir'},
 {id:55,name:'Tétouan'},
 {id:75,name:'Rabat'},
];
export function allowedCampus(id:number){return CAMPUSES.some(c=>c.id===id)}
