import { Request,Response } from 'express';
import * as projects from '../models/projectModel';
export async function home(_req:Request,res:Response){const [items,opts]=await Promise.all([projects.list({}),projects.options()]);res.render('home',{items:items.filter(item=>item.featured).slice(0,3).length?items.filter(item=>item.featured).slice(0,3):items.slice(0,3),opts,total:items.length});}
export async function catalog(req:Request,res:Response){const filters=req.query as Record<string,string>;const [items,opts]=await Promise.all([projects.list(filters),projects.options(filters.edition)]);res.render('catalog',{items,opts,filters});}
export async function detail(req:Request,res:Response){const item=await projects.get(Number(req.params.id));if(!item)return res.status(404).render('error',{message:'Este projeto não foi encontrado.'});res.render('detail',{item});}
export function contact(_req:Request,res:Response){res.render('contact',{contactEmail:process.env.CONTACT_EMAIL?.trim()||null});}
export function privacy(_req:Request,res:Response){res.render('privacy');}
