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
    `px-3.5 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center gap-1.5 ${
      isActive
        ? "bg-[#242424] text-[#F8F7F4] shadow-sm"
        : "text-[#242424]/75 hover:text-[#242424] hover:bg-[#E6DFD3]/50"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#242424]/8 bg-[#F8F7F4]/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-2xl bg-[#242424] text-[#F8F7F4] flex items-center justify-center relative overflow-hidden shadow-sm group-hover:scale-105 transition-transform">
            <Sparkles className="w-4 h-4 text-[#B9A7E8]" />
          </div>
          <div className="leading-none">
            <span className="font-semibold tracking-[0.14em] text-sm text-[#242424]">
              STYLEMATE
            </span>
            <span className="ml-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#B9A7E8]/35 text-[#242424]">
              AI
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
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
        <div className="hidden md:flex items-center gap-2.5">
          {user ? (
            <>
              <Link
                to="/profile"
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#242424]/10 hover:border-[#B9A7E8] transition-colors text-sm font-medium"
              >
                <span className="w-6 h-6 rounded-full bg-[#B9A7E8]/40 text-[#242424] flex items-center justify-center text-xs font-semibold">
                  {user.name?.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[110px] truncate">{user.name}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="p-2 rounded-full text-[#242424]/70 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              className="px-5 py-2.5 rounded-full bg-[#242424] text-[#F8F7F4] text-sm font-medium hover:bg-[#383838] transition-all shadow-sm"
            >
              Login
            </Link>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden p-2 rounded-xl bg-white border border-[#242424]/10 text-[#242424]"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-[#242424]/8 bg-[#F8F7F4] overflow-hidden"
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
                      className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-[#242424]/10 text-sm font-medium"
                    >
                      <User className="w-4 h-4 text-[#7E66C4]" />
                      Profile ({user.name})
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 text-rose-700 text-sm font-medium"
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
                    Login / Sign Up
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
