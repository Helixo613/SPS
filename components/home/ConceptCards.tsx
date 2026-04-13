'use client';

import { m, LazyMotion, domAnimation } from 'framer-motion';
import { ShieldX, Lock, Shield } from 'lucide-react';

const concepts = [
  {
    id: 'plaintext-dangerous',
    icon: ShieldX,
    iconColor: 'text-brand-insecure',
    iconBg: 'bg-brand-insecure/10',
    iconBorder: 'border-brand-insecure/30',
    accentColor: 'border-t-brand-insecure',
    title: 'Plaintext is Dangerous',
    description:
      'Storing passwords as plain text means a single database breach exposes every user\'s real password. Attackers can log in as any user and reuse credentials across other sites.',
    tag: 'Security Risk',
    tagColor: 'bg-brand-insecure/10 text-brand-insecure border-brand-insecure/30',
  },
  {
    id: 'hashing-oneway',
    icon: Lock,
    iconColor: 'text-brand-secure',
    iconBg: 'bg-brand-secure/10',
    iconBorder: 'border-brand-secure/30',
    accentColor: 'border-t-brand-secure',
    title: 'Hashing is One-Way Protection',
    description:
      'A hash function converts a password into a fixed-length string that cannot be reversed. Even if an attacker steals the database, they cannot recover the original passwords.',
    tag: 'Core Concept',
    tagColor: 'bg-brand-secure/10 text-brand-secure border-brand-secure/30',
  },
  {
    id: 'bcrypt-storage',
    icon: Shield,
    iconColor: 'text-brand-accent',
    iconBg: 'bg-brand-accent/10',
    iconBorder: 'border-brand-accent/30',
    accentColor: 'border-t-brand-accent',
    title: 'bcrypt is Built for Password Storage',
    description:
      'Unlike SHA-256, bcrypt is intentionally slow and includes a salt. Its cost factor makes brute-force attacks impractical, and the algorithm scales as hardware gets faster.',
    tag: 'Best Practice',
    tagColor: 'bg-brand-accent/10 text-brand-accent border-brand-accent/30',
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

export function ConceptCards() {
  return (
    <LazyMotion features={domAnimation}>
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Section header */}
          <div className="text-center mb-12">
            <p className="text-slate-500 text-sm font-medium uppercase tracking-widest mb-2">
              Core Concepts
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white">
              Why Does This Matter?
            </h2>
            <p className="mt-4 text-slate-400 max-w-xl mx-auto">
              Understanding these three concepts will change how you think about authentication security.
            </p>
          </div>

          {/* Cards */}
          <m.div
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
          >
            {concepts.map((concept) => (
              <m.article
                key={concept.id}
                variants={cardVariants}
                className={`glass-card border border-white/10 border-t-2 ${concept.accentColor} p-6 hover:border-white/20 transition-all hover:-translate-y-1 hover:shadow-xl group`}
              >
                {/* Icon */}
                <div className={`inline-flex p-3 rounded-xl ${concept.iconBg} border ${concept.iconBorder} mb-4 group-hover:scale-110 transition-transform`}>
                  <concept.icon className={`h-7 w-7 ${concept.iconColor}`} />
                </div>

                {/* Tag */}
                <div className="mb-3">
                  <span className={`inline-block px-2.5 py-0.5 text-xs font-medium rounded-full border ${concept.tagColor}`}>
                    {concept.tag}
                  </span>
                </div>

                {/* Content */}
                <h3 className="text-lg font-bold text-white mb-3">{concept.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{concept.description}</p>
              </m.article>
            ))}
          </m.div>
        </div>
      </section>
    </LazyMotion>
  );
}
