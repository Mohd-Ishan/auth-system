const fs = require('fs');
const path = require('path');
const transporter = require('../config/mailer');
const env = require('../config/env');

const APP_NAME = env.smtp.fromName;

/**
 * Loads an HTML template file and replaces {{placeholders}} with real values.
 */
function renderTemplate(templateName, variables = {}) {
  const templatePath = path.join(__dirname, '..', 'emails', 'templates', templateName);
  let html = fs.readFileSync(templatePath, 'utf-8');

  const allVars = { appName: APP_NAME, year: new Date().getFullYear(), ...variables };

  Object.entries(allVars).forEach(([key, value]) => {
    const pattern = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
    html = html.replace(pattern, String(value));
  });

  return html;
}

async function sendMail({ to, subject, html }) {
  return transporter.sendMail({
    from: `"${env.smtp.fromName}" <${env.smtp.fromAddress}>`,
    to,
    subject,
    html,
  });
}

async function sendVerificationEmail(user, rawToken) {
  const verifyUrl = `${env.clientUrl}/verify-email/${rawToken}`;
  const html = renderTemplate('verifyEmail.html', {
    name: user.name,
    verifyUrl,
    expiresInHours: Math.round(env.tokens.emailVerificationExpiresInMs / (60 * 60 * 1000)),
  });

  return sendMail({
    to: user.email,
    subject: `Verify your email for ${APP_NAME}`,
    html,
  });
}

async function sendPasswordResetEmail(user, rawToken) {
  const resetUrl = `${env.clientUrl}/reset-password/${rawToken}`;
  const html = renderTemplate('resetPassword.html', {
    name: user.name,
    resetUrl,
    expiresInMinutes: Math.round(env.tokens.passwordResetExpiresInMs / (60 * 1000)),
  });

  return sendMail({
    to: user.email,
    subject: `Reset your password for ${APP_NAME}`,
    html,
  });
}

async function sendWelcomeEmail(user) {
  const loginUrl = `${env.clientUrl}/login`;
  const html = renderTemplate('welcome.html', {
    name: user.name,
    loginUrl,
  });

  return sendMail({
    to: user.email,
    subject: `Welcome to ${APP_NAME}!`,
    html,
  });
}

module.exports = { sendVerificationEmail, sendPasswordResetEmail, sendWelcomeEmail };
