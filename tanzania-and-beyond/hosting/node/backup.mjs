import { DatabaseSync } from 'node:sqlite';
import { mkdir, stat, chmod, realpath } from 'node:fs/promises';
import { resolve, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';

export async function backupDatabase({ root, databasePath, outputPath }) {
  const publicRoot = resolve(root, 'public');
  let canonicalPublic = publicRoot;
  try { canonicalPublic = await realpath(publicRoot); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  const insidePublic = path => [publicRoot, canonicalPublic].some(base => path === base || path.startsWith(base + sep));
  const source = await realpath(resolve(root, databasePath));
  if (insidePublic(source)) throw new Error('Database must be outside the public folder.');
  if (!(await stat(source)).isFile()) throw new Error('Database file was not found.');
  const output = resolve(root, outputPath);
  if (insidePublic(output)) throw new Error('Backups must be outside the public folder.');
  await mkdir(dirname(output), { recursive: true, mode: 0o700 });
  const parent = await realpath(dirname(output));
  if (insidePublic(parent)) throw new Error('Backup directory must not link into the public folder.');
  const target = resolve(parent, output.split(sep).pop());
  if (target === source) throw new Error('Backup must not overwrite the source database.');
  try { await stat(target); throw new Error('Backup target already exists. Choose a new filename.'); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  const db = new DatabaseSync(source, { readOnly: true });
  try {
    db.exec('PRAGMA busy_timeout=10000');
    db.prepare('VACUUM INTO ?').run(target);
    await chmod(target, 0o600);
    const copy = new DatabaseSync(target, { readOnly: true });
    try {
      if (copy.prepare('PRAGMA quick_check').get().quick_check !== 'ok') throw new Error('Backup integrity check failed.');
    } finally { copy.close(); }
    return target;
  } finally { db.close(); }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const root = fileURLToPath(new URL('./', import.meta.url));
  const filename = 'safari-' + new Date().toISOString().replace(/[:.]/g, '-') + '-' + randomBytes(4).toString('hex') + '.sqlite';
  backupDatabase({ root, databasePath: process.env.DATABASE_PATH || 'data/safari.sqlite', outputPath: process.argv[2] || resolve(process.env.BACKUP_DIRECTORY || resolve(root, 'backups'), filename) })
    .then(path => console.log('Verified private backup created: ' + path))
    .catch(error => { console.error('Backup failed: ' + error.message); process.exitCode = 1; });
}
