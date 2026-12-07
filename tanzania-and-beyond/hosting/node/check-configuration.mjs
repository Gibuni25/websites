import { resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export function checkConfiguration(env, root) {
  const checks = [];
  const add = (name, valid, required = true) => checks.push({ name, valid: Boolean(valid), required });
  let origin;
  try { origin = new URL(env.PUBLIC_SITE_URL); } catch {}
  add('Final HTTPS site URL', origin && origin.protocol === 'https:' && !origin.username && !origin.password && !origin.search && !origin.hash && origin.pathname === '/');
  const secret = value => typeof value === 'string' && value.length >= 32 && !/\s/.test(value) && !/(?:replace|example|changeme|your[_-])/i.test(value);
  add('Rate-limit secret configured', secret(env.RATE_LIMIT_SECRET));
  add('Staff access token configured', secret(env.STAFF_ADMIN_TOKEN) && env.STAFF_ADMIN_TOKEN.length <= 256);
  add('Staff and rate-limit secrets are different', Boolean(env.STAFF_ADMIN_TOKEN) && env.STAFF_ADMIN_TOKEN !== env.RATE_LIMIT_SECRET);
  const publicRoot = resolve(root, 'public');
  const db = resolve(root, env.DATABASE_PATH || 'data/safari.sqlite');
  add('Database path is private', db !== publicRoot && !db.startsWith(publicRoot + sep));
  const backups = resolve(root, env.BACKUP_DIRECTORY || 'backups');
  add('Backup directory is private', backups !== publicRoot && !backups.startsWith(publicRoot + sep));
  const email = value => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value || '');
  add('Email delivery settings supplied (real inbox test still needed)', Boolean(env.RESEND_API_KEY) && email(env.RESEND_FROM_EMAIL) && email(env.RESERVATIONS_EMAIL), false);
  add('Approved WhatsApp number supplied', /^\+?[1-9]\d{7,14}$/.test(env.WHATSAPP_BUSINESS_NUMBER || ''), false);
  return checks;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const checks = checkConfiguration(process.env, fileURLToPath(new URL('./', import.meta.url)));
  for (const check of checks) console.log((check.valid ? 'PASS' : check.required ? 'NEEDED' : 'OPTIONAL / PENDING') + ': ' + check.name);
  console.log('This checks settings only; it does not verify DNS, HTTPS connectivity, email delivery, business approvals or backup scheduling. No secret values are displayed.');
  process.exitCode = checks.some(check => check.required && !check.valid) ? 1 : 0;
}
