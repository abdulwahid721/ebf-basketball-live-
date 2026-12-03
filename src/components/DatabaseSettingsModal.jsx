import React, { useState } from 'react';
import { X, Database, Check, Copy, AlertCircle, Zap, ShieldCheck, UploadCloud, RefreshCw } from 'lucide-react';
import {
  getSupabaseConfig,
  saveSupabaseConfig,
  getSupabase,
  fetchLeagueState,
  syncAllToSupabase,
  SUPABASE_SQL_SETUP,
} from '../services/supabaseClient';

export default function DatabaseSettingsModal({
  isOpen,
  onClose,
  isConnected,
  isAdmin = false,
  onConfigUpdated,
  teams,
  matches,
  brand,
  onSyncedFromCloud,
}) {
  if (!isOpen) return null;

  const currentConfig = getSupabaseConfig();
  const [url, setUrl] = useState(currentConfig.supabaseUrl);
  const [key, setKey] = useState(currentConfig.supabaseKey);
  const [copiedSql, setCopiedSql] = useState(false);
  const [copiedEnv, setCopiedEnv] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  const handleSaveAndConnect = async (e) => {
    e.preventDefault();
    setStatusMessage(null);

    if (!url.trim() || !key.trim()) {
      saveSupabaseConfig('', '');
      onConfigUpdated();
      setStatusMessage({ type: 'info', text: 'Switched back to local browser storage mode.' });
      return;
    }

    setIsTesting(true);
    try {
      saveSupabaseConfig(url, key);
      const client = getSupabase();
      const cloudData = await fetchLeagueState(client);

      if (!cloudData.teams || !cloudData.matches) {
        if (isAdmin) {
          await syncAllToSupabase(client, { teams, matches, brand });
          setStatusMessage({
            type: 'success',
            text: 'Connected & seeded Supabase with all 8 teams, matches, and logos!',
          });
        } else {
          setStatusMessage({
            type: 'success',
            text: 'Connected to Supabase! Now sign in with your Official Email & Password to seed & manage data.',
          });
        }
      } else {
        onSyncedFromCloud(cloudData);
        setStatusMessage({
          type: 'success',
          text: `Connected! Synced ${cloudData.teams.length} teams and ${cloudData.matches.length} matches from Supabase.`,
        });
      }
      onConfigUpdated();
    } catch (err) {
      console.error('Supabase connection error:', err);
      setStatusMessage({
        type: 'error',
        text: err?.message?.includes('relation') || err?.code === '42P01'
          ? 'Connected to Supabase, but tables are not created yet. Copy & run the SQL script below in Supabase SQL Editor first!'
          : `Connection failed: ${err?.message || 'Check your Project URL and Anon Key.'}`,
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handlePushLocalToCloud = async () => {
    const client = getSupabase();
    if (!client) return;
    setIsTesting(true);
    setStatusMessage(null);
    try {
      await syncAllToSupabase(client, { teams, matches, brand });
      setStatusMessage({
        type: 'success',
        text: 'All local scores, standings & logos pushed to Supabase!',
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: `Push failed: ${err?.message || 'Make sure SQL tables are created.'}`,
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SETUP);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  const handleCopyVercelEnv = () => {
    const envBlock = `VITE_SUPABASE_URL=${url.trim()}\nVITE_SUPABASE_ANON_KEY=${key.trim()}`;
    navigator.clipboard.writeText(envBlock);
    setCopiedEnv(true);
    setTimeout(() => setCopiedEnv(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl max-w-xl w-full p-5 sm:p-8 shadow-2xl border border-slate-100 dark:border-slate-800 max-h-[92vh] sm:max-h-[90vh] overflow-y-auto pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                Supabase Admin Database
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Persist scores, logos & standings and sync across all phones live
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Current Status Badge */}
        <div className="mt-5 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5">
            <span className={`w-3 h-3 rounded-full shrink-0 ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`}></span>
            <div>
              <div className="text-xs font-bold text-slate-800">
                {isConnected ? 'Supabase Database Connected' : 'Local Browser Mode (Offline)'}
              </div>
              <div className="text-[10px] text-slate-500">
                {isConnected
                  ? 'Changes save to PostgreSQL & broadcast live to all users'
                  : 'Connect Supabase below to persist data across devices'}
              </div>
            </div>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shrink-0 ${
            isConnected ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
          }`}>
            {isConnected ? 'LIVE DB' : 'LOCAL'}
          </span>
        </div>

        {/* Status / Error Message */}
        {statusMessage && (
          <div
            className={`mt-4 p-3 rounded-xl text-xs font-bold flex items-start gap-2 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : statusMessage.type === 'error'
                ? 'bg-rose-50 text-rose-800 border border-rose-200'
                : 'bg-blue-50 text-blue-800 border border-blue-200'
            }`}
          >
            {statusMessage.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <Check className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* Step 1: SQL Setup Script */}
        <div className="mt-5 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Step 1: Run SQL Script in Supabase</span>
            </div>
            <button
              type="button"
              onClick={handleCopySql}
              className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-lg transition-colors"
            >
              {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedSql ? 'Copied SQL!' : 'Copy SQL'}</span>
            </button>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            In <a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer" className="text-blue-600 font-bold underline">supabase.com</a> &rarr; open your project &rarr; <strong>SQL Editor</strong> &rarr; paste &amp; click <strong>Run</strong>. This creates <code>teams</code>, <code>matches</code>, and <code>app_settings</code> with Realtime enabled.
          </p>
        </div>

        {/* Step 2: Connection Form */}
        <form onSubmit={handleSaveAndConnect} className="mt-5 space-y-4">
          <div className="text-xs font-bold text-slate-800">
            Step 2: Paste Supabase API Keys (Project Settings &rarr; API)
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Project URL
            </label>
            <input
              type="url"
              placeholder="https://your-project.supabase.co"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Anon Public Key
            </label>
            <input
              type="password"
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setUrl('');
                setKey('');
                saveSupabaseConfig('', '');
                onConfigUpdated();
                setStatusMessage({ type: 'info', text: 'Disconnected from Supabase (using local mode).' });
              }}
              className="text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors"
            >
              Disconnect
            </button>

            <div className="flex items-center gap-2">
              {isConnected && (
                <button
                  type="button"
                  disabled={isTesting}
                  onClick={handlePushLocalToCloud}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5"
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>Push Data</span>
                </button>
              )}

              <button
                type="submit"
                disabled={isTesting}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
              >
                {isTesting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Connecting...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    <span>Save &amp; Connect</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Step 3: Make it Live for All Fans via Vercel Env Vars */}
        {url && key && (
          <div className="mt-6 pt-5 border-t border-slate-100 space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-slate-800">
                Step 3: Enable for All Fans (Vercel Environment Variables)
              </div>
              <button
                type="button"
                onClick={handleCopyVercelEnv}
                className="flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg transition-colors"
              >
                {copiedEnv ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedEnv ? 'Copied!' : 'Copy Env Vars'}</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in Vercel &rarr; <strong>Settings &rarr; Environment Variables</strong> and redeploy so every visitor loads the live Supabase database automatically.
            </p>
          </div>
        )}

      </div>
    </div>
  );
}
