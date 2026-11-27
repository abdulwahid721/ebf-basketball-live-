import React from 'react';
import { Trophy, Activity, ShieldCheck, Flame, Database, Users, Lock, LogOut } from 'lucide-react';

export default function Header({
  activeTab,
  setActiveTab,
  isAdmin,
  onOpenAdminLogin,
  onLogoutAdmin,
  onOpenScorekeeper,
  onOpenDatabaseSettings,
  isLiveMatchActive,
  isDatabaseConnected,
}) {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        
        {/* Brand / Logo & Navigation */}
        <div className="flex items-center space-x-6 sm:space-x-10">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('standings')}>
            {/* EBF Custom Basketball Emblem */}
            <div className="w-10 h-10 rounded-full bg-slate-50 border-2 border-slate-200 flex items-center justify-center p-1 shadow-inner relative group">
              <svg viewBox="0 0 40 40" className="w-full h-full">
                <circle cx="20" cy="20" r="18" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
                <path d="M 2 20 H 38" stroke="#334155" strokeWidth="1.8" />
                <path d="M 20 2 V 38" stroke="#334155" strokeWidth="1.8" />
                <path d="M 7 7 C 15 15, 15 25, 7 33" stroke="#334155" strokeWidth="1.5" fill="none" />
                <path d="M 33 7 C 25 15, 25 25, 33 33" stroke="#334155" strokeWidth="1.5" fill="none" />
                <circle cx="20" cy="20" r="5" fill="#f59e0b" />
                <text x="20" y="22" textAnchor="middle" fontSize="5" fontWeight="bold" fill="#ffffff">EBF</text>
              </svg>
              {isLiveMatchActive && (
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
              )}
            </div>
            
            <div className="hidden sm:block">
              <div className="text-sm font-extrabold text-slate-800 tracking-tight flex items-center gap-1.5">
                EBF BASKETBALL
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Live
                </span>
              </div>
              <div className="text-[11px] text-slate-500 font-medium">Ethiopian Basketball Federation</div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex items-center space-x-1 sm:space-x-3">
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

              {/* Scorekeeper Control Button */}
              <button
                onClick={onOpenScorekeeper}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors active:scale-95"
                title="Open Scorekeeper Controls"
              >
                <Activity className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-pulse" />
                <span>Scorekeeper</span>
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
