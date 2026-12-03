import { OAuth2Client } from 'google-auth-library';
import { env } from '../config/env';
import { AppError } from './AppError';

/**
 * The subset of Google identity claims this application needs.
 * Nothing else from the Google account is requested or stored.
 */
export interface GoogleProfile {
  /** Google's stable unique identifier for the account (`sub` claim). */
  sub: string;
  /** Lower-cased email address. */
  email: string;
  /** Google says whether it has verified ownership of this email. */
  emailVerified: boolean;
  name?: string;
  picture?: string;
}

let client: OAuth2Client | null = null;

export function isGoogleConfigured(): boolean {
  return Boolean(env.GOOGLE_CLIENT_ID);
}

function getClient(): OAuth2Client {
  if (!env.GOOGLE_CLIENT_ID) {
    throw new AppError(503, 'Google sign-in is not configured on this server', 'GOOGLE_NOT_CONFIGURED');
  }
  if (!client) client = new OAuth2Client(env.GOOGLE_CLIENT_ID);
  return client;
}

/**
 * Verifies a Google ID token (JWT) with Google's official library.
 *
 * Checks performed by verifyIdToken:
 *  - RS256 signature against Google's published keys
 *  - `aud` matches our client ID (never accept a token minted for another app)
 *  - `iss` is accounts.google.com / https://accounts.google.com
 *  - token has not expired
 *
 * The frontend-supplied email/name are never trusted — only the verified claims.
 */
export async function verifyGoogleIdToken(idToken: string): Promise<GoogleProfile> {
  const oauthClient = getClient();

  let payload;
  try {
    const ticket = await oauthClient.verifyIdToken({
      idToken,
      audience: env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch {
    throw new AppError(401, 'Invalid or expired Google token', 'INVALID_GOOGLE_TOKEN');
  }

  if (!payload?.sub || !payload.email) {
    throw new AppError(401, 'Google token is missing required claims', 'INVALID_GOOGLE_TOKEN');
  }

  return {
    sub: payload.sub,
    email: payload.email.toLowerCase(),
    emailVerified: payload.email_verified === true,
    name: payload.name,
    picture: payload.picture,
  };
}
