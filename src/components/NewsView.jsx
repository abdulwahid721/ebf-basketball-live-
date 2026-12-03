import React, { useState } from 'react';
import { Newspaper, Calendar, User, ChevronDown, ChevronUp } from 'lucide-react';

const CATEGORIES = ['ALL', 'League', 'Match Report', 'Transfers', 'Announcement'];

const CATEGORY_COLORS = {
  League: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  'Match Report': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  Transfers: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  Announcement: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
};

export function NewsView({ news = [], t, lang = 'en' }) {
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [expandedId, setExpandedId] = useState(null);

  const filteredNews = (news || []).filter(
    (item) => selectedCategory === 'ALL' || item.category === selectedCategory
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-nba text-2xl sm:text-3xl font-extrabold tracking-wider uppercase text-slate-900 dark:text-white flex items-center gap-2.5">
            <Newspaper className="w-6 h-6 text-[#C8102E]" />
            <span>{t.newsTitle || 'Basketball News'}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t.newsSubtitle || 'Latest updates, match reports, and announcements from the Ethiopian Basketball Federation'}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                selectedCategory === cat
                  ? 'bg-[#1D428A] text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-[#1D428A]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filteredNews.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
          <Newspaper className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
            {t.noNewsYet || 'No news articles published yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {filteredNews.map((item) => {
            const isExpanded = expandedId === item.id;
            const displayTitle = lang === 'am' ? (item.titleAm || item.title) : (item.title || item.titleAm);
            const displaySummary = lang === 'am' ? (item.summaryAm || item.summary) : (item.summary || item.summaryAm);
            const displayContent = lang === 'am' ? (item.contentAm || item.content) : (item.content || item.contentAm);
            const badgeClass =
              CATEGORY_COLORS[item.category] ||
              'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';

            return (
              <article
                key={item.id}
                className="group bg-white/95 dark:bg-slate-900/95 rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="flex flex-col md:flex-row">
                  {item.image && (
                    <div className="md:w-72 lg:w-80 shrink-0 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <img
                        src={item.image}
                        alt={displayTitle}
                        className="w-full h-48 md:h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${badgeClass}`}>
                          {item.category || 'League'}
                        </span>
                        {item.date && (
                          <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                            <Calendar className="w-3.5 h-3.5" />
                            {item.date}
                          </span>
                        )}
                        {item.author && (
                          <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                            <User className="w-3.5 h-3.5" />
                            {item.author}
                          </span>
                        )}
                      </div>

                      <h3 className="font-nba text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-wide uppercase leading-snug mb-2">
                        {displayTitle}
                      </h3>

                      {displaySummary && (
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {displaySummary}
                        </p>
                      )}

                      {isExpanded && displayContent && (
                        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                          {displayContent}
                        </div>
                      )}

                      {item.videoUrl && (
                        <div className="mt-3">
                          <a
                            href={item.videoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C8102E] hover:bg-rose-700 text-white text-xs font-bold uppercase tracking-wider transition-colors"
                          >
                            <span>▶ Watch Video</span>
                          </a>
                        </div>
                      )}
                    </div>

                    {displayContent && (
                      <div className="mt-4">
                        <button
                          onClick={() => setExpandedId(isExpanded ? null : item.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          <span>{isExpanded ? (t.showLess || 'Show Less') : (t.readMore || 'Read More')}</span>
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
