import React, { useState } from 'react';
import { Lock, Mail, KeyRound, AlertCircle, Database, ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';
import { getSupabase } from '../services/supabaseClient';

export default function OfficialAuthModal({
  isOpen,
  isDatabaseConnected,
  onOpenDatabaseSettings,
  onAuthSuccess,
  onCloseToPublic,
}) {
  if (!isOpen) return null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const client = getSupabase();
    if (!client) {
      setError('Connect your Supabase database first before signing in.');
      return;
    }

    setLoading(true);
    try {
      const { data, error: authError } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) throw authError;
      if (data?.user) {
        onAuthSuccess(data.user);
      }
    } catch (err) {
      setError(err?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100 dark:border-slate-800 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">EBF Official Portal</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Authenticated Admin Access Only</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseToPublic}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Fan View</span>
          </button>
        </div>

        {/* If Supabase isn't connected yet, prompt admin to paste keys */}
        {!isDatabaseConnected && (
          <div className="mt-5 p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-3">
            <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
              <Database className="w-4 h-4 text-amber-600" />
              <span>Supabase Database Not Connected Yet</span>
            </div>
            <p className="text-[11px] text-amber-800 leading-relaxed">
              Official Admin Login uses your Supabase Authentication account. Connect your Supabase URL &amp; Anon Key first.
            </p>
            <button
              type="button"
              onClick={onOpenDatabaseSettings}
              className="w-full py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors"
            >
              Configure Supabase Keys
            </button>
          </div>
        )}

        {/* Email + Password Login Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Official Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="admin@ethiofightnight.pro.et"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !isDatabaseConnected}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-bold shadow-sm transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Verifying...</span>
              </>
            ) : (
              <>
                <KeyRound className="w-4 h-4" />
                <span>Sign In to Admin Panel</span>
              </>
            )}
          </button>

          {isDatabaseConnected && (
            <button
              type="button"
              onClick={onOpenDatabaseSettings}
              className="w-full text-center text-[11px] font-semibold text-slate-400 hover:text-slate-600 transition-colors pt-1"
            >
              Database Connection Settings
            </button>
          )}
        </form>

      </div>
    </div>
  );
}
