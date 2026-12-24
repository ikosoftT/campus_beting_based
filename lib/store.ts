import {DatabaseSync} from 'node:sqlite';
import {accessSync, constants, mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
let connection:DatabaseSync;
function dataDir(){
 const configured=process.env.DATA_DIR;
 if(configured)return configured;
 try{
  mkdirSync('data',{recursive:true,mode:0o700});
  accessSync('data',constants.W_OK);
  return 'data';
 }catch{
  const fallback=join(tmpdir(),'student_bet_data');
  mkdirSync(fallback,{recursive:true,mode:0o700});
  return fallback;
 }
}
export function db(){
 if(connection)return connection;
 connection=new DatabaseSync(join(dataDir(),'eval.sqlite'));
 connection.exec(`PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS snapshots(key TEXT PRIMARY KEY, value TEXT NOT NULL, expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS accounts(id INTEGER PRIMARY KEY, token TEXT, base INTEGER);
 CREATE TABLE IF NOT EXISTS bets(owner INTEGER, team INTEGER, project TEXT, student TEXT, pick TEXT, stake INTEGER, result TEXT, project_id INTEGER, PRIMARY KEY(owner,team));`);
 if(!connection.prepare('PRAGMA table_info(bets)').all().some(c=>c.name==='multiplier')){
  connection.exec('ALTER TABLE bets ADD COLUMN multiplier REAL NOT NULL DEFAULT 2');
 }
 const accountColumns=connection.prepare('PRAGMA table_info(accounts)').all();
 if(!accountColumns.some(c=>c.name==='wallet_synced_at'))connection.exec('ALTER TABLE accounts ADD COLUMN wallet_synced_at INTEGER');
 const betColumns=connection.prepare('PRAGMA table_info(bets)').all();
 if(!betColumns.some(c=>c.name==='created_at'))connection.exec('ALTER TABLE bets ADD COLUMN created_at INTEGER');
 if(!betColumns.some(c=>c.name==='settled_at'))connection.exec('ALTER TABLE bets ADD COLUMN settled_at INTEGER');
 return connection;
}
export function balance(id:number){
 return Number(db().prepare(`SELECT ROUND(base + COALESCE((SELECT SUM(CASE WHEN result=pick THEN ROUND(stake * multiplier, 2) - stake ELSE -stake END) FROM bets WHERE owner=accounts.id),0)  , 2) AS total FROM accounts WHERE id=?`).get(id)?.total??0);
}


export function syncWallet(id:number,wallet:unknown){
 if(typeof wallet!=='number'||!Number.isSafeInteger(wallet)||wallet<0)throw Error('Intra wallet unavailable.');
 db().prepare('UPDATE accounts SET base=?,wallet_synced_at=? WHERE id=?').run(wallet,Date.now(),id);
}
export function walletSummary(id:number){
 const account=db().prepare('SELECT base,wallet_synced_at FROM accounts WHERE id=?').get(id);
 const summary=db().prepare(`SELECT
 COALESCE(SUM(CASE WHEN result IS NULL THEN stake ELSE 0 END),0) AS reserved,
 COALESCE(SUM(CASE WHEN result=pick THEN ROUND(stake*multiplier,2) ELSE 0 END),0) AS payouts,
 COALESCE(SUM(CASE WHEN result=pick THEN ROUND(stake*multiplier,2)-stake WHEN result IS NOT NULL THEN -stake ELSE 0 END),0) AS profit,
 COUNT(*) AS count,
 COALESCE(SUM(CASE WHEN result=pick THEN 1 ELSE 0 END),0) AS won,
 COALESCE(SUM(CASE WHEN result IS NOT NULL AND result!=pick THEN 1 ELSE 0 END),0) AS lost,
 COALESCE(SUM(CASE WHEN result IS NULL THEN 1 ELSE 0 END),0) AS pending
 FROM bets WHERE owner=?`).get(id)!;
 const available=balance(id);
 return {...summary,reserved:Math.round(Number(summary.reserved)*100)/100,profit:Math.round(Number(summary.profit)*100)/100,payouts:Math.round(Number(summary.payouts)*100)/100,base:Number(account?.base??0),syncedAt:account?.wallet_synced_at,available,total:Math.round((available+Number(summary.reserved))*100)/100};
}
