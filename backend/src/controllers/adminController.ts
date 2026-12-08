import { Request,Response } from 'express';
import bcrypt from 'bcryptjs';
import * as projects from '../models/projectModel';
import {findByEmail} from '../models/userModel';
import {pool} from '../config/database';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

type UploadedAsset={fieldname:string;filename:string;mimetype:string;originalname:string};
const splitNames=(value:unknown)=>String(value||'').split(',').map((item)=>item.trim()).filter(Boolean);
async function renderForm(res:Response,item:any,error:string|null,status=200){const opts=await projects.options();return res.status(status).render('admin/form',{item,opts,error});}

export function loginPage(_req:Request,res:Response){res.render('admin/login',{error:null});}
export async function login(req:Request,res:Response){
  const email=String(req.body.email||'').trim().toLowerCase();const password=String(req.body.password||'');
  const user=await findByEmail(email);
  if(!user||!await bcrypt.compare(password,user.password_hash))return res.status(401).render('admin/login',{error:'E-mail ou senha incorretos.'});
  req.session.regenerate((error)=>{if(error)return res.status(500).render('error',{message:'Não foi possível iniciar sua sessão.'});req.session.user={id:user.id,name:user.name,role:user.role};res.redirect('/admin');});
}
export function logout(req:Request,res:Response){req.session.destroy(()=>res.redirect('/'));}
export async function dashboard(_req:Request,res:Response){res.render('admin/dashboard',await projects.dashboard());}
export async function list(_req:Request,res:Response){res.render('admin/projects',{items:await projects.adminList()});}
export async function newPage(_req:Request,res:Response){renderForm(res,null,null);}
export async function editPage(req:Request,res:Response){const item=await projects.get(Number(req.params.id),false);if(!item)return res.status(404).render('error',{message:'Projeto não encontrado.'});return renderForm(res,item,null);}
export async function save(req:Request,res:Response){
 const files=Array.isArray(req.files)?req.files as UploadedAsset[]:Object.values(req.files||{}).flat() as UploadedAsset[];
 const directory=path.resolve(__dirname,'../../uploads');
 const cleanup=async()=>{for(const file of files)await fs.unlink(path.join(directory,file.filename)).catch(()=>{});};
 const opts=await projects.options();const id=req.params.id?Number(req.params.id):undefined;const existing=id?await projects.get(id,false):null;
 if(id&&!existing){await cleanup();return res.status(404).render('error',{message:'Trabalho não encontrado.'});}
 const data={...req.body,cover_url:existing?.cover_url||null};
 try{
  const fail=(message:string)=>{const result=new Error(message) as Error&{status:number};result.status=422;throw result;};
  const text=(value:unknown,label:string,min:number,max:number)=>{const valueText=String(value||'').trim();if(valueText.length<min||valueText.length>max)fail(label+': informe entre '+min+' e '+max+' caracteres.');return valueText;};
  data.title=text(data.title,'Título',5,220);data.summary=text(data.summary,'Resumo',30,6000);data.course=text(data.course,'Curso',2,160);data.unit_course=text(data.unit_course,'Unidade curricular',2,160);
  const authors=splitNames(data.authors),mentors=splitNames(data.mentors),keywords=splitNames(data.keywords);
  if(authors.length<1||authors.length>5||new Set(authors).size!==authors.length)fail('Informe de 1 a 5 autores distintos.');
  if(mentors.length<1||mentors.length>4||new Set(mentors).size!==mentors.length)fail('Informe um responsável e até três colaboradores distintos.');
  if([...authors,...mentors].some(name=>name.length<2||name.length>160))fail('Nomes devem ter de 2 a 160 caracteres.');
  if(keywords.length>12||keywords.some(word=>word.length>80))fail('Use até 12 palavras-chave de no máximo 80 caracteres.');
  if(!['draft','published','archived'].includes(data.status))fail('Situação inválida.');
  if(!['project','article'].includes(data.kind||'project'))fail('Tipo de trabalho inválido.');
  for(const [field,options] of [['area_id',opts.areas],['institution_id',opts.institutions],['edition_id',opts.editions]] as const)if(!options.some(option=>option.id===Number(data[field])))fail('Selecione área, instituição e edição válidas.');
  data.featured=data.featured==='1';
  if(Buffer.byteLength(String(data.content||''))>50000)fail('O conteúdo deve ter no máximo 50 KB de texto.');
  for(const field of ['video_url','document_url','external_url']){
   if(!data[field]){data[field]=null;continue;}
   let valid=false;try{const url=new URL(String(data[field]));valid=['http:','https:'].includes(url.protocol)&&!url.username&&!url.password&&String(data[field]).length<=500;}catch{}
   if(!valid)fail('Use links HTTP ou HTTPS válidos de até 500 caracteres.');
  }
  const materials=[];
  for(const file of files){
   const source=path.join(directory,file.filename);
   if(file.mimetype==='application/pdf'){
    const handle=await fs.open(source,'r');const bytes=Buffer.alloc(5);try{await handle.read(bytes,0,5,0);}finally{await handle.close();}
    if(bytes.toString()!=='%PDF-')fail('Documento PDF inválido.');
    const filename=crypto.randomUUID()+'.pdf';await fs.rename(source,path.join(directory,filename));file.filename=filename;
   }else{
    const filename=crypto.randomUUID()+'.webp';
    try{await sharp(source,{limitInputPixels:24000000}).rotate().resize({width:1600,height:1600,fit:'inside',withoutEnlargement:true}).webp({quality:80}).toFile(path.join(directory,filename));}catch{fail('Imagem inválida ou acima de 24 megapixels.');}
    await fs.unlink(source);file.filename=filename;
   }
   const url='/uploads/'+file.filename;
   if(file.fieldname==='cover')data.cover_url=url;else materials.push({kind:file.mimetype.startsWith('image/')?'image':'document',url,alt:String(req.body.material_description||file.originalname).slice(0,220)});
  }
  await projects.save({...data,files:materials},id);
  if(existing?.cover_url&&existing.cover_url!==data.cover_url)await deleteUploads([existing.cover_url]);
  res.redirect('/admin/projects');
 }catch(error:any){
  await cleanup();
  if(error.status===422)return res.status(422).render('admin/form',{item:{...existing,...data,files:existing?.files||[]},opts,error:error.message});
  throw error;
 }
}
// Apaga do disco somente arquivos enviados pelo sistema (/uploads/<nome>), nunca links externos.
async function deleteUploads(urls:Array<string|null>){
 const directory=path.resolve(__dirname,'../../uploads');
 for(const url of urls){const match=/^\/uploads\/([a-f0-9-]+\.(?:webp|png|jpe?g|pdf))$/i.exec(url||'');if(match)await fs.unlink(path.join(directory,match[1])).catch(()=>{});}
}
export async function remove(req:Request,res:Response){await deleteUploads(await projects.remove(Number(req.params.id)));res.redirect('/admin/projects');}
export async function removeFile(req:Request,res:Response){
 const id=Number(req.params.id);const url=await projects.removeFile(id,Number(req.params.fileId));
 if(!url)return res.status(404).render('error',{message:'Material não encontrado.'});
 await deleteUploads([url]);res.redirect('/admin/projects/'+id+'/edit');
}
export async function removeCover(req:Request,res:Response){
 const id=Number(req.params.id);await deleteUploads([await projects.removeCover(id)]);res.redirect('/admin/projects/'+id+'/edit');
}

export async function editions(_req:Request,res:Response){const {editions}=await projects.options();res.render('admin/editions',{editions});}
export async function createEdition(req:Request,res:Response){const name=String(req.body.name||'').trim();const year=Number(req.body.year);if(!name||!Number.isInteger(year)||year<2000||year>2200)return res.status(400).render('error',{message:'Informe o nome da edição e um ano válido.'});await pool.execute('INSERT INTO editions(name,year,description) VALUES (?,?,?)',[name,year,String(req.body.description||'').trim()||null]);res.redirect('/admin/editions');}
export async function setEdition(req:Request,res:Response){
 const conn=await pool.getConnection();try{await conn.beginTransaction();const [rows]=await conn.query<any[]>('SELECT id FROM editions WHERE id=? FOR UPDATE',[Number(req.params.id)]);if(!rows.length){await conn.rollback();return res.status(404).render('error',{message:'Edição não encontrada.'});}await conn.execute('UPDATE editions SET active=FALSE');await conn.execute('UPDATE editions SET active=TRUE WHERE id=?',[Number(req.params.id)]);await conn.commit();res.redirect('/admin/editions');}catch(error){await conn.rollback();throw error;}finally{conn.release();}
}

export async function areas(_req:Request,res:Response){const {areas}=await projects.options();res.render('admin/areas',{areas});}
export async function createArea(req:Request,res:Response){const name=String(req.body.name||'').trim();if(!name)return res.status(400).render('error',{message:'Informe o nome da área.'});await pool.execute('INSERT INTO areas(name,icon) VALUES (?,?)',[name,String(req.body.icon||'✳').trim()]);res.redirect('/admin/areas');}
export async function updateArea(req:Request,res:Response){const name=String(req.body.name||'').trim();if(!name)return res.status(400).render('error',{message:'Informe o nome da área.'});await pool.execute('UPDATE areas SET name=?,icon=? WHERE id=?',[name,String(req.body.icon||'✳').trim(),Number(req.params.id)]);res.redirect('/admin/areas');}
export async function deleteArea(req:Request,res:Response){await pool.execute('DELETE FROM areas WHERE id=?',[Number(req.params.id)]);res.redirect('/admin/areas');}

export async function institutions(_req:Request,res:Response){const {institutions}=await projects.options();res.render('admin/institutions',{institutions});}
export async function createInstitution(req:Request,res:Response){const name=String(req.body.name||'').trim();if(!name)return res.status(400).render('error',{message:'Informe o nome da instituição.'});await pool.execute('INSERT INTO institutions(name,location) VALUES (?,?)',[name,String(req.body.location||'').trim()||null]);res.redirect('/admin/institutions');}
export async function updateInstitution(req:Request,res:Response){const name=String(req.body.name||'').trim();if(!name)return res.status(400).render('error',{message:'Informe o nome da instituição.'});await pool.execute('UPDATE institutions SET name=?,location=? WHERE id=?',[name,String(req.body.location||'').trim()||null,Number(req.params.id)]);res.redirect('/admin/institutions');}
export async function deleteInstitution(req:Request,res:Response){await pool.execute('DELETE FROM institutions WHERE id=?',[Number(req.params.id)]);res.redirect('/admin/institutions');}
