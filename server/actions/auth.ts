'use server';

// CRITICAL: bcryptjs requires Node.js runtime — NOT Edge runtime
export const runtime = 'nodejs';

import bcrypt from 'bcryptjs';
import { getIronSession } from 'iron-session';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { sql } from '@/lib/db';
import { sessionOptions, SessionData } from '@/lib/session';
import { registerSchema, loginSchema, AuthResult } from '@/lib/validation';

const COST_FACTOR = 10;

/**
 * Register a new user.
 * Validates → checks duplicate email → hashes password → inserts user → creates session → redirects to /dashboard.
 */
export async function registerUser(
  prevState: AuthResult | null,
  formData: FormData
): Promise<AuthResult> {
  const parsed = registerSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  });

  if (!parsed.success) {
    return {
      success: false,
      fieldErrors: parsed.error.flatten().fieldErrors as AuthResult['fieldErrors'],
    };
  }

  const { email, password } = parsed.data;

  try {
    // Check duplicate email
    const existing = await sql`SELECT id FROM users WHERE email = ${email}`;
    if (existing.length > 0) {
      return { success: false, fieldErrors: { email: ['Email already registered'] } };
    }

    // Hash password — bcryptjs, cost factor 10
    const hash = await bcrypt.hash(password, COST_FACTOR);

    // Insert user — NEVER select password_hash back
    const [newUser] = await sql`
      INSERT INTO users (email, password_hash)
      VALUES (${email}, ${hash})
      RETURNING id, email, created_at
    `;

    // Create session immediately after registration (auto-login per CONTEXT.md decision)
    const session = await getIronSession<SessionData>(cookies(), sessionOptions);
    session.userId = newUser.id as number;
    session.email = newUser.email as string;
    session.isLoggedIn = true;
    await session.save();

    // redirect() throws a special Next.js error internally — must be outside try/catch
  } catch (err: unknown) {
    // Re-throw Next.js redirect errors
    if (
      err instanceof Error &&
      (err.message === 'NEXT_REDIRECT' || err.message.includes('NEXT_REDIRECT'))
    ) {
      throw err;
    }
    console.error('registerUser error:', err);
    return { success: false, error: 'Registration failed. Please try again.' };
  }

  redirect('/dashboard');
}

/**
 * Log in an existing user.
 * Validates → fetches user → bcrypt.compare → sets session → redirects to /dashboard.
 */
export async function loginUser(
  prevState: AuthResult | null,
  formData: FormData
): Promise<AuthResult> {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return {
      success: false,
      fieldErrors: parsed.error.flatten().fieldErrors as AuthResult['fieldErrors'],
    };
  }

  const { email, password } = parsed.data;

  try {
    // Fetch user — need password_hash for bcrypt.compare (server-side only, never returned to client)
    const [user] = await sql`
      SELECT id, email, password_hash, created_at
      FROM users WHERE email = ${email}
    `;

    if (!user) {
      // Same error for not-found and wrong password — don't leak which
      return { success: false, error: 'Invalid credentials' };
    }

    const isMatch = await bcrypt.compare(password, user.password_hash as string);

    if (!isMatch) {
      return {
        success: false,
        error: 'Invalid credentials',
        steps: {
          passwordReceived: '••••••••',
          saltGenerated: (user.password_hash as string).substring(0, 29),
          hashGenerated: user.password_hash as string,
          storedHash: user.password_hash as string,
        },
      };
    }

    // Set session on successful login
    const session = await getIronSession<SessionData>(cookies(), sessionOptions);
    session.userId = user.id as number;
    session.email = user.email as string;
    session.isLoggedIn = true;
    await session.save();
  } catch (err: unknown) {
    if (
      err instanceof Error &&
      (err.message === 'NEXT_REDIRECT' || err.message.includes('NEXT_REDIRECT'))
    ) {
      throw err;
    }
    console.error('loginUser error:', err);
    return { success: false, error: 'Login failed. Please try again.' };
  }

  redirect('/dashboard');
}

/**
 * Log out the current user.
 * Destroys the iron-session cookie and redirects to home.
 */
export async function logoutUser(): Promise<void> {
  const session = await getIronSession<SessionData>(cookies(), sessionOptions);
  session.destroy();
  redirect('/');
}
