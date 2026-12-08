import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/database';

export type Project = RowDataPacket & {
  id:number; title:string; summary:string; course:string; unit_course:string; area_id:number;
  area:string; area_icon:string; subarea:string|null; institution:string; location:string|null;
  edition:string; year:number; status:string; featured:number; cover_url:string|null;
  video_url:string|null; document_url:string|null; external_url:string|null;
  authors:string; mentors:string; keywords:string; responsible_mentor?:string;
  collaborators?:string; files?:RowDataPacket[];
};

const SELECT = `SELECT p.*, a.name AS area, a.icon AS area_icon, i.name AS institution, i.location, e.name AS edition, e.year,
 COALESCE((SELECT GROUP_CONCAT(au.name ORDER BY au.name SEPARATOR ', ') FROM project_authors pa JOIN authors au ON au.id=pa.author_id WHERE pa.project_id=p.id),'') AS authors,
 COALESCE((SELECT GROUP_CONCAT(m.name ORDER BY pm.responsible DESC,m.name SEPARATOR ', ') FROM project_mentors pm JOIN mentors m ON m.id=pm.mentor_id WHERE pm.project_id=p.id),'') AS mentors,
 COALESCE((SELECT GROUP_CONCAT(m.name ORDER BY m.name SEPARATOR ', ') FROM project_mentors pm JOIN mentors m ON m.id=pm.mentor_id WHERE pm.project_id=p.id AND pm.responsible=TRUE),'') AS responsible_mentor,
 COALESCE((SELECT GROUP_CONCAT(m.name ORDER BY m.name SEPARATOR ', ') FROM project_mentors pm JOIN mentors m ON m.id=pm.mentor_id WHERE pm.project_id=p.id AND pm.responsible=FALSE),'') AS collaborators,
 COALESCE((SELECT GROUP_CONCAT(k.name ORDER BY k.name SEPARATOR ', ') FROM project_keywords pk JOIN keywords k ON k.id=pk.keyword_id WHERE pk.project_id=p.id),'') AS keywords
 FROM projects p JOIN areas a ON a.id=p.area_id JOIN institutions i ON i.id=p.institution_id JOIN editions e ON e.id=p.edition_id`;

export async function list(filters:Record<string,string>) {
  const where = ['p.status="published"']; const params:Record<string,string|number> = {};
  if(filters.kind&&['project','article'].includes(filters.kind)){where.push('p.kind=:kind');params.kind=filters.kind;}
  if(filters.institution){where.push('p.institution_id=:institution');params.institution=filters.institution;}
  if(filters.area){where.push('p.area_id=:area');params.area=filters.area;}
  if(filters.edition){where.push('p.edition_id=:edition');params.edition=filters.edition;}
  if(filters.year){where.push('e.year=:year');params.year=filters.year;}
  if(filters.course){where.push('p.course LIKE :course');params.course=`%${filters.course}%`;}
  if(filters.q){where.push('(p.title LIKE :q OR p.summary LIKE :q OR p.course LIKE :q OR e.year LIKE :q OR i.name LIKE :q OR EXISTS (SELECT 1 FROM project_authors x JOIN authors y ON y.id=x.author_id WHERE x.project_id=p.id AND y.name LIKE :q) OR EXISTS (SELECT 1 FROM project_keywords x JOIN keywords y ON y.id=x.keyword_id WHERE x.project_id=p.id AND y.name LIKE :q))');params.q=`%${filters.q}%`;}
  const [rows]=await pool.query<Project[]>(`${SELECT} WHERE ${where.join(' AND ')} ORDER BY p.featured DESC,p.created_at DESC`,params);return rows;
}
export async function get(id:number, publicOnly=true){
  const [rows]=await pool.query<Project[]>(`${SELECT} WHERE p.id=:id ${publicOnly?'AND p.status="published"':''}`,{id});
  const item=rows[0];
  if(item){const [files]=await pool.query<RowDataPacket[]>('SELECT id,kind,file_url,alt_text FROM project_files WHERE project_id=? ORDER BY id',[id]);item.files=files;}
  return item;
}
export async function options(edition?:string){
  const params=edition?{edition}:{};
  const countJoin=edition?'LEFT JOIN projects p ON p.area_id=a.id AND p.status="published" AND p.edition_id=:edition':'LEFT JOIN projects p ON p.area_id=a.id AND p.status="published"';
  const [[areas],[editions],[institutions]] = await Promise.all([
    pool.query<RowDataPacket[]>(`SELECT a.*,COUNT(p.id) AS project_count FROM areas a ${countJoin} GROUP BY a.id ORDER BY a.name`,params),
    pool.query<RowDataPacket[]>('SELECT * FROM editions ORDER BY year DESC'),
    pool.query<RowDataPacket[]>('SELECT * FROM institutions ORDER BY name')]);
  return {areas,editions,institutions};
}
export async function adminList(){const [rows]=await pool.query<Project[]>(`${SELECT} ORDER BY p.updated_at DESC`);return rows;}
export async function dashboard(){const [[totals],[areas],[recent]] = await Promise.all([
  pool.query<RowDataPacket[]>('SELECT COUNT(*) total, SUM(status="published") published, SUM(status="draft") drafts, SUM(status="archived") archived FROM projects'),
  pool.query<RowDataPacket[]>('SELECT a.name,COUNT(p.id) count FROM areas a LEFT JOIN projects p ON p.area_id=a.id GROUP BY a.id ORDER BY count DESC LIMIT 5'),
  pool.query<Project[]>(`${SELECT} ORDER BY p.updated_at DESC LIMIT 5`)]);return {totals:totals[0],areas,recent};}

export async function save(data:Record<string,any>,id?:number){
  const conn=await pool.getConnection();try{await conn.beginTransaction();
    const values=[data.title,data.summary,data.course,data.unit_course,data.area_id,data.subarea||null,data.institution_id,data.edition_id,data.status,data.featured?1:0,data.cover_url||null,data.video_url||null,data.document_url||null,data.external_url||null];
    let projectId=id||0;
    if(id) await conn.execute('UPDATE projects SET title=?,summary=?,course=?,unit_course=?,area_id=?,subarea=?,institution_id=?,edition_id=?,status=?,featured=?,cover_url=?,video_url=?,document_url=?,external_url=? WHERE id=?',[...values,id]);
    else {const [result]=await conn.execute<ResultSetHeader>('INSERT INTO projects (title,summary,course,unit_course,area_id,subarea,institution_id,edition_id,status,featured,cover_url,video_url,document_url,external_url) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',values);projectId=result.insertId;}
    await conn.execute('DELETE FROM project_authors WHERE project_id=?',[projectId]);
    const authors=Array.from(new Set(String(data.authors||'').split(',').map((s:string)=>s.trim()).filter(Boolean))).slice(0,5);
    for(const name of authors){await conn.execute('INSERT INTO authors(name) VALUES (?) ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)',[name]);const [[row]]=await conn.query<RowDataPacket[]>('SELECT id FROM authors WHERE name=?',[name]);await conn.execute('INSERT IGNORE INTO project_authors VALUES (?,?)',[projectId,row.id]);}
    await conn.execute('DELETE FROM project_mentors WHERE project_id=?',[projectId]);
    const mentors=Array.from(new Set(String(data.mentors||'').split(',').map((s:string)=>s.trim()).filter(Boolean))).slice(0,4);
    for(const [index,name] of mentors.entries()){
      await conn.execute('INSERT INTO mentors(name) VALUES (?) ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)',[name]);
      const [[row]]=await conn.query<RowDataPacket[]>('SELECT id FROM mentors WHERE name=?',[name]);
      await conn.execute('INSERT INTO project_mentors(project_id,mentor_id,responsible) VALUES (?,?,?)',[projectId,row.id,index===0?1:0]);
    }
    await conn.execute('DELETE FROM project_keywords WHERE project_id=?',[projectId]);
    for(const name of Array.from(new Set(String(data.keywords||'').split(',').map((s:string)=>s.trim()).filter(Boolean)))){await conn.execute('INSERT INTO keywords(name) VALUES (?) ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)',[name]);const [[row]]=await conn.query<RowDataPacket[]>('SELECT id FROM keywords WHERE name=?',[name]);await conn.execute('INSERT IGNORE INTO project_keywords VALUES (?,?)',[projectId,row.id]);}
    for(const file of (data.files||[]) as Array<{kind:string;url:string;alt?:string}>){
      await conn.execute('INSERT INTO project_files(project_id,kind,file_url,alt_text) VALUES (?,?,?,?)',[projectId,file.kind,file.url,file.alt||null]);
    }
    await conn.execute('UPDATE projects SET kind=?,content=? WHERE id=?',[data.kind||'project',data.content||null,projectId]);
    await conn.commit();return projectId;
  }catch(error){await conn.rollback();throw error;}finally{conn.release();}
}
/** Exclui o trabalho e devolve os arquivos enviados que ficaram sem uso, para apagá-los do disco. */
export async function remove(id:number){
  const [[project]]=await pool.query<RowDataPacket[]>('SELECT cover_url FROM projects WHERE id=?',[id]);
  const [files]=await pool.query<RowDataPacket[]>('SELECT file_url FROM project_files WHERE project_id=?',[id]);
  await pool.execute('DELETE FROM projects WHERE id=?',[id]);
  return [project?.cover_url,...files.map(file=>file.file_url)].filter(Boolean) as string[];
}
/** Remove um material do trabalho e devolve a URL do arquivo removido. */
export async function removeFile(projectId:number,fileId:number){
  const [[file]]=await pool.query<RowDataPacket[]>('SELECT file_url FROM project_files WHERE id=? AND project_id=?',[fileId,projectId]);
  if(!file)return null;
  await pool.execute('DELETE FROM project_files WHERE id=?',[fileId]);
  return file.file_url as string;
}
/** Retira a capa do trabalho e devolve a URL da capa anterior. */
export async function removeCover(projectId:number){
  const [[project]]=await pool.query<RowDataPacket[]>('SELECT cover_url FROM projects WHERE id=?',[projectId]);
  if(!project?.cover_url)return null;
  await pool.execute('UPDATE projects SET cover_url=NULL WHERE id=?',[projectId]);
  return project.cover_url as string;
}
