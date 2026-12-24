export const MIN_STAKE = 10;
export const MAX_STAKE = 30;
export function validStake(value:number){
 return Number.isSafeInteger(value)&&value>=MIN_STAKE&&value<=MAX_STAKE;
}
