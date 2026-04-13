import Link from 'next/link';
import { Shield, Github } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-brand-neutral-dark/80 backdrop-blur-sm mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-brand-secure" />
            <span className="text-slate-300 font-medium">PassViz</span>
          </div>

          {/* Educational Disclaimer — REQUIRED (FOUND-05) */}
          <p className="text-center text-sm text-slate-500 max-w-md">
            ⚠️ This is a teaching/demo app — not enterprise security infrastructure.
            Never use this code in production.
          </p>

          {/* Links */}
          <div className="flex items-center gap-4 text-sm text-slate-400">
            <Link
              href="https://github.com"
              className="flex items-center gap-1 hover:text-white transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Github className="h-4 w-4" />
              GitHub
            </Link>
            <Link href="/learn/concepts" className="hover:text-white transition-colors">
              Learn
            </Link>
            <Link href="/demo" className="hover:text-white transition-colors">
              Demo
            </Link>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-6 pt-4 border-t border-white/5 text-center text-xs text-slate-600">
          © {new Date().getFullYear()} Password Security Visualizer — Educational Use Only
        </div>
      </div>
    </footer>
  );
}
