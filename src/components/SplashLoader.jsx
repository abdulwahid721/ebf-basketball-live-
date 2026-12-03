import React from 'react';

export default function SplashLoader({ visible, logoUrl, title, subtitle }) {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-white/95 dark:bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center p-6 animate-fadeIn">
      <div className="relative flex items-center justify-center">
        {/* Spinning Outer Ring */}
        <div className="w-28 h-28 rounded-full border-4 border-slate-200 dark:border-slate-800 border-t-amber-500 border-r-blue-600 animate-spin" />
        {/* Official EBF Logo Center */}
        <div className="absolute w-[88px] h-[88px] rounded-full bg-white border-2 border-slate-200 dark:border-slate-700 overflow-hidden shadow-lg flex items-center justify-center">
          <img
            src={logoUrl || '/ebf-logo.jpg'}
            alt="EBF Basketball Official Logo"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className="mt-5 text-center">
        <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
          {title || 'EBF BASKETBALL'}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
          {subtitle || 'Ethiopian Basketball Federation'}
        </div>
      </div>
    </div>
  );
}
