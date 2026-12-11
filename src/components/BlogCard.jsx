import React from 'react';
import { Eye, Pencil, Trash2, Image as ImageIcon, Video, FileText, Calendar, User } from 'lucide-react';
import { countWords, formatDate } from '../utils/wordCount';

export default function BlogCard({ blog, onView, onEdit, onDelete, isDeleting }) {
  const words = countWords(blog.content);
  const hasImage = Boolean(blog.imageUrl && blog.imageUrl.trim());
  const hasVideo = Boolean(blog.videoUrl && blog.videoUrl.trim());

  const excerpt =
    blog.content.length > 155 ? `${blog.content.slice(0, 155).trim()}...` : blog.content;

  return (
    <article className="blog-card">
      <div className="blog-card-media" onClick={() => onView(blog)} role="button" tabIndex={0}>
        {hasImage ? (
          <img src={blog.imageUrl} alt={blog.title} className="blog-card-img" loading="lazy" />
        ) : (
          <div className="blog-card-placeholder">
            <FileText size={32} />
            <span>Text Article</span>
          </div>
        )}
        <div className="media-badges">
          <span className="badge badge-category">{blog.category || 'General'}</span>
          <div className="media-icons">
            {hasImage && (
              <span className="media-pill" title="Contains image">
                <ImageIcon size={13} />
              </span>
            )}
            {hasVideo && (
              <span className="media-pill" title="Contains video">
                <Video size={13} />
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="blog-card-body">
        <div className="blog-meta">
          <span>
            <User size={13} /> {blog.author || 'Anonymous'}
          </span>
          <span>
            <Calendar size={13} /> {formatDate(blog.updatedAt || blog.createdAt)}
          </span>
          <span className="word-pill">{words} / 1000 words</span>
        </div>

        <h3 className="blog-card-title" onClick={() => onView(blog)}>
          {blog.title}
        </h3>
        <p className="blog-card-excerpt">{excerpt}</p>

        {Array.isArray(blog.tags) && blog.tags.length > 0 && (
          <div className="tag-list">
            {blog.tags.slice(0, 4).map((tag) => (
              <span key={tag} className="tag-chip">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="blog-card-actions">
          <button type="button" className="btn btn-secondary" onClick={() => onView(blog)}>
            <Eye size={15} /> View
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => onEdit(blog)}>
            <Pencil size={15} /> Edit
          </button>
          <button
            type="button"
            className="btn btn-danger-ghost"
            onClick={() => onDelete(blog)}
            disabled={isDeleting}
          >
            <Trash2 size={15} /> Delete
          </button>
        </div>
      </div>
    </article>
  );
}
