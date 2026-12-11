import axios from 'axios';
import seedData from '../../db.json';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const STORAGE_KEY = 'inkpulse_blogs_store_v1';

export function isHostedFallbackMode() {
  if (import.meta.env.VITE_API_URL) return false;
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host !== 'localhost' && host !== '127.0.0.1';
}

function readLocalBlogs() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage read errors
  }
  const seeded = Array.isArray(seedData?.blogs) ? seedData.blogs : [];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
  } catch {
    // ignore storage write errors
  }
  return seeded;
}

function writeLocalBlogs(blogs) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(blogs));
  } catch {
    // ignore storage write errors
  }
}

async function localDbAdapter(config) {
  await new Promise((resolve) => setTimeout(resolve, 220));

  const method = (config.method || 'get').toLowerCase();
  const url = config.url || '';
  const blogs = readLocalBlogs();

  if (method === 'get' && url === '/blogs') {
    const q = (config.params?.q || '').trim().toLowerCase();
    const filtered = q
      ? blogs.filter((b) => {
          const hay = [
            b.title,
            b.author,
            b.category,
            b.content,
            ...(Array.isArray(b.tags) ? b.tags : []),
          ]
            .join(' ')
            .toLowerCase();
          return hay.includes(q);
        })
      : blogs;
    return {
      data: filtered,
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    };
  }

  if (method === 'post' && url === '/blogs') {
    const payload = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
    const nextId =
      blogs.reduce((max, b) => (typeof b.id === 'number' && b.id > max ? b.id : max), 0) + 1;
    const created = { ...payload, id: nextId };
    const updated = [...blogs, created];
    writeLocalBlogs(updated);
    return {
      data: created,
      status: 201,
      statusText: 'Created',
      headers: {},
      config,
    };
  }

  const idMatch = url.match(/^\/blogs\/([^/]+)$/);
  if (idMatch) {
    const targetId = idMatch[1];
    if (method === 'put') {
      const payload = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
      let updatedItem = null;
      const updated = blogs.map((b) => {
        if (String(b.id) === String(targetId)) {
          updatedItem = { ...b, ...payload, id: b.id };
          return updatedItem;
        }
        return b;
      });
      if (!updatedItem) {
        const err = new Error('Blog not found');
        err.response = { status: 404, data: { message: 'Blog not found' } };
        throw err;
      }
      writeLocalBlogs(updated);
      return {
        data: updatedItem,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    }

    if (method === 'delete') {
      const next = blogs.filter((b) => String(b.id) !== String(targetId));
      writeLocalBlogs(next);
      return {
        data: {},
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    }
  }

  const err = new Error(`Unsupported endpoint: ${method.toUpperCase()} ${url}`);
  err.response = { status: 404, data: { message: err.message } };
  throw err;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
  ...(isHostedFallbackMode() ? { adapter: localDbAdapter } : {}),
});

export async function fetchBlogs(keyword = '') {
  const params = {};
  if (keyword.trim()) {
    params.q = keyword.trim();
  }
  const response = await apiClient.get('/blogs', { params });
  return Array.isArray(response.data) ? response.data : [];
}

export async function createBlog(payload) {
  const response = await apiClient.post('/blogs', payload);
  return response.data;
}

export async function updateBlog(id, payload) {
  const response = await apiClient.put(`/blogs/${id}`, payload);
  return response.data;
}

export async function deleteBlog(id) {
  await apiClient.delete(`/blogs/${id}`);
  return id;
}
