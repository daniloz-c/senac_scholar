import {Request,Response,NextFunction} from 'express';
import {pool} from '../config/database';
import {RowDataPacket} from 'mysql2';
export async function requireAuth(req:Request,res:Response,next:NextFunction){
  if(!req.session.user)return res.redirect('/admin/login');
  const [[user]]=await pool.query<RowDataPacket[]>('SELECT id,name,role FROM users WHERE id=?',[req.session.user.id]);
  if(!user){req.session.destroy(()=>{});return res.redirect('/admin/login');}
  req.session.user={id:user.id,name:user.name,role:user.role};res.locals.user=req.session.user;next();
}
export function requireAdmin(req:Request,res:Response,next:NextFunction){if(req.session.user?.role!=='admin')return res.status(403).render('error',{message:'Você não tem acesso a esta área.'});next();}
