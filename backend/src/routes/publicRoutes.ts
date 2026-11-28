import {Router} from 'express';import * as c from '../controllers/publicController';
const router=Router();router.get('/',c.home);router.get('/projetos',c.catalog);router.get('/projetos/:id',c.detail);export default router;
