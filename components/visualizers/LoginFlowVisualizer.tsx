'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Database, GitCompare, CheckCircle2, XCircle } from 'lucide-react';

export type LoginVisualizerState = 'idle' | 'animating' | 'success' | 'failure';

interface LoginFlowVisualizerProps {
  state: LoginVisualizerState;
  currentStep?: number;
  storedHashPrefix?: string;
}

const STEPS = [
  {
    icon: Lock,
    title: 'Password entered',
    description: 'Your plaintext password — only exists in memory for milliseconds',
    color: 'text-slate-400',
    bg: 'bg-slate-700/40',
    border: 'border-slate-600/50',
  },
  {
    icon: Database,
    title: 'Stored hash retrieved',
    description: 'The hash stored during registration is loaded from the database',
    color: 'text-brand-accent',
    bg: 'bg-brand-accent/10',
    border: 'border-brand-accent/30',
  },
  {
    icon: GitCompare,
    title: 'bcrypt.compare()',
    description: 'No decryption. bcrypt re-hashes your input and compares results',
    color: 'text-yellow-400',
    bg: 'bg-yellow-400/10',
    border: 'border-yellow-400/30',
  },
];

export function LoginFlowVisualizer({ state, currentStep = 0, storedHashPrefix }: LoginFlowVisualizerProps) {
  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="mb-2">
        <h2 className="text-lg font-semibold text-white">How login verification works</h2>
        <p className="text-slate-400 text-sm mt-1">
          bcrypt doesn&apos;t decrypt — it re-hashes and compares.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {/* Idle */}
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
            <div className="flex items-start gap-3 p-3 rounded-lg border bg-slate-700/40 border-slate-600/50 opacity-40">
              <CheckCircle2 className="h-4 w-4 mt-0.5 flex-shrink-0 text-slate-400" />
              <p className="text-sm font-medium text-slate-400">Result: match or reject</p>
            </div>
          </motion.div>
        )}

        {/* Animating */}
        {state === 'animating' && (
          <motion.div key="animating" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
            {STEPS.map((step, i) => (
              <motion.div
                key={i}
                animate={i <= currentStep ? { opacity: 1 } : { opacity: 0.25 }}
                initial={{ opacity: 0.25 }}
                transition={{ duration: 0.4 }}
                className={`flex items-start gap-3 p-3 rounded-lg border ${
                  i <= currentStep ? `${step.bg} ${step.border}` : 'bg-white/5 border-white/10'
                }`}
              >
                <step.icon
                  className={`h-4 w-4 mt-0.5 flex-shrink-0 ${i <= currentStep ? step.color : 'text-slate-600'} ${
                    i === currentStep && i === 2 ? 'animate-spin' : ''
                  }`}
                />
                <div>
                  <p className={`text-sm font-medium ${i <= currentStep ? step.color : 'text-slate-600'}`}>{step.title}</p>
                  {i <= currentStep && <p className="text-xs text-slate-400 mt-0.5">{step.description}</p>}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Success */}
        {state === 'success' && (
          <motion.div key="success" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }} className="space-y-3">
            {STEPS.map((step, i) => (
              <div key={i} className={`flex items-start gap-3 p-3 rounded-lg border ${step.bg} ${step.border}`}>
                <step.icon className={`h-4 w-4 mt-0.5 flex-shrink-0 ${step.color}`} />
                <p className={`text-sm font-medium ${step.color}`}>{step.title}</p>
              </div>
            ))}
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              className="flex items-center gap-3 p-4 rounded-lg border bg-brand-secure/15 border-brand-secure/40"
            >
              <CheckCircle2 className="h-6 w-6 text-brand-secure flex-shrink-0" />
              <div>
                <p className="text-sm font-bold text-brand-secure">Match — session created</p>
                <p className="text-xs text-slate-400 mt-0.5">No decryption. No plaintext comparison. Secure mathematical verification.</p>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Failure */}
        {state === 'failure' && (
          <motion.div key="failure" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }} className="space-y-3">
            {STEPS.map((step, i) => (
              <div key={i} className={`flex items-start gap-3 p-3 rounded-lg border ${step.bg} ${step.border}`}>
                <step.icon className={`h-4 w-4 mt-0.5 flex-shrink-0 ${step.color}`} />
                <p className={`text-sm font-medium ${step.color}`}>{step.title}</p>
              </div>
            ))}
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              className="flex items-center gap-3 p-4 rounded-lg border bg-brand-insecure/15 border-brand-insecure/40"
            >
              <XCircle className="h-6 w-6 text-brand-insecure flex-shrink-0" />
              <div>
                <p className="text-sm font-bold text-brand-insecure">No match — rejected</p>
                {storedHashPrefix && <p className="text-xs text-slate-400 mt-0.5 font-mono">Salt: {storedHashPrefix}</p>}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
