const fs = require('node:fs/promises');
const path = require('node:path');
const { spawn, execFile } = require('node:child_process');
const { promisify } = require('node:util');
const mysql = require('mysql2/promise');
const run = promisify(execFile);
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
  if (process.platform !== 'win32') throw new Error('Este comando controla a instalação local do Windows. Em outros ambientes, use o serviço MySQL ou Docker Compose.');
  const action = process.argv[2];
  if (!['start', 'stop', 'status'].includes(action)) throw new Error('Use start, stop ou status.');
  const instancePath = path.join(process.env.LOCALAPPDATA, 'MySQL', 'VitrineAcademica', 'instance.json');
  let instance;
  try { instance = JSON.parse(await fs.readFile(instancePath, 'utf8')); }
  catch { throw new Error('Instalação local não configurada. Consulte a seção MySQL local do README.'); }
  const connect = () => mysql.createConnection({ host: '127.0.0.1', port: instance.port, user: 'root', password: instance.rootPassword, connectTimeout: 2000 });
  async function status() {
    const connection = await connect();
    try { const [[row]] = await connection.query('SELECT VERSION() AS version'); return row.version; }
    finally { await connection.end(); }
  }
  if (action === 'stop') {
    try { await status(); }
    catch (error) { if (error.code === 'ECONNREFUSED') { console.log('MySQL local já está parado.'); return; } throw error; }
    await run(path.join(instance.binDirectory, 'mysqladmin.exe'), ['--host=127.0.0.1', `--port=${instance.port}`, '--user=root', 'shutdown'], { windowsHide: true, env: { ...process.env, MYSQL_PWD: instance.rootPassword } });
    console.log('MySQL local encerrado.'); return;
  }
  try { console.log(`MySQL ${await status()} disponível em 127.0.0.1:${instance.port}.`); return; }
  catch (error) {
    if (action === 'status') throw new Error('MySQL local parado. Execute npm run db:start.');
    if (error.code !== 'ECONNREFUSED') throw new Error('Não foi possível acessar a instância configurada. Confira a porta e as credenciais locais.');
  }
  let spawnError;
  const processHandle = spawn(path.join(instance.binDirectory, 'mysqld.exe'), [`--defaults-file=${instance.configPath}`], { windowsHide: true, detached: true, stdio: 'ignore', cwd: path.dirname(instance.configPath) });
  processHandle.on('error', error => { spawnError = error; });
  processHandle.unref();
  for (let attempt = 0; attempt < 60; attempt++) {
    if (spawnError) throw new Error('Não foi possível executar mysqld.exe. Confira a instalação local.');
    await delay(500);
    try { console.log(`MySQL ${await status()} iniciado em 127.0.0.1:${instance.port}.`); return; }
    catch { /* Wait until MySQL completes crash recovery/startup. */ }
  }
  throw new Error('MySQL não iniciou dentro de 30 segundos. Consulte mysql-error.log na pasta local da instância.');
}
main().catch(error => { console.error(error.code ? 'Falha ao controlar o MySQL local. Consulte a configuração e o log da instância.' : error.message); process.exitCode = 1; });
