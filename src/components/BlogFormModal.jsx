import React, { useEffect, useState } from 'react';
import { X, AlertCircle, Image as ImageIcon, Video, FileText, Save } from 'lucide-react';
import { countWords, getVideoEmbedInfo, MAX_BLOG_WORDS } from '../utils/wordCount';

const INITIAL_FORM = {
  title: '',
  author: '',
  category: 'Engineering',
  tags: '',
  content: '',
  imageUrl: '',
  videoUrl: '',
};

export default function BlogFormModal({ isOpen, initialBlog, onClose, onSubmit, isSaving }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (initialBlog) {
      setForm({
        title: initialBlog.title || '',
        author: initialBlog.author || '',
        category: initialBlog.category || 'Engineering',
        tags: Array.isArray(initialBlog.tags) ? initialBlog.tags.join(', ') : '',
        content: initialBlog.content || '',
        imageUrl: initialBlog.imageUrl || '',
        videoUrl: initialBlog.videoUrl || '',
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setFormError('');
  }, [initialBlog, isOpen]);

  if (!isOpen) return null;

  const wordCount = countWords(form.content);
  const isOverLimit = wordCount > MAX_BLOG_WORDS;
  const progressPct = Math.min((wordCount / MAX_BLOG_WORDS) * 100, 100);
  const videoPreview = getVideoEmbedInfo(form.videoUrl);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (formError) setFormError('');
  };

  const handleLocalImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setFormError('Uploaded image must be under 2 MB for JSON Server storage.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, imageUrl: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleTrimToLimit = () => {
    const words = form.content.trim().split(/\s+/).filter(Boolean).slice(0, MAX_BLOG_WORDS);
    setForm((prev) => ({ ...prev, content: words.join(' ') }));
    setFormError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError('Blog title is required.');
      return;
    }
    if (!form.author.trim()) {
      setFormError('Author name is required.');
      return;
    }
    if (!form.content.trim()) {
      setFormError('Blog text content is required.');
      return;
    }
    if (wordCount > MAX_BLOG_WORDS) {
      setFormError(
        `Blog content exceeds the maximum limit of ${MAX_BLOG_WORDS} words (currently ${wordCount} words).`
      );
      return;
    }

    const tagsArray = form.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    onSubmit({
      title: form.title.trim(),
      author: form.author.trim(),
      category: form.category,
      tags: tagsArray,
      content: form.content.trim(),
      imageUrl: form.imageUrl.trim(),
      videoUrl: form.videoUrl.trim(),
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{initialBlog ? 'Edit Blog Post' : 'Create New Blog Post'}</h2>
            <p className="modal-subtitle">
              Supports text (max {MAX_BLOG_WORDS} words), images, and videos.
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="blog-form">
          {formError && (
            <div className="alert alert-error">
              <AlertCircle size={18} />
              <span>{formError}</span>
            </div>
          )}

          <div className="form-grid">
            <div className="form-group span-2">
              <label htmlFor="title">Blog Title *</label>
              <input
                id="title"
                name="title"
                type="text"
                placeholder="Enter a compelling blog title..."
                value={form.title}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="author">Author *</label>
              <input
                id="author"
                name="author"
                type="text"
                placeholder="Your name"
                value={form.author}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="category">Category</label>
              <select id="category" name="category" value={form.category} onChange={handleChange}>
                <option value="Engineering">Engineering</option>
                <option value="Design">Design</option>
                <option value="Tutorials">Tutorials</option>
                <option value="Product">Product</option>
                <option value="Career">Career</option>
              </select>
            </div>

            <div className="form-group span-2">
              <label htmlFor="tags">Tags (comma separated)</label>
              <input
                id="tags"
                name="tags"
                type="text"
                placeholder="e.g. React, Axios, CRUD"
                value={form.tags}
                onChange={handleChange}
              />
            </div>

            <div className="form-group span-2">
              <div className="label-row">
                <label htmlFor="content">
                  <FileText size={15} /> Blog Content *
                </label>
                <span className={`word-counter ${isOverLimit ? 'over-limit' : ''}`}>
                  {wordCount} / {MAX_BLOG_WORDS} words
                  {isOverLimit && ` (+${wordCount - MAX_BLOG_WORDS} over)`}
                </span>
              </div>
              <textarea
                id="content"
                name="content"
                rows={8}
                placeholder="Write your article content here (up to 1000 words)..."
                value={form.content}
                onChange={handleChange}
                className={isOverLimit ? 'input-error' : ''}
              />
              <div className="word-progress-track">
                <div
                  className={`word-progress-fill ${
                    isOverLimit ? 'danger' : wordCount > 850 ? 'warn' : 'ok'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              {isOverLimit && (
                <div className="word-limit-warning">
                  <span>Content must be 1000 words or fewer to submit.</span>
                  <button type="button" className="btn-link" onClick={handleTrimToLimit}>
                    Trim to 1000 words
                  </button>
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="imageUrl">
                <ImageIcon size={15} /> Image URL (or upload file)
              </label>
              <input
                id="imageUrl"
                name="imageUrl"
                type="text"
                placeholder="https://example.com/cover.jpg"
                value={form.imageUrl}
                onChange={handleChange}
              />
              <label className="file-upload-label">
                Upload image from device
                <input type="file" accept="image/*" onChange={handleLocalImageUpload} hidden />
              </label>
              {form.imageUrl && (
                <div className="media-preview-box">
                  <img src={form.imageUrl} alt="Preview" />
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="videoUrl">
                <Video size={15} /> Video URL (YouTube, Vimeo, or MP4)
              </label>
              <input
                id="videoUrl"
                name="videoUrl"
                type="text"
                placeholder="https://www.youtube.com/watch?v=..."
                value={form.videoUrl}
                onChange={handleChange}
              />
              {videoPreview && (
                <div className="media-preview-box">
                  {videoPreview.type === 'iframe' ? (
                    <iframe
                      src={videoPreview.src}
                      title="Video Preview"
                      allowFullScreen
                    />
                  ) : (
                    <video src={videoPreview.src} controls />
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={isSaving}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSaving || isOverLimit}
            >
              <Save size={16} />
              {isSaving ? 'Saving...' : initialBlog ? 'Update Blog' : 'Publish Blog'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
