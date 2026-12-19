const BACKEND_ORIGIN = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const API_BASE = `${BACKEND_ORIGIN}/api`;

export function resolveAssetUrl(path) {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("blob:")) {
    return path;
  }
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${BACKEND_ORIGIN}${clean}`;
}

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
  demoLogin: () => request("/auth/demo", { method: "POST" }),
  me: () => request("/auth/me"),
  updateProfile: (payload) =>
    request("/auth/profile", { method: "PUT", body: JSON.stringify(payload) }),
  logout: () => request("/auth/logout", { method: "POST" }),

  // Dashboard & AI Assistant
  getDashboard: () => request("/dashboard"),
  stylistChat: (payload) =>
    request("/stylist/chat", { method: "POST", body: JSON.stringify(payload) }),

  // Wardrobe
  getWardrobe: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "" && v !== "All" && v !== false) {
        qs.set(k, String(v));
      }
    });
    const query = qs.toString() ? `?${qs.toString()}` : "";
    return request(`/wardrobe${query}`);
  },
  toggleClothingFavourite: (id) =>
    request(`/wardrobe/${id}/favourite`, { method: "PATCH" }),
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
  generateCapsule: (payload) =>
    request("/outfits/capsule", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  swapOutfitItem: (outfitId, payload) =>
    request(`/outfits/${outfitId}/swap`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  createCustomOutfit: (payload) =>
    request("/outfits/custom", {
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

  // Moodboard
  listMoodboard: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.collection && params.collection !== "All") qs.set("collection", params.collection);
    if (params.saved_only) qs.set("saved_only", "true");
    const query = qs.toString() ? `?${qs.toString()}` : "";
    return request(`/moodboard${query}`);
  },
  createMoodboardItem: (payload) =>
    request("/moodboard", { method: "POST", body: JSON.stringify(payload) }),
  updateMoodboardItem: (id, payload) =>
    request(`/moodboard/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteMoodboardItem: (id) =>
    request(`/moodboard/${id}`, { method: "DELETE" }),

  // Weekly Planner
  getPlanner: (city) => {
    const query = city ? `?city=${encodeURIComponent(city)}` : "";
    return request(`/planner${query}`);
  },
  assignPlan: (payload) =>
    request("/planner", { method: "POST", body: JSON.stringify(payload) }),
  removePlan: (planDate) =>
    request(`/planner/${encodeURIComponent(planDate)}`, { method: "DELETE" }),
};
