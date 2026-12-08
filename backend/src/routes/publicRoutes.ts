import {Router} from 'express';import * as c from '../controllers/publicController';
const router=Router();router.get('/',c.home);router.get('/projetos',c.catalog);router.get('/projetos/:id',c.detail);router.get('/contato',c.contact);router.get('/privacidade',c.privacy);export default router;
