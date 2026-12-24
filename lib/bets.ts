export const MIN_STAKE = 10;
export const MAX_STAKE = 30;
export const currency = (value:number) => (value<0?'-':'')+'$'+Math.abs(value).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
export function validStake(value:number){
 return Number.isSafeInteger(value)&&value>=MIN_STAKE&&value<=MAX_STAKE;
}
