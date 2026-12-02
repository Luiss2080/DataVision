// Ejecutor de migrations y seeders con historial. Sin dependencias (usa el cliente mysql de Laragon).
// Uso: node database/migrar.cjs <status|migrate|seed|fresh>
const { spawnSync } = require('child_process');
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const ESTANDAR = /^\d{4}_\d{2}_\d{2}_\d{6}_.+\.sql$/; // solo archivos con nomenclatura estándar
const DB = process.env.DB_NAME || 'datavision';
const buscarMysql = () => { if (process.env.MYSQL_BIN) return process.env.MYSQL_BIN;
  const ext = process.platform === 'win32' ? '.exe' : '';
  const dir = 'C:/laragon/bin/mysql'; if (fs.existsSync(dir)) for (const v of fs.readdirSync(dir).sort().reverse()) { const p = path.join(dir, v, 'bin', 'mysql' + ext); if (fs.existsSync(p)) return p; }
  return 'mysql'; };
const MYSQL = buscarMysql();
const base = ['-h', process.env.DB_HOST || '127.0.0.1', '-u', process.env.DB_USER || 'root'];
if (process.env.DB_PASS) base.push('-p' + process.env.DB_PASS);
const run = (sql, db, input) => { const r = spawnSync(MYSQL, [...base, '-N', '-B', ...(db ? [db] : []), ...(sql ? ['-e', sql] : [])], { input, encoding: 'utf8', maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(r.stderr); return r.stdout.trim().split(/\r?\n/).filter(Boolean).map(l => l.split('\t')); };
const tipos = { migrations: ['migrations_historial', 'migrations'], seeders: ['seeders_historial', 'seeders'] };
run(`CREATE DATABASE IF NOT EXISTS \`${DB}\` CHARACTER SET utf8mb4`);
for (const [h] of Object.values(tipos)) run(`CREATE TABLE IF NOT EXISTS \`${h}\` (id INT AUTO_INCREMENT PRIMARY KEY, archivo VARCHAR(255) NOT NULL UNIQUE, lote INT NOT NULL, hash CHAR(64) NOT NULL, ejecutado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`, DB);
function aplicar(tipo) {
  const [h, dir] = tipos[tipo]; const hechos = new Set(run(`SELECT archivo FROM \`${h}\``, DB).map(r => r[0]));
  const lote = Number(run(`SELECT IFNULL(MAX(lote),0)+1 FROM \`${h}\``, DB)[0][0]);
  const pend = fs.readdirSync(path.join(__dirname, dir)).filter(f => ESTANDAR.test(f) && !hechos.has(f)).sort();
  for (const f of pend) { const sql = fs.readFileSync(path.join(__dirname, dir, f), 'utf8');
    run(null, DB, sql); run(`INSERT INTO \`${h}\` (archivo,lote,hash) VALUES ('${f}',${lote},'${crypto.createHash('sha256').update(sql).digest('hex')}')`, DB); console.log(tipo, 'OK', f); }
  console.log(pend.length ? `${pend.length} ${tipo} aplicados (lote ${lote})` : `Nada pendiente en ${tipo}`);
}
const cmd = process.argv[2] || 'status';
if (cmd === 'status') for (const t of Object.keys(tipos)) { const [h, dir] = tipos[t]; const ok = new Set(run(`SELECT archivo FROM \`${h}\``, DB).map(r => r[0]));
  for (const f of fs.readdirSync(path.join(__dirname, dir)).filter(x => ESTANDAR.test(x)).sort()) console.log(ok.has(f) ? '[x]' : '[ ]', t, f); }
else if (cmd === 'migrate') aplicar('migrations');
else if (cmd === 'seed') aplicar('seeders');
else if (cmd === 'fresh') { run(`DROP DATABASE IF EXISTS \`${DB}\`; CREATE DATABASE \`${DB}\` CHARACTER SET utf8mb4`); for (const [h] of Object.values(tipos)) run(`CREATE TABLE \`${h}\` (id INT AUTO_INCREMENT PRIMARY KEY, archivo VARCHAR(255) NOT NULL UNIQUE, lote INT NOT NULL, hash CHAR(64) NOT NULL, ejecutado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`, DB); aplicar('migrations'); aplicar('seeders'); }
else console.log('Comandos: status | migrate | seed | fresh');
