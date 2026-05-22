import { API_KEY } from '../config.js';

const API_BASE = 'https://ab.hr/wp-json/abapp/v1';

async function parseJson(response) {
  let json;

  try {
    json = await response.json();
  } catch (error) {
    throw new Error('Privremeni problem s dohvatom podataka.');
  }

  if (!response.ok || !json.success) {
    throw new Error(json.message || 'Došlo je do greške.');
  }

  return json;
}

function buildHeaders(token = '', extraHeaders = {}) {
  return {
    'X-ABAPP-KEY': API_KEY,
    ...extraHeaders,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error('Zahtjev je predugo trajao. Pokušaj ponovno.');
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

function normalizeChatItems(json) {
  const items =
    json?.items ||
    json?.messages ||
    json?.chat ||
    json?.rows ||
    json?.data?.items ||
    json?.data?.messages ||
    json?.data?.chat ||
    json?.data?.rows ||
    [];

  return Array.isArray(items) ? items : [];
}

function normalizeConversationItems(json) {
  const items =
    json?.items ||
    json?.conversations ||
    json?.rows ||
    json?.data?.items ||
    json?.data?.conversations ||
    json?.data?.rows ||
    [];

  return Array.isArray(items) ? items : [];
}

export async function fetchOglasi({
  page = 1,
  search = '',
  zupanija = '',
  orderby = '',
  category_id = '',
  subcategory_id = '',
} = {}) {
  const params = new URLSearchParams();
  params.append('page', String(page));

  if (search) params.append('search', search);
  if (zupanija) params.append('zupanija', zupanija);
  if (orderby) params.append('orderby', orderby);
  if (category_id) params.append('category_id', String(category_id));
  if (subcategory_id) params.append('subcategory_id', String(subcategory_id));

  const response = await fetch(`${API_BASE}/oglasi?${params.toString()}`);
  return parseJson(response);
}

export async function fetchOglasDetail(id) {
  const response = await fetch(`${API_BASE}/oglasi/${id}`);
  const json = await parseJson(response);
  return json.item;
}

export async function fetchSimilarOglasi(id) {
  const response = await fetch(`${API_BASE}/oglasi/${id}/similar`);
  const json = await parseJson(response);
  return json.items || [];
}

export async function fetchAdCategories() {
  const response = await fetch(`${API_BASE}/ads/categories`);
  const json = await parseJson(response);
  return json.items || [];
}

export async function toggleFavoriteAd(postId, token = '') {
  const response = await fetch(`${API_BASE}/favorites/toggle`, {
    method: 'POST',
    headers: buildHeaders(token, {
      'Content-Type': 'application/json',
    }),
    body: JSON.stringify({ post_id: postId }),
  });

  return parseJson(response);
}

export async function fetchFavoriteAds(token = '') {
  const response = await fetch(`${API_BASE}/favorites`, {
    method: 'GET',
    headers: buildHeaders(token),
  });

  const json = await parseJson(response);
  return json.items || [];
}

export async function toggleFavoriteCategory(termId, token = '') {
  const response = await fetch(`${API_BASE}/favorite-categories/toggle`, {
    method: 'POST',
    headers: buildHeaders(token, {
      'Content-Type': 'application/json',
    }),
    body: JSON.stringify({ term_id: termId }),
  });

  return parseJson(response);
}

export async function fetchUserProfile(userId) {
  const response = await fetch(`${API_BASE}/user/${userId}`);
  const json = await parseJson(response);
  return json.user;
}

export async function fetchFavoriteCategories(token = '') {
  const response = await fetch(`${API_BASE}/favorite-categories`, {
    method: 'GET',
    headers: buildHeaders(token),
  });

  const json = await parseJson(response);
  return json.items || [];
}

export async function fetchOglasiByAuthor(authorId) {
  const response = await fetch(`${API_BASE}/oglasi-by-author/${authorId}`);
  const json = await parseJson(response);
  return json.items || [];
}

export async function fetchChatMessages({
  adId,
  userId,
  token = '',
} = {}) {
  const params = new URLSearchParams();

  if (adId) {
    params.append('ad_id', String(adId));
    params.append('post_id', String(adId));
  }

  if (userId) {
    params.append('user_id', String(userId));
    params.append('receiver_id', String(userId));
  }

  const response = await fetchWithTimeout(`${API_BASE}/chat/get?${params.toString()}`, {
    method: 'GET',
    headers: buildHeaders(token),
  }, 8000);

  const json = await parseJson(response);
  return normalizeChatItems(json);
}

export async function fetchIncomingChatMessages({
  token = '',
} = {}) {
  const response = await fetchWithTimeout(`${API_BASE}/chat/get`, {
    method: 'GET',
    headers: buildHeaders(token),
  }, 8000);

  const json = await parseJson(response);
  return normalizeChatItems(json);
}

export async function fetchChatConversations({
  token = '',
} = {}) {
  const response = await fetchWithTimeout(`${API_BASE}/chat/conversations`, {
    method: 'GET',
    headers: buildHeaders(token),
  }, 8000);

  const json = await parseJson(response);
  return normalizeConversationItems(json);
}

export async function sendChatMessage({
  adId,
  receiverId,
  message,
  token = '',
} = {}) {
  const trimmedMessage = String(message || '').trim();

  const response = await fetchWithTimeout(`${API_BASE}/chat/send`, {
    method: 'POST',
    headers: buildHeaders(token, {
      'Content-Type': 'application/json',
    }),
    body: JSON.stringify({
      ad_id: adId,
      post_id: adId,
      receiver_id: receiverId,
      message: trimmedMessage,
    }),
  }, 10000);

  return parseJson(response);
}

