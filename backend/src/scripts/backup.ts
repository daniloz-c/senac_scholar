import fs from 'node:fs/promises';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {createWriteStream} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import {databaseConfig,pool} from '../config/database';
async function main(){
 const destination=path.resolve(__dirname,'../../backups',new Date().toISOString().replace(/[:.]/g,'-'));await fs.mkdir(destination,{recursive:true});
 const child=spawn(process.env.MYSQLDUMP_BIN||'mysqldump',['--host',databaseConfig.host,'--port',String(databaseConfig.port),'--user',databaseConfig.user,'--single-transaction','--quick','--no-tablespaces','--default-character-set=utf8mb4',databaseConfig.database],{env:{...process.env,MYSQL_PWD:databaseConfig.password},windowsHide:true});
 const completed=new Promise<void>((resolve,reject)=>{child.on('error',reject);child.on('exit',code=>code===0?resolve():reject(new Error('Falha no mysqldump.')));});
 child.stderr.resume();await Promise.all([pipeline(child.stdout,createWriteStream(path.join(destination,'database.sql'))),completed]);
 await fs.cp(path.resolve(__dirname,'../../uploads'),path.join(destination,'uploads'),{recursive:true});
 await fs.writeFile(path.join(destination,'COMPLETE'),'SQL e arquivos copiados. Consulte README para restaurar.\n');console.log('Backup: '+destination);
}
main().catch(()=>{console.error('Backup incompleto. Confira MYSQLDUMP_BIN, permissões e MySQL.');process.exitCode=1;}).finally(()=>pool.end());
