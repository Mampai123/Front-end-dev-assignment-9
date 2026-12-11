import React, { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Search,
  RefreshCw,
  AlertTriangle,
  BookOpenCheck,
  Loader2,
  X,
  Trash2,
} from 'lucide-react';
import { createBlog, deleteBlog, fetchBlogs, updateBlog } from './api/blogApi';
import BlogCard from './components/BlogCard';
import BlogFormModal from './components/BlogFormModal';
import BlogViewModal from './components/BlogViewModal';
import './App.css';

export default function App() {
  const [blogs, setBlogs] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [appliedKeyword, setAppliedKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);
  const [viewingBlog, setViewingBlog] = useState(null);
  const [confirmDeleteBlog, setConfirmDeleteBlog] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const loadBlogs = useCallback(async (searchTerm = '') => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchBlogs(searchTerm);
      const sorted = [...data].sort(
        (a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0)
      );
      setBlogs(sorted);
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        'Unable to connect to JSON Server REST API.';
      setError(`API Request Failed: ${message}. Make sure JSON Server is running on port 3001.`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAppliedKeyword(keyword.trim());
      loadBlogs(keyword.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [keyword, loadBlogs]);

  const handleOpenCreate = () => {
    setEditingBlog(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (blog) => {
    setEditingBlog(blog);
    setIsFormOpen(true);
  };

  const handleSaveBlog = async (formData) => {
    setSaving(true);
    setError('');
    const now = new Date().toISOString();

    try {
      if (editingBlog) {
        const updated = await updateBlog(editingBlog.id, {
          ...editingBlog,
          ...formData,
          updatedAt: now,
        });
        setBlogs((prev) => prev.map((b) => (b.id === editingBlog.id ? updated : b)));
        showToast('Blog post updated successfully.');
      } else {
        const created = await createBlog({
          ...formData,
          createdAt: now,
          updatedAt: now,
        });
        setBlogs((prev) => [created, ...prev]);
        showToast('New blog post published.');
      }
      setIsFormOpen(false);
      setEditingBlog(null);
    } catch (err) {
      setError(`Failed to save blog post: ${err?.message || 'Unknown API error'}`);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteBlog) return;
    const targetId = confirmDeleteBlog.id;
    setDeletingId(targetId);
    setError('');
    try {
      await deleteBlog(targetId);
      setBlogs((prev) => prev.filter((b) => b.id !== targetId));
      setConfirmDeleteBlog(null);
      showToast('Blog post deleted.');
    } catch (err) {
      setError(`Failed to delete blog post: ${err?.message || 'Unknown API error'}`);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="container top-bar-inner">
          <div className="brand">
            <div className="brand-mark">
              <BookOpenCheck size={22} />
            </div>
            <div>
              <h1>InkPulse Blog Studio</h1>
              <p>React CRUD · Axios · JSON Server · 1,000-word Cap</p>
            </div>
          </div>

          <div className="top-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => loadBlogs(appliedKeyword)}
              disabled={loading}
              title="Refresh blogs"
            >
              <RefreshCw size={16} className={loading ? 'spin' : ''} />
              Refresh
            </button>
            <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
              <Plus size={18} />
              Add Blog
            </button>
          </div>
        </div>
      </header>

      <main className="container main-content">
        <section className="toolbar">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search blogs by keyword (title, content, author, tags)..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
            {keyword && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => setKeyword('')}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="stats-pill">
            <span>
              Showing <strong>{blogs.length}</strong> {blogs.length === 1 ? 'blog' : 'blogs'}
            </span>
          </div>
        </section>

        {toast && <div className="toast-banner">{toast}</div>}

        {error && (
          <div className="error-banner" role="alert">
            <div className="error-banner-text">
              <AlertTriangle size={20} />
              <div>
                <strong>Error communicating with API</strong>
                <p>{error}</p>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => loadBlogs(appliedKeyword)}
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="state-panel">
            <Loader2 size={36} className="spin state-icon" />
            <h3>Loading blog posts...</h3>
            <p>Fetching articles from JSON Server via Axios.</p>
          </div>
        ) : blogs.length === 0 ? (
          <div className="state-panel">
            <BookOpenCheck size={40} className="state-icon muted" />
            <h3>
              {appliedKeyword
                ? `No blogs found matching "${appliedKeyword}"`
                : 'No blogs are available yet'}
            </h3>
            <p>
              {appliedKeyword
                ? 'Try a different keyword or clear the search filter.'
                : 'Click "Add Blog" to publish your first post with text, images, or video.'}
            </p>
            {appliedKeyword ? (
              <button type="button" className="btn btn-secondary" onClick={() => setKeyword('')}>
                Clear Search
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
                <Plus size={16} /> Create First Blog
              </button>
            )}
          </div>
        ) : (
          <section className="blog-grid">
            {blogs.map((blog) => (
              <BlogCard
                key={blog.id}
                blog={blog}
                onView={setViewingBlog}
                onEdit={handleOpenEdit}
                onDelete={setConfirmDeleteBlog}
                isDeleting={deletingId === blog.id}
              />
            ))}
          </section>
        )}
      </main>

      <BlogFormModal
        isOpen={isFormOpen}
        initialBlog={editingBlog}
        onClose={() => {
          setIsFormOpen(false);
          setEditingBlog(null);
        }}
        onSubmit={handleSaveBlog}
        isSaving={saving}
      />

      <BlogViewModal
        blog={viewingBlog}
        onClose={() => setViewingBlog(null)}
        onEdit={handleOpenEdit}
        onDelete={setConfirmDeleteBlog}
      />

      {confirmDeleteBlog && (
        <div className="modal-backdrop" onClick={() => setConfirmDeleteBlog(null)}>
          <div className="modal-panel modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Delete Blog Post?</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setConfirmDeleteBlog(null)}
              >
                <X size={18} />
              </button>
            </div>
            <p className="confirm-text">
              Are you sure you want to permanently delete{' '}
              <strong>"{confirmDeleteBlog.title}"</strong>? This action cannot be undone.
            </p>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setConfirmDeleteBlog(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmDelete}
                disabled={deletingId === confirmDeleteBlog.id}
              >
                <Trash2 size={16} />
                {deletingId === confirmDeleteBlog.id ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
