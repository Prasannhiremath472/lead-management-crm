// Minimal transactional e-mail sender (Resend REST API). Without RESEND_API_KEY it only logs,
// which keeps local development working without exposing links in production responses.
const config = require('../config');

async function sendMail({ to, subject, html, text }) {
  if (!config.mail.resendApiKey) {
    if (!config.isProduction) {
      console.log(`[mail:dev] to=${to} subject="${subject}"\n${text || html}`);
    } else {
      console.warn(`[mail] RESEND_API_KEY not configured; e-mail to ${to} was not sent`);
    }
    return false;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${config.mail.resendApiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: config.mail.from, to, subject, html, text }),
      signal: controller.signal,
    });
    if (!res.ok) {
      console.error(`[mail] provider responded ${res.status}`);
      return false;
    }
    return true;
  } catch (err) {
    console.error('[mail] send failed:', err.message);
    return false;
  } finally {
    clearTimeout(timer);
  }
}

module.exports = { sendMail };
