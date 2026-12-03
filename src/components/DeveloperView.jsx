import React, { useState } from 'react';
import { Code2, Mail, Globe, Layers, ShieldCheck, Cpu, Edit3, Upload, Check, X } from 'lucide-react';
import { resizeImageFile } from '../utils/imageResize';

const DEFAULT_DEV = {
  devName: 'Abdulwahid',
  devRole: 'Full-Stack & Sports Tech Developer',
  devBio:
    'Designed and engineered the EBF Basketball Live web application with real-time Supabase synchronization, automated standings calculation, bilingual English/Amharic support, and an NBA-grade broadcast interface.',
  devGithub: 'https://github.com/abdulwahid721',
  devEmail: 'abdulwahid721@gmail.com',
  devPhotoUrl: '',
  devBgUrl: '',
};

export default function DeveloperView({ t, brand = {}, setBrand, isAdmin = false }) {
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    devName: brand.devName || DEFAULT_DEV.devName,
    devRole: brand.devRole || DEFAULT_DEV.devRole,
    devBio: brand.devBio || DEFAULT_DEV.devBio,
    devGithub: brand.devGithub || DEFAULT_DEV.devGithub,
    devEmail: brand.devEmail || DEFAULT_DEV.devEmail,
    devPhotoUrl: brand.devPhotoUrl || '',
    devBgUrl: brand.devBgUrl || '',
  });

  const devName = brand.devName || DEFAULT_DEV.devName;
  const devRole = brand.devRole || DEFAULT_DEV.devRole;
  const devBio = brand.devBio || DEFAULT_DEV.devBio;
  const devGithub = brand.devGithub || DEFAULT_DEV.devGithub;
  const devEmail = brand.devEmail || DEFAULT_DEV.devEmail;
  const devPhotoUrl = brand.devPhotoUrl || '';
  const devBgUrl = brand.devBgUrl || '';

  const techStack = [
    'React 18',
    'Vite',
    'Tailwind CSS',
    'Supabase Realtime & Auth',
    'PostgreSQL',
    'Vercel Edge',
  ];

  const handlePhotoUpload = async (e, field, maxSize) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFile(file, maxSize);
      setForm((prev) => ({ ...prev, [field]: dataUrl }));
    } catch (err) {
      console.error('Failed to process image:', err);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (setBrand) {
      setBrand((prev) => ({
        ...prev,
        ...form,
      }));
    }
    setIsEditing(false);
  };

  return (
    <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto">
      {/* NBA-Style Developer Hero Card with Optional Custom Background */}
      <div
        className="bg-gradient-to-br from-[#05080f] via-[#0d1b3e] to-[#1D428A] rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-slate-800 relative overflow-hidden"
        style={
          devBgUrl
            ? {
                backgroundImage: `linear-gradient(to right, rgba(5,8,15,0.88), rgba(13,27,62,0.78)), url(${devBgUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }
            : undefined
        }
      >
        <div className="absolute -right-12 -top-12 w-56 h-56 bg-[#C8102E]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            {devPhotoUrl ? (
              <img
                src={devPhotoUrl}
                alt={devName}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-white/30 shadow-lg shrink-0"
              />
            ) : (
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0 shadow-lg">
                <Code2 className="w-9 h-9 text-amber-400" />
              </div>
            )}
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

          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setForm({
                  devName,
                  devRole,
                  devBio,
                  devGithub,
                  devEmail,
                  devPhotoUrl,
                  devBgUrl,
                });
                setIsEditing((v) => !v);
              }}
              className="self-start sm:self-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/20 transition-colors shrink-0"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Admin Inline Editor (Only visible when logged in as Admin) */}
      {isAdmin && isEditing && (
        <form
          onSubmit={handleSave}
          className="bg-white dark:bg-slate-900 rounded-2xl border border-blue-200 dark:border-blue-900 p-5 sm:p-6 shadow-md space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-800 dark:text-white">
              Edit Developer Profile &amp; Photos
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Developer Name
              </label>
              <input
                type="text"
                value={form.devName}
                onChange={(e) => setForm({ ...form, devName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Role / Title
              </label>
              <input
                type="text"
                value={form.devRole}
                onChange={(e) => setForm({ ...form, devRole: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                GitHub / Website URL
              </label>
              <input
                type="text"
                value={form.devGithub}
                onChange={(e) => setForm({ ...form, devGithub: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={form.devEmail}
                onChange={(e) => setForm({ ...form, devEmail: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Background / Bio
              </label>
              <textarea
                rows={3}
                value={form.devBio}
                onChange={(e) => setForm({ ...form, devBio: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
              />
            </div>

            {/* Photo Uploads */}
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer hover:border-blue-500">
                <Upload className="w-4 h-4 text-blue-600" />
                <span>Upload Profile Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handlePhotoUpload(e, 'devPhotoUrl', 320)}
                  className="hidden"
                />
              </label>
              {form.devPhotoUrl && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, devPhotoUrl: '' })}
                  className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                  title="Remove profile photo"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer hover:border-blue-500">
                <Upload className="w-4 h-4 text-blue-600" />
                <span>Upload Banner Background</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handlePhotoUpload(e, 'devBgUrl', 960)}
                  className="hidden"
                />
              </label>
              {form.devBgUrl && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, devBgUrl: '' })}
                  className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                  title="Remove background photo"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1D428A] hover:bg-blue-800 text-white text-xs font-bold uppercase tracking-wider"
            >
              <Check className="w-4 h-4" />
              <span>Save Developer Info</span>
            </button>
          </div>
        </form>
      )}

      {/* Developer Profile & Contact */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400">
            <ShieldCheck className="w-4 h-4 text-[#1D428A] dark:text-blue-400" />
            <span>Lead Developer</span>
          </div>

          <div>
            <h3 className="font-nba text-2xl font-extrabold text-slate-900 dark:text-white uppercase tracking-wide">
              {devName}
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-[#1D428A] dark:text-blue-400 mt-0.5">
              {devRole}
            </p>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed whitespace-pre-line">
              {devBio}
            </p>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs font-semibold">
            {devGithub && (
              <a
                href={devGithub.startsWith('http') ? devGithub : `https://${devGithub}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:text-[#1D428A] dark:hover:text-blue-400 transition-colors"
              >
                <Globe className="w-4 h-4 text-[#C8102E]" />
                <span>{devGithub.replace(/^https?:\/\//, '')}</span>
              </a>
            )}
            {devEmail && (
              <a
                href={`mailto:${devEmail}`}
                className="flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:text-[#1D428A] dark:hover:text-blue-400 transition-colors"
              >
                <Mail className="w-4 h-4 text-[#1D428A] dark:text-blue-400" />
                <span>{devEmail}</span>
              </a>
            )}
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
