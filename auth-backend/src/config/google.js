const { OAuth2Client } = require('google-auth-library');
const env = require('./env');

/**
 * Single shared Google OAuth2 client instance.
 * Used both for:
 *  - Verifying ID tokens sent from a frontend/mobile Google Sign-In flow
 *  - The server-side authorization code exchange (redirect flow)
 */
const googleClient = new OAuth2Client(
  env.google.clientId,
  env.google.clientSecret,
  env.google.callbackUrl
);

/**
 * Verifies a Google ID token (sent by frontend after Google Sign-In)
 * and returns the decoded payload (sub, email, name, picture, email_verified).
 */
async function verifyGoogleIdToken(idToken) {
  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: env.google.clientId,
  });
  return ticket.getPayload();
}

/**
 * Builds the Google consent screen URL for the server-side redirect flow.
 */
function getGoogleAuthUrl() {
  return googleClient.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: [
      'https://www.googleapis.com/auth/userinfo.profile',
      'https://www.googleapis.com/auth/userinfo.email',
    ],
  });
}

/**
 * Exchanges an authorization code (from the redirect flow) for tokens,
 * then fetches and returns the Google user profile.
 */
async function getGoogleProfileFromCode(code) {
  const { tokens } = await googleClient.getToken(code);
  const ticket = await googleClient.verifyIdToken({
    idToken: tokens.id_token,
    audience: env.google.clientId,
  });
  return ticket.getPayload();
}

module.exports = {
  googleClient,
  verifyGoogleIdToken,
  getGoogleAuthUrl,
  getGoogleProfileFromCode,
};
