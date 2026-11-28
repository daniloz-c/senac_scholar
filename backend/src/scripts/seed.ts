import bcrypt from 'bcryptjs';
import {pool} from '../config/database';
async function main(){
 const name=process.env.ADMIN_NAME||'Administrador';const email=(process.env.ADMIN_EMAIL||'admin@senac.local').toLowerCase();const password=process.env.ADMIN_PASSWORD||'';
 if(password.length<12||Buffer.byteLength(password)>72||password==='troque-esta-senha')throw new Error('Defina ADMIN_PASSWORD com 12 caracteres a 72 bytes UTF-8.');
 await pool.execute('INSERT INTO users(name,email,password_hash,role) VALUES (?,?,?,"admin") ON DUPLICATE KEY UPDATE id=id',[name,email,await bcrypt.hash(password,12)]);
 for(const [area,icon]of [['Tecnologia','⌘'],['Gestão','▥'],['Design','✳'],['Saúde','♡'],['Comunicação','◉'],['Sustentabilidade','♧']])await pool.execute('INSERT IGNORE INTO areas(name,icon) VALUES (?,?)',[area,icon]);
 await pool.execute('INSERT IGNORE INTO institutions(name,location) VALUES (?,?)',['Faculdade Senac Joinville','Joinville, SC']);
 await pool.execute('INSERT IGNORE INTO editions(name,year,description,active) VALUES (?,?,?,TRUE)',['Mostra Senac Scholar 2026',2026,'Conhecimento que conecta ideias e comunidade.']);
 console.log('Conta inicial e cadastros preparados. Senhas existentes não foram alteradas.');
}
main().catch(error=>{console.error(error.code||error.message);process.exitCode=1;}).finally(()=>pool.end());
