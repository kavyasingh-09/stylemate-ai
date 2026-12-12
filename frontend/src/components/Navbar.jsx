import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Calendar,
  Heart,
  LogOut,
  Menu,
  Shirt,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    showToast("Signed out of STYLEMATE AI.", "info");
    setMobileOpen(false);
    navigate("/");
  };

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/wardrobe", label: "My Wardrobe", icon: Shirt },
    { to: "/stylist", label: "AI Stylist", icon: Sparkles },
    ...(user
      ? [
          { to: "/planner", label: "Planner", icon: Calendar },
          { to: "/favourites", label: "Favourites", icon: Heart },
          { to: "/analytics", label: "Analytics", icon: BarChart3 },
        ]
      : []),
    { to: "/about", label: "About" },
  ];

  const linkClass = ({ isActive }) =>
    `relative px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 flex items-center gap-1.5 ${
      isActive
        ? "bg-[#242424] text-[#F8F7F4] shadow-sm"
        : "text-[#242424]/70 hover:text-[#242424] hover:bg-[#E6DFD3]/55"
    }`;

  return (
    <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3">
      <div className="max-w-7xl mx-auto rounded-full glass-panel soft-shadow px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-full bg-[#242424] text-[#F8F7F4] flex items-center justify-center relative overflow-hidden shadow-sm group-hover:scale-105 transition-transform">
            <Sparkles className="w-4 h-4 text-[#B9A7E8]" />
          </div>
          <div className="leading-none flex items-center gap-1.5">
            <span className="font-semibold tracking-[0.16em] text-xs sm:text-sm text-[#242424]">
              STYLEMATE
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gradient-to-r from-[#B9A7E8]/55 to-[#E6DFD3] text-[#242424] tracking-wider">
              AI
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#F8F7F4]/80 p-1 rounded-full border border-[#242424]/6">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={linkClass}
            >
              {item.icon && <item.icon className="w-3.5 h-3.5" />}
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Auth Actions */}
        <div className="hidden lg:flex items-center gap-2">
          {user ? (
            <>
              <Link
                to="/profile"
                className="flex items-center gap-2 pl-1.5 pr-3.5 py-1 rounded-full bg-[#F8F7F4] border border-[#242424]/10 hover:border-[#7E66C4]/50 transition-colors text-xs font-semibold"
              >
                <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#B9A7E8] to-[#7E66C4] text-white flex items-center justify-center text-xs font-semibold">
                  {user.name?.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[110px] truncate">{user.name}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="p-2 rounded-full text-[#242424]/65 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              className="px-5 py-2 rounded-full bg-[#242424] text-[#F8F7F4] text-xs sm:text-sm font-medium hover:bg-[#383838] transition-all shadow-sm flex items-center gap-2"
            >
              <span>Studio Login</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#B9A7E8]" />
            </Link>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden p-2 rounded-full bg-[#F8F7F4] border border-[#242424]/10 text-[#242424]"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            className="lg:hidden max-w-7xl mx-auto mt-2 rounded-3xl glass-panel soft-shadow-lg overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1.5">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  onClick={() => setMobileOpen(false)}
                  className={linkClass}
                >
                  {item.icon && <item.icon className="w-4 h-4" />}
                  {item.label}
                </NavLink>
              ))}
              <div className="pt-3 mt-2 border-t border-[#242424]/10 flex flex-col gap-2">
                {user ? (
                  <>
                    <Link
                      to="/profile"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-white border border-[#242424]/10 text-sm font-medium"
                    >
                      <User className="w-4 h-4 text-[#7E66C4]" />
                      Profile ({user.name})
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-rose-50 text-rose-700 text-sm font-medium"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </>
                ) : (
                  <Link
                    to="/auth"
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center px-5 py-2.5 rounded-full bg-[#242424] text-[#F8F7F4] text-sm font-medium"
                  >
                    Studio Login / Sign Up
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
