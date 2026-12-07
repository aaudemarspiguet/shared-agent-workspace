// Disposable experiments; does not import or modify the repository's package graph.
// Run after installing the pinned spike dependencies in the temporary root.
import process from 'node:process';
import console from 'node:console';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { stripTypeScriptTypes, createRequire } from 'node:module';
import { DatabaseSync } from 'node:sqlite';

const tempRoot = path.join(os.tmpdir(), 'saw-stage1-claim-spikes-20261207');
const require = createRequire(path.join(tempRoot, 'package.json'));
const { Kysely, SqliteDialect, PostgresDialect } = require('kysely');
const { PGlite } = require('@electric-sql/pglite');
const sourceRoot = 'C:/Users/amogh/AppData/Local/Temp/claude/s/833406406563/scratchpad/rfc-wt';
const results = { date: '2026-12-07', node: process.version, platform: process.platform,
  dependencies: {kysely:'0.29.9', pglite:'0.6.2', zod:'3.25.76'}, limitations: [
    'Local Windows and embedded PostgreSQL only; no cloud runtime or production PostgreSQL service.',
    'Representative proposed note storage, not an implemented Stage 1 schema or production migration.',
    'No adoption or developer-quality experiment is inferred from these synthetic cases.'
  ] };

function git(cwd, args) {
  const r = spawnSync('git', args, {cwd, encoding:'utf8', windowsHide:true,
    env:{...process.env, GIT_CONFIG_NOSYSTEM:'1', GIT_CONFIG_GLOBAL:path.join(tempRoot,'empty-git-config')}});
  if (r.status !== 0) throw Error(`git ${args[0]}: ${r.stderr}`);
  return r.stdout.trim();
}
function assert(condition, label) { if (!condition) throw Error(label); }
const fixture = fs.mkdtempSync(path.join(tempRoot, 'git-status-'));
fs.mkdirSync(path.join(fixture, '.saw'));
fs.writeFileSync(path.join(fixture, '.gitignore'), '.saw/ignored.log\n.saw/tracked.log\n');
fs.writeFileSync(path.join(fixture, '.saw/tracked.log'), 'synthetic baseline\n');
fs.writeFileSync(path.join(fixture, 'code.txt'), 'synthetic baseline\n');
git(fixture, ['init','--quiet']);
git(fixture, ['add','.gitignore','code.txt']);
git(fixture, ['add','--force','.saw/tracked.log']);
git(fixture, ['-c','user.email=106708408+aaudemarspiguet@users.noreply.github.com',
  '-c','user.name=SAW spike fixture','-c',`core.hooksPath=${path.join(tempRoot,'no-hooks')}`,
  'commit','--quiet','-m','Synthetic disposable status baseline']);
assert(git(fixture,['status','--porcelain']) === '', 'clean baseline');
const statusCases = [];
for (const [name, relative] of [['ignored untracked','.saw/ignored.log'],['ordinary untracked','.saw/untracked.log'],['tracked despite ignore','.saw/tracked.log']]) {
  fs.appendFileSync(path.join(fixture, relative), 'synthetic event\n');
  const status = git(fixture, ['status','--porcelain','--untracked-files=all']);
  statusCases.push({name, status});
}
fs.writeFileSync(path.join(tempRoot,'outside-state.log'),'synthetic external event\n');
const finalStatus = git(fixture,['status','--porcelain','--untracked-files=all']);
assert(!statusCases[0].status, 'ignored new file should not dirty git status');
assert(statusCases[1].status.includes('?? .saw/untracked.log'), 'ordinary untracked is visible');
assert(statusCases[2].status.includes('.saw/tracked.log'), 'tracked file remains visible despite ignore');
assert(finalStatus === statusCases[2].status, 'external state cannot change repo status');
results.gitStatus = {fixture, cases:statusCases, externalWriteChangedStatus:false,
  conclusion:'Not every working-tree write dirties Git status. This does not test Claude cloud end-of-turn UI.'};

const source = fs.readFileSync(path.join(sourceRoot,'packages/shared/src/messages.ts'),'utf8');
const runnable = path.join(tempRoot,'messages.spike.mjs');
fs.writeFileSync(runnable,stripTypeScriptTypes(source,{mode:'strip'}));
const {findSmuggledContent} = await import(`file:///${runnable.replaceAll('\\','/')}`);
const validatorCases = [
  ['ordinary private prose', 'My synthetic medical appointment is on Tuesday.'],
  ['benign decision', 'Use the existing parser because it handles empty inputs.'],
  ['unified diff','diff --git a/a.txt b/a.txt\n--- a/a.txt\n+++ b/a.txt\n@@ -1 +1 @@\n-old\n+new'],
  ['long code fence','```js\n'+Array.from({length:25},(_,i)=>`const item${i} = ${i};`).join('\n')+'\n```'],
  ['encoded run','A'.repeat(600)]
].map(([name,value])=>({name,result:findSmuggledContent(value)}));
assert(validatorCases[0].result === null, 'private ordinary prose is not detected');
assert(validatorCases[1].result === null, 'benign prose allowed');
assert(validatorCases.slice(2).every(x=>x.result), 'positive code controls detected');
results.currentValidator = {sourceSha256:crypto.createHash('sha256').update(source).digest('hex'),
  method:'TypeScript types erased from exact source; imported with pinned zod, no logic rewritten',cases:validatorCases};

const sqliteCompiler = new Kysely({dialect:new SqliteDialect({database:()=>{throw Error('compile only')}})});
const postgresCompiler = new Kysely({dialect:new PostgresDialect({pool:{end:async()=>{}}})});
const sq = new DatabaseSync(':memory:');
sq.exec('PRAGMA foreign_keys = ON');
const pg = new PGlite();
await pg.waitReady;
const version = await pg.query('select version() as version');
const compilers = {sqlite:sqliteCompiler,postgres:postgresCompiler};
function compile(which, make) { const q=make(compilers[which]).compile(); return {sql:q.sql,parameters:[...q.parameters]}; }
async function execute(which, query) {
  if (which === 'postgres') return (await pg.query(query.sql,query.parameters)).rows;
  const s=sq.prepare(query.sql);
  return s.columns().length ? s.all(...query.parameters).map(x=>({...x})) : (s.run(...query.parameters), []);
}
const ddl = [
  db=>db.schema.createTable('users').addColumn('id','text',c=>c.primaryKey()).addColumn('github_id','text',c=>c.unique().notNull()),
  db=>db.schema.createTable('notes').addColumn('id','text',c=>c.primaryKey()).addColumn('author_id','text',c=>c.references('users.id').notNull())
    .addColumn('body','text',c=>c.notNull()).addColumn('created_at','text',c=>c.notNull())
    .addColumn('revision','integer',c=>c.notNull()).addColumn('deleted','integer',c=>c.notNull()),
  db=>db.schema.createIndex('notes_cursor').on('notes').columns(['created_at','id'])
];
for (const which of ['sqlite','postgres']) {
  for(const make of ddl) await execute(which,compile(which,make));
  await execute(which,compile(which,db=>db.insertInto('users').values({id:'u1',github_id:'9007199254740993'})));
}
const rows=Array.from({length:1000},(_,i)=>({id:`n${String(i).padStart(5,'0')}`,author_id:'u1',
  body:JSON.stringify({subject:`Synthetic decision ${i} — λ`,reason:'Keep the portable data representation',alternatives:['Other choice']}),
  created_at:`2026-12-07T12:${String(Math.floor(i/60)).padStart(2,'0')}:${String(i%60).padStart(2,'0')}Z`,revision:1,deleted:0}));
sq.exec('BEGIN');
for (const row of rows) await execute('sqlite',compile('sqlite',db=>db.insertInto('notes').values(row)));
sq.exec('COMMIT');
const exported=await execute('sqlite',compile('sqlite',db=>db.selectFrom('notes').selectAll().orderBy('created_at').orderBy('id')));
await pg.exec('BEGIN');
for(let i=0;i<exported.length;i+=100) await execute('postgres',compile('postgres',db=>db.insertInto('notes').values(exported.slice(i,i+100))));
await pg.exec('COMMIT');
const imported=await execute('postgres',compile('postgres',db=>db.selectFrom('notes').selectAll().orderBy('created_at').orderBy('id')));
function canonicalRows(xs) {return JSON.stringify(xs.map(x=>Object.fromEntries(Object.entries(x).sort(([a],[b])=>a.localeCompare(b)))));}
assert(canonicalRows(exported)===canonicalRows(imported),'roundtrip row parity');
const checks=[];
for(const which of ['sqlite','postgres']) {
  const makeCursor=db=>db.selectFrom('notes').select(['id','revision']).where('created_at','>',rows[400].created_at).orderBy('created_at').orderBy('id').limit(50);
  const cursor=await execute(which,compile(which,makeCursor));
  let fkRejected=false;
  try {await execute(which,compile(which,db=>db.insertInto('notes').values({...rows[0],id:'badfk',author_id:'missing'})));}catch {fkRejected=true;}
  assert(fkRejected,`${which} foreign key`);
  let duplicateRejected=false;
  try {await execute(which,compile(which,db=>db.insertInto('notes').values(rows[0])));}catch{duplicateRejected=true;}
  assert(duplicateRejected,`${which} uniqueness`);
  await execute(which,compile(which,db=>db.updateTable('notes').set({revision:2}).where('id','=',rows[0].id).where('revision','=',1)));
  await execute(which,compile(which,db=>db.updateTable('notes').set({revision:99}).where('id','=',rows[0].id).where('revision','=',1)));
  const revised=await execute(which,compile(which,db=>db.selectFrom('notes').select('revision').where('id','=',rows[0].id)));
  assert(revised[0].revision===2,`${which} stale revision protection`);
  checks.push({which,cursorIds:cursor.map(x=>x.id),fkRejected,duplicateRejected,staleRevisionPreserved:true});
}
assert(JSON.stringify(checks[0].cursorIds)===JSON.stringify(checks[1].cursorIds),'cursor parity');
const dialectCounterexamples=[];
for(const type of ['blob','integer']) {
  const make=db=>db.schema.createTable(`counter_${type}`).addColumn('id',type,c=>type==='integer'?c.primaryKey().autoIncrement():c);
  const q=compile('postgres',make); let accepted=true,errorCode;
  try{await execute('postgres',q);}catch(e){accepted=false;errorCode=e.code;}
  dialectCounterexamples.push({test:type==='blob'?'SQLite blob type':'SQLite autoIncrement',sql:q.sql,postgresAccepted:accepted,errorCode});
}
assert(dialectCounterexamples.every(x=>!x.postgresAccepted),'dialect examples must be rejected');
results.database={postgresEngine:version.rows[0].version,sqliteVersion:sq.prepare('select sqlite_version() as v').get().v,
  migratedRows:rows.length,exactRowParity:true,checks,dialectCounterexamples,
  conclusion:'The selected text/integer subset works for this representative case. Dialect support alone does not establish unchanged migrations or low migration cost.'};
await pg.close();sq.close();
fs.writeFileSync(path.join(tempRoot,'local-results.json'),JSON.stringify(results,null,2)+'\n');
console.log(JSON.stringify({resultFile:path.join(tempRoot,'local-results.json'),gitStatus:results.gitStatus,
  validator:results.currentValidator,database:{...results.database,checks:checks.map(({cursorIds,...x})=>({...x,cursorRows:cursorIds.length}))}},null,2));
