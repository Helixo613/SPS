import { getIronSession } from 'iron-session';
import { cookies } from 'next/headers';
import { sessionOptions, SessionData } from '@/lib/session';

/**
 * Get the current user's session.
 * Use this in Server Components and Server Actions.
 * For middleware, pass request.cookies directly to getIronSession — do NOT use this helper.
 */
export async function getSession() {
  return getIronSession<SessionData>(cookies(), sessionOptions);
}

/**
 * Get session and assert user is authenticated.
 * Returns the session data fields if logged in, null otherwise.
 */
export async function getAuthenticatedSession(): Promise<SessionData | null> {
  const session = await getSession();
  if (!session.isLoggedIn || !session.userId) return null;
  return {
    userId: session.userId,
    email: session.email,
    isLoggedIn: session.isLoggedIn,
  };
}
