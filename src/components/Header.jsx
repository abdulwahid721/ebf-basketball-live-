import React from 'react';
import { Trophy, Activity, ShieldCheck, Flame, Database, Users, Lock, LogOut } from 'lucide-react';

export default function Header({
  activeTab,
  setActiveTab,
  brand,
  isAdmin,
  onOpenAdminLogin,
  onLogoutAdmin,
  onOpenScorekeeper,
  onOpenDatabaseSettings,
  isLiveMatchActive,
  isDatabaseConnected,
}) {
  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40 shadow-sm pt-[env(safe-area-inset-top)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14 sm:h-16">
        
        {/* Brand / Logo & Navigation */}
        <div className="flex items-center space-x-3 sm:space-x-10 min-w-0">
          <div className="flex items-center space-x-2.5 sm:space-x-3 cursor-pointer min-w-0" onClick={() => setActiveTab('standings')}>
            {/* EBF Official Emblem */}
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-sm relative group shrink-0">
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
              <div className="text-xs sm:text-sm font-extrabold text-slate-800 tracking-tight flex items-center gap-1.5 truncate">
                <span className="truncate">{brand?.navTitle || 'EBF BASKETBALL'}</span>
                <span className="text-[9px] sm:text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                  Live
                </span>
              </div>
              <div className="text-[10px] sm:text-[11px] text-slate-500 font-medium truncate">
                {brand?.subtitle || 'Ethiopian Basketball Federation'}
              </div>
            </div>
          </div>

          {/* Desktop Navigation Links (Mobile uses MobileBottomNav) */}
          <nav className="hidden sm:flex items-center space-x-3">
            <button
              onClick={() => setActiveTab('standings')}
              className={`px-3 py-2 text-xs sm:text-sm font-bold tracking-wider uppercase transition-all border-b-2 ${
                activeTab === 'standings'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
              }`}
            >
              Standings
            </button>
            <button
              onClick={() => setActiveTab('matches')}
              className={`px-3 py-2 text-xs sm:text-sm font-bold tracking-wider uppercase transition-all border-b-2 flex items-center gap-1.5 ${
                activeTab === 'matches'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
              }`}
            >
              Matches
              {isLiveMatchActive && (
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('rosters')}
              className={`px-3 py-2 text-xs sm:text-sm font-bold tracking-wider uppercase transition-all border-b-2 flex items-center gap-1.5 ${
                activeTab === 'rosters'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
              }`}
            >
              <Users className="w-3.5 h-3.5 hidden sm:inline" />
              <span>Rosters & Stats</span>
            </button>
          </nav>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          
          {/* If Scorekeeper is Logged In: Show Admin Controls */}
          {isAdmin ? (
            <div className="flex items-center space-x-2 animate-fadeIn">
              {/* Cloud Database Config */}
              <button
                onClick={onOpenDatabaseSettings}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                  isDatabaseConnected
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
                title="Configure Real-time Supabase Database"
              >
                <span className={`w-2 h-2 rounded-full ${isDatabaseConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></span>
                <Database className="w-3.5 h-3.5" />
                <span className="hidden md:inline">{isDatabaseConnected ? 'Sync: Active' : 'Cloud DB'}</span>
              </button>

              {/* Admin / Scorekeeper Control Button */}
              <button
                onClick={onOpenScorekeeper}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors active:scale-95"
                title="Open Admin & Scorekeeper Panel"
              >
                <Activity className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-pulse" />
                <span>Admin Panel</span>
              </button>

              {/* Exit Admin Mode */}
              <button
                onClick={onLogoutAdmin}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-rose-600 transition-colors"
                title="Exit Scorekeeper Mode"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            /* Public / Fan View: Show subtle official access button */
            <button
              onClick={onOpenAdminLogin}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 text-xs font-medium transition-colors"
              title="Official Scorekeeper Login"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Official Login</span>
            </button>
          )}

        </div>

      </div>
    </header>
  );
}
