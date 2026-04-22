'use client';

import { motion } from 'framer-motion';

interface HashPreviewBoxProps {
  hash: string;
  animate?: boolean;
}

export function HashPreviewBox({ hash, animate = true }: HashPreviewBoxProps) {
  return (
    <div className="bg-black/40 border border-brand-secure/30 rounded-lg p-3 font-mono text-xs text-brand-secure break-all leading-relaxed">
      {animate ? (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          {hash}
        </motion.span>
      ) : (
        <span>{hash}</span>
      )}
    </div>
  );
}
