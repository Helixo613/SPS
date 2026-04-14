import type { Metadata } from 'next';
import { ShieldCheck, Hash, XCircle } from 'lucide-react';
import { LoginForm } from '@/components/auth/LoginForm';

export const runtime = 'nodejs';

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to the Password Security Visualizer to explore bcrypt hashing',
};

export default function LoginPage() {
  return (
    <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">
      {/* Left: Login Form */}
      <div className="glass-card border border-white/10 p-8">
        <LoginForm />
      </div>

      {/* Right: Placeholder — Phase 3 adds live comparison visualizer */}
      <div className="hidden lg:flex flex-col glass-card border border-white/10 p-8 min-h-[400px]">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-white">How login verification works</h2>
          <p className="text-slate-400 text-sm mt-1">
            bcrypt doesn&apos;t decrypt — it re-hashes and compares.
          </p>
        </div>

        <div className="space-y-4 flex-1">
          {([
            { icon: Hash, label: 'Your input password is hashed with stored salt', color: 'text-brand-accent', bg: 'bg-brand-accent/10' },
            { icon: ShieldCheck, label: 'Result is compared to stored hash', color: 'text-brand-secure', bg: 'bg-brand-secure/10' },
            { icon: XCircle, label: 'No match? Same error regardless of reason', color: 'text-brand-insecure', bg: 'bg-brand-insecure/10' },
          ] as const).map((step, i) => (
            <div key={i} className={`flex items-start gap-3 p-3 rounded-lg ${step.bg}`}>
              <step.icon className={`h-5 w-5 mt-0.5 flex-shrink-0 ${step.color}`} />
              <p className="text-sm text-slate-400">{step.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-white/10">
          <p className="text-xs text-slate-600 text-center">
            Live comparison visualizer coming in Phase 3
          </p>
        </div>
      </div>
    </div>
  );
}
