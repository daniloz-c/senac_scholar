import fs from 'node:fs/promises';
import path from 'node:path';
import {pool} from '../config/database';
import type {RowDataPacket} from 'mysql2';
async function main(){
  const file=await fs.readFile(path.resolve(__dirname,'../../database/schema.sql'),'utf8');
  const ddl=file.replace(/CREATE DATABASE[^;]+;/i,'').replace(/USE\s+senac_scholar\s*;/i,'');
  for(const statement of ddl.split(';').map(value=>value.trim()).filter(Boolean))await pool.query(statement);
  const [columns]=await pool.query<RowDataPacket[]>('SHOW COLUMNS FROM projects');
  if(!columns.some(column=>column.Field==='kind'))await pool.query("ALTER TABLE projects ADD COLUMN kind ENUM('project','article') NOT NULL DEFAULT 'project'");
  if(!columns.some(column=>column.Field==='content'))await pool.query('ALTER TABLE projects ADD COLUMN content TEXT NULL');
  console.log('Estrutura MySQL preparada, sem apagar registros existentes.');
}
main().catch(error=>{console.error('Falha na migração:',error.code||error.message);process.exitCode=1;}).finally(()=>pool.end());
