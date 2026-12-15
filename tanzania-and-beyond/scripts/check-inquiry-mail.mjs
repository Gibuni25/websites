import { build } from 'esbuild';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';
import { openDatabase } from '../hosting/node/database.mjs';
await build({ entryPoints:['server/inquiry-mail.ts'], outfile:'.wrangler/mail-check.mjs', bundle:true, platform:'node', format:'esm' });
const { sendInquiryMail }=await import('../.wrangler/mail-check.mjs');
const folder=await mkdtemp(tmpdir()+'/safari-mail-');
const db=openDatabase(folder+'/test.sqlite',new URL('../drizzle/',import.meta.url));
const original=globalThis.fetch;const messages=[];
try {
  globalThis.fetch=async (url,options)=>{assert.equal(url,'https://api.resend.com/emails');messages.push(JSON.parse(options.body));return new Response('{}',{status:200});};
  const env={DB:db,RATE_LIMIT_SECRET:'a'.repeat(32),RESEND_API_KEY:'test-key',RESEND_FROM_EMAIL:'sender@example.com',RESERVATIONS_EMAIL:'staff@example.com'};
  for (const [id,trade,language] of [['guest',false,'en'],['partner',true,'es']]) {
    await db.prepare('INSERT INTO safari_inquiries (id,name,email) VALUES (?,?,?)').bind(id,'Local test',id+'@example.com').run();
    await sendInquiryMail(env,{id,email:id+'@example.com',language,trade});
    assert.equal((await db.prepare('SELECT status FROM inquiry_mail WHERE inquiry_id=? AND kind=?').bind(id,'receipt').first()).status,'sent');
    assert.equal((await db.prepare('SELECT status FROM inquiry_mail WHERE inquiry_id=? AND kind=?').bind(id,'alert').first()).status,'sent');
  }
  assert.equal(messages.length,4);assert.ok(messages[2].subject.includes('profesional'));assert.ok(messages[3].subject.includes('trade'));
  await sendInquiryMail(env,{id:'guest',email:'guest@example.com',language:'en'});assert.equal(messages.length,4,'duplicate mail suppressed');
  await db.prepare('INSERT INTO safari_inquiries (id,name,email) VALUES (?,?,?)').bind('failed','Test','failure@example.com').run();
  globalThis.fetch=async()=>new Response('{}',{status:500});
  await sendInquiryMail(env,{id:'failed',email:'failure@example.com',language:'en'});
  assert.equal((await db.prepare('SELECT status FROM inquiry_mail WHERE inquiry_id=? AND kind=?').bind('failed','receipt').first()).status,'failed');
  await db.prepare('INSERT INTO safari_inquiries (id,name,email) VALUES (?,?,?)').bind('camp','Camp guest','camp@example.com').run();
  globalThis.fetch=async (url,options)=>{messages.push(JSON.parse(options.body));return new Response('{}',{status:200});};
  await sendInquiryMail({...env,ACCOMMODATION_EMAIL:'camps@example.com'},{id:'camp',email:'camp@example.com',language:'en',accommodation:true});
  assert.equal(messages.at(-1).to[0],'camps@example.com');
  assert.ok(messages.at(-1).subject.includes('accommodation'));
  console.log('Mock email checks passed: customer receipts, staff alerts, trade labels, duplicate suppression and recorded delivery failures. No real messages sent.');
} finally {globalThis.fetch=original;db.close();await rm(folder,{recursive:true,force:true});}
