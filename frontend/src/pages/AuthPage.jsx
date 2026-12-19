import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, Eye, EyeOff, Loader2, Sparkles } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { INDIA_STATES, STYLE_OPTIONS } from "../utils/constants";

export default function AuthPage() {
  const { login, register, demoLogin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/dashboard";

  const [mode, setMode] = useState("login");
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    style_preference: "Minimal",
    default_city: "Delhi",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email.includes("@")) {
      showToast("Please enter a valid email address.", "error");
      return;
    }
    if (mode === "register" && form.password.length < 6) {
      showToast("Password must be at least 6 characters long.", "error");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "login") {
        await login({ email: form.email, password: form.password });
        showToast("Welcome back to STYLEMATE AI!", "success");
      } else {
        await register(form);
        showToast("Account created! Welcome to your digital wardrobe.", "success");
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      showToast(err.message || "Authentication failed.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[2.4rem] bg-white border border-[#242424]/10 soft-shadow-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12"
      >
        {/* Left Editorial Atelier Panel */}
        <div className="lg:col-span-5 bg-[#242424] text-[#F8F7F4] p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-[#B9A7E8]/25 blur-3xl pointer-events-none" />
          <div className="space-y-4 relative">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-[#B9A7E8]">
              <Sparkles className="w-3.5 h-3.5" /> STYLEMATE AI Studio
            </div>
            <h2 className="font-editorial text-4xl font-semibold leading-tight">
              Dress with clarity, colour harmony & zero guesswork.
            </h2>
            <p className="text-sm text-[#F8F7F4]/70 leading-relaxed">
              Your personal digital closet with automatic studio cutouts,
              AI outfit recommendations, and 7-day weather planning.
            </p>
          </div>

          <div className="space-y-3 pt-8 relative">
            {[
              "MobileNetV2 garment classification",
              "OpenCV GrabCut studio cutouts",
              "7-day weather planner & trip capsules",
            ].map((point) => (
              <div key={point} className="flex items-center gap-2.5 text-xs text-[#F8F7F4]/85">
                <span className="w-5 h-5 rounded-full bg-[#B9A7E8]/25 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-[#B9A7E8]" />
                </span>
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-7 sm:p-10">
          <div className="space-y-1.5 mb-6">
            <h1 className="font-editorial text-3xl font-semibold text-[#242424]">
              {mode === "login" ? "Welcome Back" : "Create Your Studio"}
            </h1>
            <p className="text-sm text-[#242424]/60">
              {mode === "login"
                ? "Sign in to access your wardrobe and AI stylist."
                : "Start organizing your clothes with computer vision."}
            </p>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 p-1 rounded-full bg-[#F1EFEA] mb-6">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`py-2 rounded-full text-xs font-semibold transition-all ${
                mode === "login"
                  ? "bg-[#242424] text-[#F8F7F4] shadow-sm"
                  : "text-[#242424]/65"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`py-2 rounded-full text-xs font-semibold transition-all ${
                mode === "register"
                  ? "bg-[#242424] text-[#F8F7F4] shadow-sm"
                  : "text-[#242424]/65"
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#242424]/60 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Kavya Singh"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#242424]/12 focus:outline-none focus:border-[#7E66C4] text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#242424]/60 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="kavya@stylemate.ai"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#242424]/12 focus:outline-none focus:border-[#7E66C4] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#242424]/60 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  required
                  minLength={mode === "register" ? 6 : 1}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder={mode === "register" ? "At least 6 characters" : "Enter password"}
                  className="w-full px-4 py-2.5 pr-10 rounded-xl bg-[#F8F7F4] border border-[#242424]/12 focus:outline-none focus:border-[#7E66C4] text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#242424]/45 hover:text-[#242424]"
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === "register" && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#242424]/60 mb-1.5">
                    Style Aesthetic
                  </label>
                  <select
                    value={form.style_preference}
                    onChange={(e) =>
                      setForm({ ...form, style_preference: e.target.value })
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F8F7F4] border border-[#242424]/12 text-sm"
                  >
                    {STYLE_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#242424]/60 mb-1.5">
                    Where from India?
                  </label>
                  <select
                    value={form.default_city}
                    onChange={(e) =>
                      setForm({ ...form, default_city: e.target.value })
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F8F6F1] border border-[#E8E3DA] text-sm"
                  >
                    {INDIA_STATES.map((st) => (
                      <option key={st.state} value={st.state}>
                        {st.state} ({st.capital})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || demoLoading}
              className="w-full py-3 rounded-full bg-[#242424] text-[#F8F7F4] text-sm font-medium hover:bg-[#383838] disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-2"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#242424]/10" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-3 text-[#242424]/45 font-medium">
                Instant Preview
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={demoLoading || submitting}
            onClick={async () => {
              setDemoLoading(true);
              try {
                await demoLogin();
                showToast("Signed in to the pre-seeded Guest Demo Studio!", "success");
                navigate(redirectTo, { replace: true });
              } catch (err) {
                showToast(err.message || "Could not launch demo studio.", "error");
              } finally {
                setDemoLoading(false);
              }
            }}
            className="w-full py-3 rounded-full bg-gradient-to-r from-[#B9A7E8]/35 to-[#E6DFD3]/55 hover:from-[#B9A7E8]/55 hover:to-[#E6DFD3]/80 text-[#242424] text-sm font-semibold transition-all flex items-center justify-center gap-2 border border-[#7E66C4]/25"
          >
            {demoLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4 text-[#7E66C4]" />
            )}
            {demoLoading ? "Preparing Demo Wardrobe..." : "Try Live Demo (1-Click Guest)"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
