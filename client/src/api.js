const BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(BASE + path, { headers: { 'Content-Type': 'application/json' }, ...options });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong. Try again.');
  return data;
}

export const getShops = (params) => {
  const clean = Object.entries(params).filter(([, v]) => v !== '' && v != null && v !== false);
  return request('/shops?' + new URLSearchParams(clean));
};
export const getShop = (id) => request(`/shops/${id}`);
export const addShop = (body) => request('/shops', { method: 'POST', body: JSON.stringify(body) });
export const addReview = (id, body) => request(`/shops/${id}/reviews`, { method: 'POST', body: JSON.stringify(body) });
