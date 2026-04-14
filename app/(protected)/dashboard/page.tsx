import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { ShieldCheck, LogOut, Lock, Zap, Database, CheckCircle2 } from 'lucide-react';
import { getSession } from '@/lib/auth';
import { logoutUser } from '@/server/actions/auth';

export const runtime = 'nodejs';

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'Your secure session dashboard — see how your password was protected',
};

const SECURITY_STEPS = [
  {
    step: 1,
    icon: Lock,
    label: 'Password Received',
    value: '••••••••',
    note: 'Your plaintext password — never logged, never stored',
    color: 'text-slate-400',
    bg: 'bg-slate-700/30',
    border: 'border-slate-700/50',
  },
  {
    step: 2,
    icon: Zap,
    label: 'Salt Generated',
    value: '$2b$10$[22 unique random chars]',
    note: 'Unique per password — makes rainbow tables useless',
    color: 'text-brand-accent',
    bg: 'bg-brand-accent/10',
    border: 'border-brand-accent/20',
  },
  {
    step: 3,
    icon: ShieldCheck,
    label: 'Hash Computed',
    value: '$2b$10$[60-char bcrypt hash]',
    note: 'bcrypt, cost factor 10 — computationally expensive by design',
    color: 'text-brand-secure',
    bg: 'bg-brand-secure/10',
    border: 'border-brand-secure/20',
  },
  {
    step: 4,
    icon: Database,
    label: 'Stored in Database',
    value: 'Hash only — plaintext discarded immediately',
    note: 'Even if your DB is breached, attackers get only hashes',
    color: 'text-brand-secure',
    bg: 'bg-brand-secure/10',
    border: 'border-brand-secure/20',
  },
] as const;

export default async function DashboardPage() {
  const session = await getSession();

  if (!session.isLoggedIn || !session.email) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-secure/20 border border-brand-secure/30 text-brand-secure text-xs font-semibold">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Active Session
              </span>
            </div>
            <h1 className="text-2xl font-bold text-white">
              Welcome back,{' '}
              <span className="text-brand-secure">{session.email}</span>
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              You&apos;re securely authenticated. Here&apos;s how your password was protected.
            </p>
          </div>

          {/* Logout form */}
          <form action={logoutUser} className="flex-shrink-0">
            <button
              type="submit"
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white text-sm transition-all"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </form>
        </div>

        {/* Security Recap Card */}
        <div className="glass-card border border-white/10 p-6">
          <h2 className="text-lg font-semibold text-white mb-1">
            How your password was handled
          </h2>
          <p className="text-slate-400 text-sm mb-6">
            The exact 4-step process that ran on our server when you registered.
          </p>

          <div className="space-y-3">
            {SECURITY_STEPS.map((step) => (
              <div
                key={step.step}
                className={`flex items-start gap-4 p-4 rounded-xl ${step.bg} border ${step.border}`}
              >
                <div className="flex flex-col items-center gap-1 flex-shrink-0">
                  <span className={`text-xs font-bold ${step.color} opacity-60`}>{step.step}</span>
                  <step.icon className={`h-5 w-5 ${step.color}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`text-sm font-semibold ${step.color}`}>{step.label}</p>
                  <p className="text-white font-mono text-xs mt-0.5 break-all">{step.value}</p>
                  <p className="text-slate-500 text-xs mt-1">{step.note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Educational disclaimer */}
        <div className="glass-card border border-brand-accent/20 bg-brand-accent/5 p-4">
          <p className="text-xs text-slate-400 leading-relaxed">
            <span className="font-semibold text-brand-accent">Educational note: </span>
            This dashboard is a teaching demo. In a real app, you&apos;d redirect to your
            main content after login. The security recap above shows exactly what happened
            server-side — your password never touched the database, only its bcrypt hash did.
          </p>
        </div>
      </div>
    </div>
  );
}
