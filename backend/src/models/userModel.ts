import { RowDataPacket } from 'mysql2';
import { pool } from '../config/database';
export async function findByEmail(email:string){const [rows]=await pool.query<RowDataPacket[]>('SELECT id,name,email,password_hash,role FROM users WHERE email=?',[email]);return rows[0];}
