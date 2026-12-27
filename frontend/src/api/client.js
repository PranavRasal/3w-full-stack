const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

const TOKEN_KEY = '3w_social_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

/**
 * Lightweight fetch wrapper with automatic JWT header & JSON error parsing.
 */
async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const api = {
  // Auth
  signup: (payload) => request('/auth/signup', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request('/auth/me'),
  updateProfile: (payload) =>
    request('/auth/profile', { method: 'PATCH', body: JSON.stringify(payload) }),

  // Posts
  getPosts: ({ filter = 'all', page = 1, limit = 10, search = '' } = {}) => {
    const params = new URLSearchParams({ filter, page: String(page), limit: String(limit) });
    if (search.trim()) params.set('search', search.trim());
    return request(`/posts?${params.toString()}`);
  },
  createPost: (payload) => request('/posts', { method: 'POST', body: JSON.stringify(payload) }),
  deletePost: (postId) => request(`/posts/${postId}`, { method: 'DELETE' }),
  toggleLike: (postId) => request(`/posts/${postId}/like`, { method: 'POST' }),
  addComment: (postId, text) =>
    request(`/posts/${postId}/comments`, { method: 'POST', body: JSON.stringify({ text }) }),
  deleteComment: (postId, commentId) =>
    request(`/posts/${postId}/comments/${commentId}`, { method: 'DELETE' }),
  sharePost: (postId) => request(`/posts/${postId}/share`, { method: 'POST' }),

  // Users / Social graph / Leaderboard / Tasks
  toggleFollow: (username) => request(`/users/${username}/follow`, { method: 'POST' }),
  getLeaderboard: (limit = 20) => request(`/users/leaderboard?limit=${limit}`),
  getTasks: () => request('/users/tasks'),
};
