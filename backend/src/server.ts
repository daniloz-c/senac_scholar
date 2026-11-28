import express from 'express';
import session from 'express-session';
import MySQLStoreFactory from 'express-mysql-session';
import helmet from 'helmet';
import path from 'node:path';
import fs from 'node:fs';
import {pool,databaseConfig} from './config/database';
import publicRoutes from './routes/publicRoutes';
import adminRoutes from './routes/adminRoutes';
import {RowDataPacket} from 'mysql2';

const app=express();
const production=process.env.NODE_ENV==='production';
if(production&&(!process.env.SESSION_SECRET||process.env.SESSION_SECRET.length<32))throw new Error('Defina SESSION_SECRET com pelo menos 32 caracteres.');
if(process.env.TRUST_PROXY==='1')app.set('trust proxy',1);
app.disable('x-powered-by');
app.use(helmet({contentSecurityPolicy:false,referrerPolicy:{policy:'strict-origin-when-cross-origin'}}));
app.set('view engine','ejs');
app.set('views',path.resolve(__dirname,'../../frontend/views'));
app.use(express.urlencoded({extended:false,limit:'256kb'}));
app.use(express.json({limit:'256kb'}));
const Store=MySQLStoreFactory(session);
const sessionStore=new Store({...databaseConfig,createDatabaseTable:true});
app.use(session({name:'scholar.sid',secret:process.env.SESSION_SECRET||'local-development-change-before-production',resave:false,saveUninitialized:false,store:sessionStore,cookie:{httpOnly:true,sameSite:'strict',secure:production,maxAge:8*60*60*1000}}));
app.use((req,res,next)=>{
  res.locals.user=req.session.user;res.locals.demoMode=process.env.DEMO_MODE==='true';
  if(req.method==='POST'){
    const expected=process.env.APP_ORIGIN||req.protocol+'://'+req.get('host');
    if(req.get('origin')&&req.get('origin')!==expected)return res.status(403).render('error',{message:'Origem não autorizada.'});
  }
  next();
});
app.use(express.static(path.resolve(__dirname,'../../frontend/public')));
const uploads=path.resolve(__dirname,'../uploads');
fs.mkdirSync(uploads,{recursive:true});
app.get('/uploads/:filename',async(req,res)=>{
  const filename=String(req.params.filename);
  if(!/^[a-f0-9-]+\.(webp|png|jpg|jpeg|pdf)$/i.test(filename))return res.sendStatus(404);
  const url='/uploads/'+filename;
  const [[result]]=await pool.query<RowDataPacket[]>('SELECT COUNT(*) total FROM projects p WHERE p.status="published" AND (p.cover_url=? OR p.document_url=? OR EXISTS(SELECT 1 FROM project_files f WHERE f.project_id=p.id AND f.file_url=?))',[url,url,url]);
  if(!result.total&&!req.session.user)return res.sendStatus(404);
  res.set('Cache-Control','private, no-store');
  if(filename.endsWith('.pdf')){res.attachment('material-academico.pdf');res.set('Content-Security-Policy',"sandbox; default-src 'none'");}
  res.sendFile(path.join(uploads,filename),error=>{if(error&&!res.headersSent)res.sendStatus(404);});
});
app.get('/health',async(_req,res)=>{await pool.query('SELECT 1');res.json({status:'ok',service:'SenacScholar'});});
app.use('/',publicRoutes);
app.use('/admin',adminRoutes);
app.use((_req,res)=>res.status(404).render('error',{message:'Esta página não foi encontrada.'}));
app.use((error:any,_req:express.Request,res:express.Response,next:express.NextFunction)=>{
  if(res.headersSent)return next(error);
  const conflict=['ER_ROW_IS_REFERENCED_2','ER_DUP_ENTRY','ER_NO_REFERENCED_ROW_2'].includes(error.code);
  const status=error.code==='LIMIT_FILE_SIZE'?413:conflict?409:error.status||500;
  const message=status===413?'O arquivo deve ter no máximo 10 MB.':conflict?'Registro duplicado, relacionado inexistente ou vinculado a um trabalho.':status<500?error.message:'Não foi possível concluir sua solicitação.';
  if(status>=500)console.error('Falha na operação:',error.code||error.name);
  res.status(status).render('error',{message});
});
const port=Number(process.env.PORT||3000);
pool.query('SELECT 1').then(()=>{
  const server=app.listen(port,()=>console.log('SenacScholar em http://localhost:'+port));
  const shutdown=()=>server.close(async()=>{await sessionStore.close();await pool.end();process.exit(0);});
  process.on('SIGINT',shutdown);process.on('SIGTERM',shutdown);
}).catch(()=>{console.error('Falha na conexão. Confira backend/.env e execute npm run db:migrate.');process.exit(1);});
