const API_BASE = "/api";

export function getToken() {
  return localStorage.getItem("stylemate_token");
}

export function setToken(token) {
  if (token) {
    localStorage.setItem("stylemate_token", token);
  } else {
    localStorage.removeItem("stylemate_token");
  }
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = { ...(options.headers || {}) };

  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const text = await response.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { detail: text || "Unexpected server response" };
  }

  if (!response.ok) {
    if (response.status === 401) {
      setToken(null);
    }
    const err = new Error(data.detail || "Something went wrong");
    err.status = response.status;
    throw err;
  }

  return data;
}

export const api = {
  // Auth
  register: (payload) =>
    request("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload) =>
    request("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  me: () => request("/auth/me"),
  updateProfile: (payload) =>
    request("/auth/profile", { method: "PUT", body: JSON.stringify(payload) }),
  logout: () => request("/auth/logout", { method: "POST" }),

  // Wardrobe
  getWardrobe: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v && v !== "All") qs.set(k, v);
    });
    const query = qs.toString() ? `?${qs.toString()}` : "";
    return request(`/wardrobe${query}`);
  },
  analyzeImage: (file) => {
    const formData = new FormData();
    formData.append("image", file);
    return request("/wardrobe/analyze", { method: "POST", body: formData });
  },
  addClothingItem: (formData) =>
    request("/wardrobe", { method: "POST", body: formData }),
  getClothingDetail: (id) => request(`/wardrobe/${id}`),
  updateClothingItem: (id, formData) =>
    request(`/wardrobe/${id}`, { method: "PUT", body: formData }),
  deleteClothingItem: (id) =>
    request(`/wardrobe/${id}`, { method: "DELETE" }),
  seedStarterWardrobe: () =>
    request("/wardrobe/seed-starter", { method: "POST" }),

  // Outfits & AI Stylist
  generateOutfits: (payload) =>
    request("/outfits/generate", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  listOutfits: () => request("/outfits"),
  getOutfitDetail: (id) => request(`/outfits/${id}`),
  saveFavourite: (id) =>
    request(`/outfits/${id}/favourite`, { method: "POST" }),
  removeFavourite: (id) =>
    request(`/outfits/${id}/favourite`, { method: "DELETE" }),
  listFavourites: () => request("/outfits/favourites/list"),
  wearOutfit: (id) => request(`/outfits/${id}/wear`, { method: "POST" }),

  // Weather
  getWeather: (city) => {
    const query = city ? `?city=${encodeURIComponent(city)}` : "";
    return request(`/weather${query}`);
  },

  // Analytics
  getAnalytics: () => request("/analytics"),
};
