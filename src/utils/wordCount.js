export const MAX_BLOG_WORDS = 1000;

export function countWords(text = '') {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function getVideoEmbedInfo(rawUrl = '') {
  const url = rawUrl.trim();
  if (!url) return null;

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const videoId = parsed.searchParams.get('v');
      if (videoId) {
        return { type: 'iframe', src: `https://www.youtube.com/embed/${videoId}` };
      }
      if (parsed.pathname.startsWith('/embed/')) {
        return { type: 'iframe', src: url };
      }
      if (parsed.pathname.startsWith('/shorts/')) {
        const shortId = parsed.pathname.split('/')[2];
        if (shortId) {
          return { type: 'iframe', src: `https://www.youtube.com/embed/${shortId}` };
        }
      }
    }

    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1);
      if (id) {
        return { type: 'iframe', src: `https://www.youtube.com/embed/${id}` };
      }
    }

    if (host === 'vimeo.com') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      if (id && /^\d+$/.test(id)) {
        return { type: 'iframe', src: `https://player.vimeo.com/video/${id}` };
      }
    }

    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(parsed.pathname) || url.startsWith('data:video/')) {
      return { type: 'video', src: url };
    }

    return { type: 'video', src: url };
  } catch {
    return null;
  }
}

export function formatDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
