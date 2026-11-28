import path from 'node:path';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
dotenv.config({path:path.resolve(__dirname,'../../.env'),quiet:true});
export const databaseConfig = {
  host:process.env.DB_HOST||'127.0.0.1', port:Number(process.env.DB_PORT||3306),
  user:process.env.DB_USER||'senac_scholar', password:process.env.DB_PASSWORD||'',
  database:process.env.DB_NAME||'senac_scholar', waitForConnections:true,
  connectionLimit:10, namedPlaceholders:true, charset:'utf8mb4'
};
export const pool=mysql.createPool(databaseConfig);
