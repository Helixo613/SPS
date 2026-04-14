import type { Metadata } from 'next';
import { Shield, Lock, Zap } from 'lucide-react';
import { RegisterForm } from '@/components/auth/RegisterForm';

export const runtime = 'nodejs';

export const metadata: Metadata = {
  title: 'Create Account',
  description: 'Register to start exploring secure password storage with bcrypt',
};

export default function RegisterPage() {
  return (
    <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">
      {/* Left: Registration Form */}
      <div className="glass-card border border-white/10 p-8">
        <RegisterForm />
      </div>

      {/* Right: Placeholder — Phase 3 fills this with live hash visualizer */}
      <div className="hidden lg:flex flex-col glass-card border border-white/10 p-8 min-h-[500px]">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-white">What happens next?</h2>
          <p className="text-slate-400 text-sm mt-1">
            Watch your password get hashed in real time as you register.
          </p>
        </div>

        <div className="space-y-4 flex-1">
          {([
            { icon: Lock, label: 'Your password is received by the server', color: 'text-slate-400', bg: 'bg-slate-700/30' },
            { icon: Zap, label: 'bcrypt generates a unique salt', color: 'text-brand-secure', bg: 'bg-brand-secure/10' },
            { icon: Shield, label: 'Hash computed — your password is never stored', color: 'text-brand-accent', bg: 'bg-brand-accent/10' },
          ] as const).map((step, i) => (
            <div key={i} className={`flex items-start gap-3 p-3 rounded-lg ${step.bg}`}>
              <step.icon className={`h-5 w-5 mt-0.5 flex-shrink-0 ${step.color}`} />
              <p className="text-sm text-slate-400">{step.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-white/10">
          <p className="text-xs text-slate-600 text-center">Live visualizer coming in Phase 3</p>
        </div>
      </div>
    </div>
  );
}
