const nodemailer = require('nodemailer');
const env = require('./env');

const transporter = nodemailer.createTransport({
  host: env.smtp.host,
  port: env.smtp.port,
  secure: env.smtp.secure, // true for 465, false for other ports (STARTTLS)
  auth: {
    user: env.smtp.user,
    pass: env.smtp.pass,
  },
});

// Verify SMTP connection on boot (non-fatal — logs a warning only).
transporter.verify((err) => {
  if (err) {
    // eslint-disable-next-line no-console
    console.warn('[mailer] SMTP connection could not be verified:', err.message);
  } else {
    // eslint-disable-next-line no-console
    console.log('[mailer] SMTP transporter ready');
  }
});

module.exports = transporter;
