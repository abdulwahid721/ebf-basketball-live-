import React, { useState } from 'react';
import { Plus, Trash2, Upload, Newspaper, X } from 'lucide-react';
import { resizeImageFile } from '../../utils/imageResize';

const NEWS_CATEGORIES = ['League', 'Match Report', 'Transfers', 'Announcement'];

export function NewsAdminTab({ news = [], setNews, showFeedback }) {
  const [title, setTitle] = useState('');
  const [titleAm, setTitleAm] = useState('');
  const [category, setCategory] = useState('League');
  const [author, setAuthor] = useState('EBF Media Desk');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [summary, setSummary] = useState('');
  const [summaryAm, setSummaryAm] = useState('');
  const [content, setContent] = useState('');
  const [contentAm, setContentAm] = useState('');
  const [image, setImage] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const dataUrl = await resizeImageFile(file, 640);
      setImage(dataUrl);
      if (showFeedback) showFeedback('Cover photo uploaded!');
    } catch (err) {
      console.error('Failed to resize news image:', err);
      if (showFeedback) showFeedback('Could not process image.');
    } finally {
      setIsUploading(false);
    }
  };

  const handlePublish = (e) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) {
      if (showFeedback) showFeedback('Title and summary are required.');
      return;
    }
    const newArticle = {
      id: `news_${Date.now()}`,
      title: title.trim(),
      titleAm: titleAm.trim(),
      category,
      author: author.trim() || 'EBF Media Desk',
      date: date || new Date().toISOString().slice(0, 10),
      summary: summary.trim(),
      summaryAm: summaryAm.trim(),
      content: content.trim(),
      contentAm: contentAm.trim(),
      image,
      videoUrl: videoUrl.trim(),
    };
    setNews([newArticle, ...(news || [])]);
    setTitle('');
    setTitleAm('');
    setSummary('');
    setSummaryAm('');
    setContent('');
    setContentAm('');
    setImage('');
    setVideoUrl('');
    if (showFeedback) showFeedback('News article published!');
  };

  const handleDelete = (id) => {
    setNews((news || []).filter((item) => item.id !== id));
    if (showFeedback) showFeedback('News article deleted.');
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handlePublish}
        className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 sm:p-5 border border-slate-200 dark:border-slate-700 space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-slate-800 dark:text-white">
          <Plus className="w-4 h-4 text-blue-600" />
          <span>Publish Basketball News</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Headline (English) *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Addis Ababa Lions Clinch Overtime Victory"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              ርዕስ (Amharic)
            </label>
            <input
              type="text"
              value={titleAm}
              onChange={(e) => setTitleAm(e.target.value)}
              placeholder="ለምሳሌ፦ አዲስ አበባ አንበሶች አስደናቂ ድል አስመዘገቡ"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
            >
              {NEWS_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Author
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Short Summary (English) *
            </label>
            <textarea
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Brief 1-2 sentence summary in English..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              አጭር ማጠቃለያ (Amharic)
            </label>
            <textarea
              rows={2}
              value={summaryAm}
              onChange={(e) => setSummaryAm(e.target.value)}
              placeholder="አጭር ማጠቃለያ በአማርኛ..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Full Article Body (English, Optional)
            </label>
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Full story details in English..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              ሙሉ ዘገባ (Amharic, Optional)
            </label>
            <textarea
              rows={4}
              value={contentAm}
              onChange={(e) => setContentAm(e.target.value)}
              placeholder="ሙሉ ዘገባ በአማርኛ..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Video Link (YouTube / Highlights URL, Optional)
            </label>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer hover:border-blue-500">
              <Upload className="w-4 h-4 text-blue-600" />
              <span>{isUploading ? 'Processing...' : 'Upload Cover Photo'}</span>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>

            {image && (
              <div className="relative inline-block">
                <img src={image} alt="Cover preview" className="h-12 w-20 object-cover rounded-lg border border-slate-300 dark:border-slate-700" />
                <button
                  type="button"
                  onClick={() => setImage('')}
                  className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full p-0.5"
                  title="Remove photo"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </div>

        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider transition-colors"
        >
          Publish News
        </button>
      </form>

      <div className="space-y-2.5">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Newspaper className="w-3.5 h-3.5" />
          <span>Published Articles ({(news || []).length})</span>
        </h4>
        {(news || []).length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
            No news articles yet.
          </p>
        ) : (
          <div className="space-y-2">
            {(news || []).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {item.image && (
                    <img src={item.image} alt={item.title} className="w-12 h-12 rounded-lg object-cover shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{item.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.category} • {item.date} • {item.author}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors shrink-0"
                  title="Delete article"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
