const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const TOKEN_KEY = 'cms_admin_token';
const USER_KEY = 'cms_admin_user';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveAuthSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function apiRequest(endpoint, options = {}) {
  const token = getStoredToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      'Unable to connect to the server. Make sure the backend is running on port 5000.'
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || 'Something went wrong. Please try again.');
    error.status = response.status;
    throw error;
  }

  return data;
}

// Authentication APIs
export function loginAdmin(credentials) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export function fetchCurrentAdmin() {
  return apiRequest('/auth/me');
}

// Parcel APIs
export function trackParcelById(trackingId) {
  return apiRequest(`/parcels/track/${encodeURIComponent(trackingId.trim())}`);
}

export function fetchDashboardStats() {
  return apiRequest('/parcels/stats');
}

export function fetchParcels(params = {}) {
  const query = new URLSearchParams();
  if (params.status && params.status !== 'All') {
    query.set('status', params.status);
  }
  if (params.search && params.search.trim()) {
    query.set('search', params.search.trim());
  }
  const queryString = query.toString();
  return apiRequest(`/parcels${queryString ? `?${queryString}` : ''}`);
}

export function bookParcel(parcelData) {
  return apiRequest('/parcels', {
    method: 'POST',
    body: JSON.stringify(parcelData),
  });
}

export function updateParcelStatus(parcelId, payload) {
  return apiRequest(`/parcels/${parcelId}/status`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

// Pickup Scheduling APIs
export function fetchPickups() {
  return apiRequest('/pickups');
}

export function schedulePickup(pickupData) {
  return apiRequest('/pickups', {
    method: 'POST',
    body: JSON.stringify(pickupData),
  });
}

export function updatePickupStatus(pickupId, status) {
  return apiRequest(`/pickups/${pickupId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}
