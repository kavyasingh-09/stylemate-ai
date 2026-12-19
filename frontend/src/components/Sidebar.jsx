import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Bookmark,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Heart,
  Layers,
  LayoutDashboard,
  LogOut,
  Settings,
  Shirt,
  Sparkles,
  X,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import ThemeToggle from "./ThemeToggle";

const MENU_ITEMS = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/wardrobe", label: "My Wardrobe", icon: Shirt },
  { to: "/stylist", label: "AI Stylist", icon: Sparkles },
  { to: "/mix-match", label: "Mix & Match", icon: Layers },
  { to: "/planner", label: "Outfit Planner", icon: Calendar },
  { to: "/moodboard", label: "Moodboard", icon: Bookmark },
  { to: "/favourites", label: "Favourites", icon: Heart },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/profile", label: "Settings", icon: Settings },
];

export default function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    showToast("Signed out of STYLEMATE AI.", "info");
    setMobileOpen(false);
    navigate("/");
  };

  const renderLinks = (isCollapsed = false, closeOnTap = false) => (
    <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
      {MENU_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={() => closeOnTap && setMobileOpen(false)}
          className={({ isActive }) =>
            `group relative flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-all duration-200 ${
              isActive
                ? "bg-[#252525] text-[#F8F6F1] shadow-sm"
                : "text-[#77736D] hover:text-[#252525] hover:bg-[#EEE9DF]/70"
            }`
          }
          title={isCollapsed ? item.label : undefined}
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.span
                  layoutId="sidebar-active-dot"
                  className="absolute left-1.5 w-1.5 h-5 rounded-full bg-[#C7B8E8]"
                />
              )}
              <item.icon
                className={`w-4 h-4 shrink-0 ${
                  isCollapsed ? "mx-auto" : "ml-1"
                } ${isActive ? "text-[#C7B8E8]" : "text-[#77736D] group-hover:text-[#252525]"}`}
              />
              {!isCollapsed && <span className="truncate">{item.label}</span>}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <>
      {/* Desktop / Tablet Sidebar */}
      <aside
        className={`hidden md:flex flex-col shrink-0 bg-white border-r border-[#E8E3DA] transition-all duration-300 sticky top-0 h-screen z-30 ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        <div className="h-18 px-4 flex items-center justify-between border-b border-[#E8E3DA]">
          <Link to="/" className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 rounded-2xl bg-[#252525] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-[#C7B8E8]" />
            </div>
            {!collapsed && (
              <div className="leading-none">
                <span className="font-semibold tracking-[0.16em] text-xs text-[#252525]">
                  STYLEMATE
                </span>
                <span className="ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#C7B8E8]/55 text-[#252525]">
                  AI
                </span>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="p-1.5 rounded-xl text-[#77736D] hover:text-[#252525] hover:bg-[#EEE9DF]/70 transition-colors"
            aria-label="Toggle sidebar"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        {renderLinks(collapsed, false)}

        {/* User Footer */}
        <div className="p-3 border-t border-[#E8E3DA] space-y-2">
          <div className={`flex ${collapsed ? "justify-center" : "px-1"}`}>
            <ThemeToggle compact={collapsed} />
          </div>
          <Link
            to="/profile"
            className={`flex items-center gap-2.5 p-2 rounded-2xl hover:bg-[#F8F6F1] transition-colors ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <div className="w-8 h-8 rounded-full bg-[#C7B8E8]/60 text-[#252525] flex items-center justify-center text-xs font-semibold shrink-0">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#252525] truncate">
                  {user?.name}
                </p>
                <p className="text-[11px] text-[#77736D] truncate">
                  {user?.style_preference} Style
                </p>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-2xl text-xs font-medium text-[#77736D] hover:text-rose-600 hover:bg-rose-50 transition-colors ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#252525]/45 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="relative w-72 max-w-[82vw] bg-white h-full flex flex-col border-r border-[#E8E3DA] z-10"
            >
              <div className="h-16 px-4 flex items-center justify-between border-b border-[#E8E3DA]">
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2"
                >
                  <div className="w-8 h-8 rounded-xl bg-[#252525] flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-[#C7B8E8]" />
                  </div>
                  <span className="font-semibold tracking-[0.16em] text-xs text-[#252525]">
                    STYLEMATE AI
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-xl text-[#77736D] hover:text-[#252525]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderLinks(false, true)}
              <div className="p-3 border-t border-[#E8E3DA]">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs font-medium text-rose-700 bg-rose-50"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
