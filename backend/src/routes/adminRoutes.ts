import {Router} from 'express';
import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import fs from 'node:fs';
import {rateLimit} from 'express-rate-limit';
import management from './managementRoutes';
import * as c from '../controllers/adminController';
import {requireAuth,requireAdmin} from '../middleware/auth';

const router=Router();
const storage=multer.diskStorage({destination:path.resolve(__dirname,'../../uploads'),filename:(_req,file,cb)=>cb(null,`${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`)});
fs.mkdirSync(path.resolve(__dirname,'../../uploads'),{recursive:true});
const upload=multer({storage,limits:{fileSize:10*1024*1024,files:11},fileFilter:(_req,file,cb)=>{
  const allowed=file.fieldname==='cover'?/^image\/(jpeg|png|webp)$/.test(file.mimetype):file.fieldname==='materials'?/^image\/(jpeg|png|webp)$/.test(file.mimetype)||file.mimetype==='application/pdf':false;
  if(allowed)cb(null,true);else cb(new Error('Envie imagens JPG, PNG ou WebP e documentos PDF.')); 
}});

router.get('/login',c.loginPage);router.post('/login',rateLimit({windowMs:900000,limit:10,message:'Aguarde quinze minutos antes de tentar novamente.'}),c.login);router.post('/logout',c.logout);
router.use(requireAuth);
router.get('/',c.dashboard);router.get('/projects',c.list);router.get('/projects/new',c.newPage);
router.post('/projects',upload.fields([{name:'cover',maxCount:1},{name:'materials',maxCount:10}]),c.save);
router.get('/projects/:id/edit',c.editPage);
router.post('/projects/:id',upload.fields([{name:'cover',maxCount:1},{name:'materials',maxCount:10}]),c.save);
router.post('/projects/:id/delete',requireAdmin,c.remove);
router.post('/projects/:id/cover/delete',c.removeCover);
router.post('/projects/:id/files/:fileId/delete',c.removeFile);
router.get('/editions',requireAdmin,c.editions);router.post('/editions',requireAdmin,c.createEdition);router.post('/editions/:id/activate',requireAdmin,c.setEdition);
router.get('/areas',requireAdmin,c.areas);router.post('/areas',requireAdmin,c.createArea);router.post('/areas/:id',requireAdmin,c.updateArea);router.post('/areas/:id/delete',requireAdmin,c.deleteArea);
router.get('/institutions',requireAdmin,c.institutions);router.post('/institutions',requireAdmin,c.createInstitution);router.post('/institutions/:id',requireAdmin,c.updateInstitution);router.post('/institutions/:id/delete',requireAdmin,c.deleteInstitution);
router.use(management);
export default router;
