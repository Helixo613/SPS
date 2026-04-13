'use client';

import { m, LazyMotion, domAnimation } from 'framer-motion';
import { KeyRound, Server, Database, ArrowRight } from 'lucide-react';

const steps = [
  {
    id: 1,
    icon: KeyRound,
    title: 'Enter Password',
    description: 'User submits their plaintext password via a secure form',
    color: 'text-slate-300',
    bg: 'bg-slate-700/50',
    border: 'border-slate-600/50',
  },
  {
    id: 2,
    icon: Server,
    title: 'Hash on Server',
    description: 'bcrypt transforms the password into a 60-character hash — irreversibly',
    color: 'text-brand-secure',
    bg: 'bg-brand-secure/10',
    border: 'border-brand-secure/30',
  },
  {
    id: 3,
    icon: Database,
    title: 'Store Hash in DB',
    description: 'Only the hash is stored — the plaintext password never touches the database',
    color: 'text-brand-accent',
    bg: 'bg-brand-accent/10',
    border: 'border-brand-accent/30',
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.3 } },
};

const stepVariants = {
  hidden: { opacity: 0, scale: 0.85, y: 20 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

export function FlowStrip() {
  return (
    <LazyMotion features={domAnimation}>
      <section className="py-16 px-4 bg-white/[0.02] border-y border-white/5">
        <div className="max-w-5xl mx-auto">
          {/* Section header */}
          <div className="text-center mb-12">
            <p className="text-slate-500 text-sm font-medium uppercase tracking-widest mb-2">
              How It Works
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              The Password Lifecycle
            </h2>
          </div>

          {/* Steps */}
          <m.div
            className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
          >
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center gap-4 md:contents">
                <m.div
                  variants={stepVariants}
                  className={`glass-card p-6 border ${step.border} ${step.bg} text-center flex-1`}
                >
                  <div className="flex justify-center mb-4">
                    <div className={`p-3 rounded-xl ${step.bg} border ${step.border}`}>
                      <step.icon className={`h-8 w-8 ${step.color}`} />
                    </div>
                  </div>
                  <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">
                    Step {step.id}
                  </div>
                  <h3 className={`text-lg font-bold ${step.color} mb-2`}>{step.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{step.description}</p>
                </m.div>

                {/* Arrow between steps (desktop only) */}
                {index < steps.length - 1 && (
                  <m.div
                    variants={stepVariants}
                    className="hidden md:flex justify-center"
                  >
                    <ArrowRight className="h-6 w-6 text-slate-600" />
                  </m.div>
                )}
              </div>
            ))}
          </m.div>
        </div>
      </section>
    </LazyMotion>
  );
}
