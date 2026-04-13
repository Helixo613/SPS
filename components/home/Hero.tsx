'use client';

import Link from 'next/link';
import { m, LazyMotion, domAnimation } from 'framer-motion';
import { ArrowRight, Play } from 'lucide-react';

const heroVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.2, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

export function Hero() {
  return (
    <LazyMotion features={domAnimation}>
      <section className="relative overflow-hidden pt-20 pb-24 px-4">
        {/* Background glow effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-secure/10 rounded-full blur-3xl" />
          <div className="absolute -top-20 -right-20 w-80 h-80 bg-brand-accent/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <m.div variants={heroVariants} initial="hidden" animate="visible">
            {/* Badge */}
            <m.div variants={itemVariants} className="mb-6">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-secure/10 border border-brand-secure/30 text-brand-secure text-sm font-medium">
                <span className="w-2 h-2 rounded-full bg-brand-secure animate-pulse" />
                Interactive Security Education
              </span>
            </m.div>

            {/* Title */}
            <m.h1
              variants={itemVariants}
              className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6"
            >
              <span className="gradient-text">Password Security</span>
              <br />
              <span className="text-white">Visualizer</span>
            </m.h1>

            {/* Subtitle */}
            <m.p
              variants={itemVariants}
              className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed"
            >
              Learn why <span className="text-brand-secure font-medium">bcrypt</span> keeps your passwords safe —
              through live demos, animations, and guided walkthroughs.
              No prior security knowledge required.
            </m.p>

            {/* CTAs */}
            <m.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link
                href="/demo"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-brand-secure hover:bg-brand-secure-dark text-white font-semibold rounded-xl transition-all hover:scale-105 hover:shadow-lg hover:shadow-brand-secure/25 group"
              >
                <Play className="h-5 w-5 group-hover:scale-110 transition-transform" />
                Start Guided Demo
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 hover:bg-white/15 text-white font-semibold rounded-xl border border-white/20 transition-all hover:scale-105"
              >
                Explore Freely
              </Link>
            </m.div>
          </m.div>
        </div>
      </section>
    </LazyMotion>
  );
}
