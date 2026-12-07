import { DatabaseSync } from 'node:sqlite';
import { mkdtemp, mkdir, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { randomBytes } from 'node:crypto';
import assert from 'node:assert/strict';
import { backupDatabase } from '../hosting/node/backup.mjs';
import { checkConfiguration } from '../hosting/node/check-configuration.mjs';
const root=await mkdtemp(tmpdir()+'/safari-backup-check-');
try {
  await mkdir(root+'/data');await mkdir(root+'/public');
  const db=new DatabaseSync(root+'/data/source.sqlite');
  try {
    db.exec('PRAGMA journal_mode=WAL; CREATE TABLE sample (message TEXT);');
    db.prepare('INSERT INTO sample VALUES (?)').run('Enquiry survives the backup');
    const output=await backupDatabase({root,databasePath:'data/source.sqlite',outputPath:'backups/snapshot.sqlite'});
    const restored=new DatabaseSync(output,{readOnly:true});
    try {assert.equal(restored.prepare('SELECT message FROM sample').get().message,'Enquiry survives the backup');}finally{restored.close();}
    assert.equal((await stat(output)).mode & 0o777,0o600);
    await assert.rejects(backupDatabase({root,databasePath:'data/source.sqlite',outputPath:'backups/snapshot.sqlite'}),/already exists/);
    await assert.rejects(backupDatabase({root,databasePath:'data/source.sqlite',outputPath:'public/exposed.sqlite'}),/outside/);
    const env={PUBLIC_SITE_URL:'https://example.com',RATE_LIMIT_SECRET:randomBytes(32).toString('hex'),STAFF_ADMIN_TOKEN:randomBytes(32).toString('hex')};
    assert.ok(checkConfiguration(env,root).filter(x=>x.required).every(x=>x.valid));
    assert.ok(checkConfiguration({...env,DATABASE_PATH:'public/secret.sqlite'},root).some(x=>x.required&&!x.valid));
    assert.ok(checkConfiguration({},root).some(x=>x.required&&!x.valid));
  }finally{db.close();}
  console.log('Pre-hosting tools passed: live-WAL snapshot, restored content, private permissions, overwrite/public-folder rejection and configuration checks.');
}finally{await rm(root,{recursive:true,force:true});}
