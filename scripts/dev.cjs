const {spawn}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const children=[];
let stopped=false;
function stop(code=0){if(stopped)return;stopped=true;for(const child of children){if(!child.pid)continue;if(process.platform==='win32')spawn('taskkill',['/PID',String(child.pid),'/T','/F'],{stdio:'ignore',windowsHide:true});else child.kill();}process.exitCode=code;}
async function main(){
  const instance=process.platform==='win32'&&process.env.LOCALAPPDATA?path.join(process.env.LOCALAPPDATA,'MySQL/VitrineAcademica/instance.json'):'';
  if(instance&&fs.existsSync(instance))await new Promise((resolve,reject)=>{const child=spawn(process.execPath,[path.join(root,'backend/scripts/mysql-local.cjs'),'start'],{cwd:root,stdio:'inherit',windowsHide:true});child.on('error',reject);child.on('exit',code=>code===0?resolve():reject(new Error('Falha ao iniciar MySQL.')));});
  if(stopped)return;
  const child=spawn(process.execPath,[path.join(root,'backend/node_modules/tsx/dist/cli.mjs'),'watch','src/server.ts'],{cwd:path.join(root,'backend'),stdio:'inherit',windowsHide:true});
  children.push(child);child.on('error',error=>{console.error(error.message);stop(1);});child.on('exit',code=>stop(code||0));
}
process.on('SIGINT',()=>stop());process.on('SIGTERM',()=>stop());main().catch(error=>{console.error(error.message);stop(1);});
