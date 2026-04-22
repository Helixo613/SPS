'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Lock, ArrowRight, Zap, ShieldCheck, CheckCircle2, Database } from 'lucide-react';
import { HashPreviewBox } from './HashPreviewBox';

export type RegisterVisualizerState = 'idle' | 'animating' | 'success' | 'error';

interface RegisterFlowVisualizerProps {
  state: RegisterVisualizerState;
  hash?: string;
  currentStep?: number;
}

const STEPS = [
  {
    icon: Lock,
    title: 'Password received',
    value: '••••••••',
    color: 'text-slate-400',
    bg: 'bg-slate-700/40',
    border: 'border-slate-600/50',
    description: 'Your plaintext password — lives in memory for milliseconds',
  },
  {
    icon: ArrowRight,
    title: 'Sent to bcrypt',
    value: 'bcrypt.hash(password, 10)',
    color: 'text-brand-accent',
    bg: 'bg-brand-accent/10',
    border: 'border-brand-accent/30',
    description: 'bcrypt receives the password and cost factor 10',
  },
  {
    icon: Zap,
    title: 'Hashing in progress…',
    value: 'Computing 2¹⁰ rounds',
    color: 'text-yellow-400',
    bg: 'bg-yellow-400/10',
    border: 'border-yellow-400/30',
    description: 'Salt generated + 1024 iterations — slow by design',
  },
  {
    icon: ShieldCheck,
    title: 'Hash generated',
    value: '$2b$10$…',
    color: 'text-brand-secure',
    bg: 'bg-brand-secure/10',
    border: 'border-brand-secure/30',
    description: 'The hash (not your password) is stored in the database',
  },
];

const SUCCESS_STEPS = [
  { icon: Lock, label: 'Password received on server', color: 'text-slate-400' },
  { icon: Zap, label: 'bcrypt salt generated', color: 'text-brand-accent' },
  { icon: ShieldCheck, label: 'Hash computed (cost factor 10)', color: 'text-brand-secure' },
  { icon: Database, label: 'Hash stored — plaintext discarded', color: 'text-brand-secure' },
];

export function RegisterFlowVisualizer({
  state,
  hash,
  currentStep = 0,
}: RegisterFlowVisualizerProps) {
  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="mb-2">
        <h2 className="text-lg font-semibold text-white">What happens on the server?</h2>
        <p className="text-slate-400 text-sm mt-1">
          {state === 'success'
            ? 'Your password was securely hashed and stored.'
            : 'Watch your password get protected in real time.'}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {/* Idle — all steps greyed */}
        {state === 'idle' && (
          <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
            {STEPS.map((step, i) => (
              <div key={i} className={`flex items-start gap-3 p-3 rounded-lg border ${step.bg} ${step.border} opacity-40`}>
                <step.icon className={`h-4 w-4 mt-0.5 flex-shrink-0 ${step.color}`} />
                <div>
                  <p className={`text-sm font-medium ${step.color}`}>{step.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{step.description}</p>
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {/* Animating — steps light up sequentially */}
        {state === 'animating' && (
          <motion.div key="animating" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
            {STEPS.map((step, i) => (
              <motion.div
                key={i}
                animate={i <= currentStep ? { opacity: 1, x: 0 } : { opacity: 0.25, x: 0 }}
                initial={{ opacity: 0.25 }}
                transition={{ duration: 0.4 }}
                className={`flex items-start gap-3 p-3 rounded-lg border ${
                  i <= currentStep ? `${step.bg} ${step.border}` : 'bg-white/5 border-white/10'
                }`}
              >
                <step.icon
                  className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                    i <= currentStep ? step.color : 'text-slate-600'
                  } ${i === currentStep && i === 2 ? 'animate-pulse' : ''}`}
                />
                <div>
                  <p className={`text-sm font-medium ${i <= currentStep ? step.color : 'text-slate-600'}`}>
                    {step.title}
                  </p>
                  {i <= currentStep && <p className="text-xs text-slate-400 mt-0.5">{step.description}</p>}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Success — summary card + actual hash */}
        {state === 'success' && (
          <motion.div key="success" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="space-y-4">
            <div className="space-y-2">
              {SUCCESS_STEPS.map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-3 p-2.5 rounded-lg bg-brand-secure/10 border border-brand-secure/20"
                >
                  <CheckCircle2 className="h-4 w-4 text-brand-secure flex-shrink-0" />
                  <step.icon className={`h-4 w-4 flex-shrink-0 ${step.color}`} />
                  <p className="text-sm text-slate-300">{step.label}</p>
                </motion.div>
              ))}
            </div>
            {hash && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
                <p className="text-xs text-slate-500 mb-1.5 font-medium uppercase tracking-wider">
                  Stored hash (never your password):
                </p>
                <HashPreviewBox hash={hash} animate />
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
