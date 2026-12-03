import React from 'react';
import { Activity, Database, Users, LogOut, Sun, Moon, Languages, RefreshCw, Newspaper } from 'lucide-react';

export default function Header({
  activeTab,
  setActiveTab,
  brand,
  t,
  lang,
  onToggleLang,
  isDark,
  onToggleDark,
  onRefresh,
  isAdmin,
  onLogoutAdmin,
  onOpenScorekeeper,
  onOpenDatabaseSettings,
  isLiveMatchActive,
  isDatabaseConnected,
}) {
  const navTitle =
    lang === 'am' && brand?.navTitle === 'EBF BASKETBALL'
      ? t.navTitleDefault
      : brand?.navTitle || t.navTitleDefault;
  const subtitle =
    lang === 'am' && brand?.subtitle === 'Ethiopian Basketball Federation'
      ? t.leagueSubtitleDefault
      : brand?.subtitle || t.leagueSubtitleDefault;

  return (
    <header className="bg-white/85 dark:bg-slate-950/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 sticky top-0 z-40 shadow-sm pt-[env(safe-area-inset-top)] transition-colors">
      <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500" />
      <div className="max-w-6xl mx-auto px-3 sm:px-6 flex items-center justify-between h-14 sm:h-16 gap-2">
        
        {/* Brand / Logo & Navigation */}
        <div className="flex items-center space-x-3 sm:space-x-8 min-w-0">
          <div className="flex items-center space-x-2.5 sm:space-x-3 cursor-pointer min-w-0" onClick={() => setActiveTab('standings')}>
            {/* EBF Official Emblem */}
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border border-slate-200 dark:border-slate-700 flex items-center justify-center shadow-sm relative group shrink-0">
              <img
                src={brand?.logoUrl || '/ebf-logo.jpg'}
                alt="Ethiopian Basketball Federation Logo"
                className="w-full h-full object-cover rounded-full"
              />
              {isLiveMatchActive && (
                <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
              )}
            </div>
            
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-100 tracking-tight flex items-center gap-1.5 truncate">
                <span className="truncate">{navTitle}</span>
                <span className="text-[9px] sm:text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shrink-0">
                  {t.live}
                </span>
              </div>
              <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate">
                {subtitle}
              </div>
            </div>
          </div>

          {/* Desktop Navigation Links (Mobile uses MobileBottomNav) */}
          <nav className="hidden sm:flex items-center space-x-2">
            <button
              onClick={() => setActiveTab('standings')}
              className={`px-3 py-2 text-xs sm:text-sm font-bold tracking-wider uppercase transition-all border-b-2 ${
                activeTab === 'standings'
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {t.standings}
            </button>
            <button
              onClick={() => setActiveTab('matches')}
              className={`px-3 py-2 text-xs sm:text-sm font-bold tracking-wider uppercase transition-all border-b-2 flex items-center gap-1.5 ${
                activeTab === 'matches'
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {t.matches}
              {isLiveMatchActive && (
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('rosters')}
              className={`px-3 py-2 text-xs sm:text-sm font-bold tracking-wider uppercase transition-all border-b-2 flex items-center gap-1.5 ${
                activeTab === 'rosters'
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <Users className="w-3.5 h-3.5 hidden sm:inline" />
              <span>{t.rostersStats}</span>
            </button>
            <button
              onClick={() => setActiveTab('news')}
              className={`px-3 py-2 text-xs sm:text-sm font-bold tracking-wider uppercase transition-all border-b-2 flex items-center gap-1.5 ${
                activeTab === 'news'
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <Newspaper className="w-3.5 h-3.5 hidden sm:inline" />
              <span>{t.news || 'News'}</span>
            </button>
          </nav>
        </div>

        {/* Right Controls: Language + Theme + Admin (if authenticated) */}
        <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
          {/* Amharic / English Toggle */}
          <button
            onClick={onToggleLang}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-extrabold transition-colors border border-slate-200 dark:border-slate-700"
            title={lang === 'en' ? 'Switch to Amharic (አማርኛ)' : 'Switch to English'}
          >
            <Languages className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>{t.switchLangLabel}</span>
          </button>

          {/* Refresh with EBF Logo Splash */}
          <button
            onClick={onRefresh}
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors border border-slate-200 dark:border-slate-700"
            title={t.refresh}
            aria-label={t.refresh}
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Bright / Dark Toggle */}
          <button
            onClick={onToggleDark}
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-amber-300 transition-colors border border-slate-200 dark:border-slate-700"
            title={isDark ? t.lightMode : t.darkMode}
            aria-label={isDark ? t.lightMode : t.darkMode}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Admin Controls (Strictly hidden from public fan dashboard; shown only when authenticated) */}
          {isAdmin && (
            <div className="flex items-center space-x-1.5 sm:space-x-2 animate-fadeIn pl-1">
              <button
                onClick={onOpenDatabaseSettings}
                className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                  isDatabaseConnected
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                }`}
                title="Configure Real-time Supabase Database"
              >
                <span className={`w-2 h-2 rounded-full ${isDatabaseConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></span>
                <Database className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">{isDatabaseConnected ? 'Sync: Active' : 'Cloud DB'}</span>
              </button>

              <button
                onClick={onOpenScorekeeper}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors active:scale-95"
                title="Open Admin & Scorekeeper Panel"
              >
                <Activity className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-pulse" />
                <span className="hidden md:inline">{t.adminPanel}</span>
              </button>

              <button
                onClick={onLogoutAdmin}
                className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 hover:text-rose-600 transition-colors"
                title="Sign Out of Admin Mode"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
