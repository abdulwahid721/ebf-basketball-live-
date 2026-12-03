import React from 'react';
import { Code2, Mail, Globe, Layers, ShieldCheck, Cpu } from 'lucide-react';

export default function DeveloperView({ t }) {
  const techStack = [
    'React 18',
    'Vite',
    'Tailwind CSS',
    'Supabase Realtime & Auth',
    'PostgreSQL',
    'Vercel Edge',
  ];

  return (
    <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto">
      {/* NBA-Style Developer Hero Card */}
      <div className="bg-gradient-to-br from-[#05080f] via-[#0d1b3e] to-[#1D428A] rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-56 h-56 bg-[#C8102E]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0 shadow-lg">
            <Code2 className="w-9 h-9 text-amber-400" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#C8102E] text-white text-[10px] font-black uppercase tracking-widest mb-2">
              <span>EBF Live Platform</span>
            </div>
            <h2 className="font-nba text-2xl sm:text-4xl font-extrabold tracking-wider uppercase">
              {t.developerTitle || 'Developer Information'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              {t.developerSubtitle || 'Built for Ethiopian Basketball Federation — Real-time Standings, Live Scores, Rosters & News'}
            </p>
          </div>
        </div>
      </div>

      {/* Developer Profile & Contact */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400">
            <ShieldCheck className="w-4 h-4 text-[#1D428A] dark:text-blue-400" />
            <span>Lead Developer</span>
          </div>

          <div>
            <h3 className="font-nba text-2xl font-extrabold text-slate-900 dark:text-white uppercase tracking-wide">
              Abdulwahid
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-[#1D428A] dark:text-blue-400 mt-0.5">
              Full-Stack &amp; Sports Tech Developer
            </p>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
              Designed and engineered the EBF Basketball Live web application with real-time Supabase synchronization, automated standings calculation, bilingual English/Amharic support, and an NBA-grade broadcast interface.
            </p>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs font-semibold">
            <a
              href="https://github.com/abdulwahid721"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:text-[#1D428A] dark:hover:text-blue-400 transition-colors"
            >
              <Globe className="w-4 h-4 text-[#C8102E]" />
              <span>github.com/abdulwahid721</span>
            </a>
            <a
              href="mailto:abdulwahid721@gmail.com"
              className="flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:text-[#1D428A] dark:hover:text-blue-400 transition-colors"
            >
              <Mail className="w-4 h-4 text-[#1D428A] dark:text-blue-400" />
              <span>abdulwahid721@gmail.com</span>
            </a>
          </div>
        </div>

        {/* Tech Stack & Architecture */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400">
            <Cpu className="w-4 h-4 text-[#C8102E]" />
            <span>Architecture &amp; Tech Stack</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {techStack.map((tech) => (
              <span
                key={tech}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold border border-slate-200 dark:border-slate-700"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-2 font-semibold">
              <Layers className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Real-time live score broadcast &amp; 6s cloud sync</span>
            </div>
            <div className="flex items-center gap-2 font-semibold">
              <ShieldCheck className="w-4 h-4 text-blue-500 shrink-0" />
              <span>Role-protected Admin Scorekeeper &amp; Media Desk</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
