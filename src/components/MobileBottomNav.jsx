import React from 'react';
import { Trophy, Activity, Users, SlidersHorizontal, Newspaper, Code2, ArrowLeftRight } from 'lucide-react';

export default function MobileBottomNav({
  activeTab,
  setActiveTab,
  t,
  isLiveMatchActive,
  isAdmin,
  onOpenScorekeeper,
}) {
  const navItems = [
    { id: 'standings', label: t.standings, icon: Trophy },
    { id: 'matches', label: t.matches, icon: Activity, hasLiveDot: isLiveMatchActive },
    { id: 'lineups', label: t.lineups || 'Lineups', icon: ArrowLeftRight },
    { id: 'rosters', label: t.rostersShort, icon: Users },
    { id: 'news', label: t.news || 'News', icon: Newspaper },
    { id: 'developer', label: t.developerShort || 'Dev', icon: Code2 },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-[#05080f]/95 backdrop-blur-xl border-t border-slate-800 shadow-[0_-4px_20px_rgba(0,0,0,0.3)] pb-[env(safe-area-inset-bottom)] text-white"
    >
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex-1 flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors relative active:scale-95 ${
                isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5] text-[#ff3b5c]' : 'stroke-2'}`} />
                {item.hasLiveDot && (
                  <span className="absolute -top-0.5 -right-1.5 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ff3b5c] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#ff3b5c]"></span>
                  </span>
                )}
              </div>
              <span className={`text-[11px] mt-1 tracking-tight ${isActive ? 'font-extrabold text-white' : 'font-semibold'}`}>
                {item.label}
              </span>
              {isActive && (
                <span className="absolute top-0 w-8 h-0.5 rounded-full bg-[#C8102E]"></span>
              )}
            </button>
          );
        })}

        {isAdmin && (
          <button
            onClick={onOpenScorekeeper}
            className="flex-1 flex flex-col items-center justify-center py-1.5 rounded-xl text-blue-600 dark:text-blue-400 active:scale-95"
          >
            <SlidersHorizontal className="w-5 h-5 stroke-[2.2]" />
            <span className="text-[11px] mt-1 font-extrabold tracking-tight">{t.admin}</span>
          </button>
        )}
      </div>
    </nav>
  );
}
