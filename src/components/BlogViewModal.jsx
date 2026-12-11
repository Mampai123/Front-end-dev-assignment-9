import React from 'react';
import { X, Calendar, User, Pencil, Trash2, BookOpen } from 'lucide-react';
import { countWords, formatDate, getVideoEmbedInfo } from '../utils/wordCount';

export default function BlogViewModal({ blog, onClose, onEdit, onDelete }) {
  if (!blog) return null;

  const words = countWords(blog.content);
  const videoInfo = getVideoEmbedInfo(blog.videoUrl);
  const paragraphs = blog.content.split(/\n+/).filter(Boolean);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel modal-reader" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="reader-badges">
            <span className="badge badge-category">{blog.category || 'General'}</span>
            <span className="word-pill">
              <BookOpen size={13} /> {words} words
            </span>
          </div>
          <div className="reader-header-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                onClose();
                onEdit(blog);
              }}
            >
              <Pencil size={14} /> Edit
            </button>
            <button
              type="button"
              className="btn btn-danger-ghost btn-sm"
              onClick={() => {
                onClose();
                onDelete(blog);
              }}
            >
              <Trash2 size={14} /> Delete
            </button>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close reader">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="reader-body">
          <h1 className="reader-title">{blog.title}</h1>
          <div className="reader-meta">
            <span>
              <User size={15} /> {blog.author || 'Anonymous'}
            </span>
            <span>
              <Calendar size={15} /> Published {formatDate(blog.createdAt)}
            </span>
            {blog.updatedAt && blog.updatedAt !== blog.createdAt && (
              <span>Updated {formatDate(blog.updatedAt)}</span>
            )}
          </div>

          {blog.imageUrl && (
            <figure className="reader-figure">
              <img src={blog.imageUrl} alt={blog.title} />
            </figure>
          )}

          <div className="reader-prose">
            {paragraphs.map((para, index) => (
              <p key={index}>{para}</p>
            ))}
          </div>

          {videoInfo && (
            <div className="reader-video">
              <h4>Embedded Video</h4>
              {videoInfo.type === 'iframe' ? (
                <div className="video-aspect">
                  <iframe
                    src={videoInfo.src}
                    title={`${blog.title} video`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <video src={videoInfo.src} controls className="html5-video" />
              )}
            </div>
          )}

          {Array.isArray(blog.tags) && blog.tags.length > 0 && (
            <div className="tag-list reader-tags">
              {blog.tags.map((tag) => (
                <span key={tag} className="tag-chip">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
