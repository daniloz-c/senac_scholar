import {Router} from 'express';
import bcrypt from 'bcryptjs';
import {pool} from '../config/database';
import {RowDataPacket} from 'mysql2';
import {requireAdmin} from '../middleware/auth';
const router=Router();
const definitions={authors:{title:'Autores',fields:['name','email']},mentors:{title:'Professores',fields:['name']},users:{title:'Usuários',fields:['name','email','role','password']}} as const;
type Registry=keyof typeof definitions;
function fail(message:string,status=422){const error=new Error(message) as Error&{status:number};error.status=status;throw error;}
for(const registry of Object.keys(definitions) as Registry[]){
  const definition=definitions[registry];
  router.get('/'+registry,requireAdmin,async(_req,res)=>{const [items]=await pool.query<RowDataPacket[]>('SELECT '+(registry==='users'?'id,name,email,role':'*')+' FROM '+registry+' ORDER BY name');res.render('admin/manage',{registry,definition,items});});
  router.post('/'+registry+'/:id/delete',requireAdmin,async(req,res)=>{
    const id=Number(req.params.id);if(!Number.isSafeInteger(id)||id<1)fail('Identificador inválido.');
    if(registry==='users'&&id===req.session.user?.id)fail('Não é possível excluir sua própria conta.',409);
    if(registry!=='users'){const join=registry==='authors'?'project_authors':'project_mentors';const key=registry==='authors'?'author_id':'mentor_id';const [[count]]=await pool.query<RowDataPacket[]>('SELECT COUNT(*) total FROM '+join+' WHERE '+key+'=?',[id]);if(count.total)fail('Há trabalhos vinculados. Corrija os vínculos antes de excluir.',409);}
    await pool.execute('DELETE FROM '+registry+' WHERE id=?',[id]);res.redirect('/admin/'+registry);
  });
  router.post(['/'+registry,'/'+registry+'/:id'],requireAdmin,async(req,res)=>{
    const id=req.params.id?Number(req.params.id):null;
    const name=String(req.body.name||'').trim();const email=String(req.body.email||'').trim().toLowerCase();
    if(name.length<2||name.length>120)fail('O nome deve ter entre 2 e 120 caracteres.');
    if((registry==='users'||email)&&!/^\S+@\S+\.\S+$/.test(email))fail('Informe um e-mail válido.');
    if(registry==='users'){
      const role=String(req.body.role);const password=String(req.body.password||'');
      if(!['admin','editor'].includes(role))fail('Perfil inválido.');
      if(id===req.session.user?.id&&role!=='admin')fail('Sua própria conta deve permanecer administradora.',409);
      if((!id||password)&&(password.length<12||Buffer.byteLength(password)>72))fail('A senha deve ter 12 caracteres e até 72 bytes UTF-8.');
      if(id){await pool.execute('UPDATE users SET name=?,email=?,role=?'+(password?',password_hash=?':'')+' WHERE id=?',[name,email,role,...(password?[await bcrypt.hash(password,12)]:[]),id]);}
      else await pool.execute('INSERT INTO users(name,email,role,password_hash) VALUES (?,?,?,?)',[name,email,role,await bcrypt.hash(password,12)]);
    }else{
      const fields=registry==='authors'?'name,email':'name';const values=registry==='authors'?[name,email||null]:[name];
      if(id)await pool.execute('UPDATE '+registry+' SET '+fields.split(',').map(field=>field+'=?').join(',')+' WHERE id=?',[...values,id]);
      else await pool.execute('INSERT INTO '+registry+'('+fields+') VALUES ('+values.map(()=>'?').join(',')+')',values);
    }
    res.redirect('/admin/'+registry);
  });
}
router.post('/editions/:id',requireAdmin,async(req,res)=>{const id=Number(req.params.id);const name=String(req.body.name||'').trim();const year=Number(req.body.year);if(!name||!Number.isInteger(year)||year<2000||year>2100)fail('Informe nome e ano válidos.');await pool.execute('UPDATE editions SET name=?,year=?,description=? WHERE id=?',[name,year,String(req.body.description||''),id]);res.redirect('/admin/editions');});
router.post('/editions/:id/delete',requireAdmin,async(req,res)=>{await pool.execute('DELETE FROM editions WHERE id=?',[Number(req.params.id)]);res.redirect('/admin/editions');});
export default router;
