import type { SessionOptions } from 'iron-session';

/**
 * Session data shape stored in the encrypted cookie.
 * Extended in later phases as auth features are added.
 */
export interface SessionData {
  userId?: number;
  email?: string;
  isLoggedIn?: boolean;
}

/**
 * iron-session v8 configuration.
 * CRITICAL: SESSION_SECRET must be >= 32 characters or iron-session throws at runtime.
 * Usage: const session = await getIronSession<SessionData>(cookies(), sessionOptions);
 *
 * NOTE: iron-session v8 exports SessionOptions (not IronSessionOptions).
 */
export const sessionOptions: SessionOptions = {
  password: process.env.SESSION_SECRET!,
  cookieName: 'sps-session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
  },
};
