import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, LogOut, MapPin, Sparkles, User } from "lucide-react";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { INDIA_STATES, STYLE_OPTIONS } from "../utils/constants";
import IndiaLocationPicker from "../components/IndiaLocationPicker";

export default function ProfilePage() {
  const { user, setUser, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || "",
    style_preference: user?.style_preference || "Minimal",
    default_city:
      !user?.default_city || user.default_city === "London"
        ? "Delhi"
        : user.default_city,
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.updateProfile(form);
      setUser(res.user);
      showToast("Profile preferences updated.", "success");
    } catch (err) {
      showToast(err.message || "Could not update profile.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast("Signed out.", "info");
    navigate("/");
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="rounded-3xl bg-white border border-[#242424]/10 p-7 sm:p-8 soft-shadow space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#B9A7E8]/35 flex items-center justify-center text-xl font-semibold text-[#242424]">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="font-editorial text-3xl font-semibold text-[#242424]">
                {user?.name}
              </h1>
              <p className="text-sm text-[#242424]/60">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-full bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#F8F7F4] p-4">
            <p className="text-xs text-[#242424]/55">Wardrobe Pieces</p>
            <p className="font-editorial text-3xl font-semibold mt-0.5">
              {user?.wardrobe_count ?? 0}
            </p>
          </div>
          <div className="rounded-2xl bg-[#F8F7F4] p-4">
            <p className="text-xs text-[#242424]/55">Saved Favourites</p>
            <p className="font-editorial text-3xl font-semibold mt-0.5">
              {user?.favourites_count ?? 0}
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4 pt-2 border-t border-[#242424]/8">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#242424]/60 mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" /> Display Name
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#242424]/12 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#242424]/60 mb-1.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Default Style
              </label>
              <select
                value={form.style_preference}
                onChange={(e) =>
                  setForm({ ...form, style_preference: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#242424]/12 text-sm"
              >
                {STYLE_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#242424]/60 mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> India State (Weather)
              </label>
              <div className="flex items-center gap-2">
                <select
                  value={form.default_city}
                  onChange={(e) =>
                    setForm({ ...form, default_city: e.target.value })
                  }
                  className="flex-1 px-4 py-2.5 rounded-xl bg-[#F8F6F1] border border-[#E8E3DA] text-sm"
                >
                  {INDIA_STATES.map((st) => (
                    <option key={st.state} value={st.state}>
                      {st.state} ({st.capital})
                    </option>
                  ))}
                </select>
                <IndiaLocationPicker
                  value={form.default_city}
                  onChange={(stateName) =>
                    setForm({ ...form, default_city: stateName })
                  }
                  buttonLabel="Browse"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-full bg-[#242424] text-[#F8F7F4] text-sm font-medium hover:bg-[#383838] flex items-center gap-2"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            Save Profile
          </button>
        </form>
      </div>
    </div>
  );
}
