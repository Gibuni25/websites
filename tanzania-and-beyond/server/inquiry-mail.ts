import { requireDB } from './storage';
import type { StorageEnv } from './types';

export interface MailEnv extends StorageEnv {
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
  RESERVATIONS_EMAIL?: string;
  ACCOMMODATION_EMAIL?: string;
}

type Inquiry = { id: string; email: string; language: 'en' | 'es'; trade?: boolean; accommodation?: boolean };
const validEmail = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

export async function sendInquiryMail(env: MailEnv, inquiry: Inquiry) {
  const from = env.RESEND_FROM_EMAIL?.trim();
  const apiKey = env.RESEND_API_KEY;
  if (!from || !validEmail.test(from) || !apiKey || !env.RATE_LIMIT_SECRET) return;
  const staff = (inquiry.accommodation ? env.ACCOMMODATION_EMAIL || env.RESERVATIONS_EMAIL : env.RESERVATIONS_EMAIL)?.trim();
  const db = requireDB(env);
  const receipt = inquiry.language === 'es' ? {
    subject: 'Recibimos tu consulta de safari',
    text: 'Gracias por escribir a Tanzania & Beyond. Nuestro equipo revisará tu consulta. Tu referencia es ' + inquiry.id + '.',
  } : {
    subject: 'We received your safari enquiry',
    text: 'Thank you for considering Tanzania & Beyond for your East African adventure. Our safari specialists have received your enquiry and look forward to helping you create an extraordinary, personalised journey. Your reference is ' + inquiry.id + '.',
  };

  if (inquiry.trade) {
    receipt.subject = inquiry.language === 'es' ? 'Recibimos tu consulta profesional' : 'We received your travel trade enquiry';
    receipt.text = (inquiry.language === 'es' ? 'Nuestro equipo de colaboraciones revisará tu consulta. Referencia: ' : 'Our travel partnerships team will review your enquiry. Reference: ') + inquiry.id + '.';
  }
  if (inquiry.accommodation) receipt.subject = inquiry.language === 'es' ? 'Recibimos tu consulta de alojamiento' : 'We received your accommodation enquiry';
  const messages = [
    { kind: 'receipt', to: inquiry.email, ...receipt },
    ...(staff && validEmail.test(staff) ? [{
      kind: 'alert', to: staff, subject: inquiry.accommodation ? 'New Tanzania & Beyond accommodation enquiry' : inquiry.trade ? 'New Tanzania & Beyond travel trade enquiry' : 'New Tanzania & Beyond safari enquiry',
      text: 'Open your Tanzania & Beyond staff dashboard to review enquiry ' + inquiry.id + '.',
    }] : []),
  ];

  await Promise.all(messages.map(async message => {
    const now = Math.floor(Date.now() / 1000);
    const claim = await db.prepare(
      `INSERT INTO inquiry_mail (inquiry_id, kind, status, attempt_at)
       VALUES (?, ?, CASE WHEN ? = 'receipt' AND (
         SELECT count(*) FROM inquiry_mail m JOIN safari_inquiries i ON i.id = m.inquiry_id
         WHERE m.kind = 'receipt' AND m.status <> 'suppressed' AND i.email = ? AND m.attempt_at >= ?
       ) >= 3 THEN 'suppressed' ELSE 'sending' END, ?)
       ON CONFLICT(inquiry_id, kind) DO NOTHING RETURNING status`,
    ).bind(inquiry.id, message.kind, message.kind, inquiry.email, now - 3600, now).first<{ status: string }>();
    if (claim?.status !== 'sending') return;
    let sent = false;
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json',
          'Idempotency-Key': 'safari-' + message.kind + '-' + inquiry.id,
        },
        body: JSON.stringify({
          from: 'Tanzania & Beyond <' + from + '>', to: [message.to],
          subject: message.subject, text: message.text, reply_to: staff && validEmail.test(staff) ? staff : undefined,
        }),
        signal: AbortSignal.timeout(8000),
      });
      sent = response.ok;
      await response.body?.cancel();
    } catch { /* The enquiry remains in the staff inbox. */ }
    await db.prepare('UPDATE inquiry_mail SET status = ? WHERE inquiry_id = ? AND kind = ?')
      .bind(sent ? 'sent' : 'failed', inquiry.id, message.kind).run();
  }));
}
