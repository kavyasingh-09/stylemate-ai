import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Menu, Sparkles, X } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const publicLinks = [
    { to: "/", label: "Home" },
    { to: "/about", label: "About AI" },
    ...(user
      ? [
          { to: "/dashboard", label: "Dashboard" },
          { to: "/wardrobe", label: "My Wardrobe" },
          { to: "/stylist", label: "AI Stylist" },
        ]
      : []),
  ];

  const linkClass = ({ isActive }) =>
    `px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 ${
      isActive
        ? "bg-[#252525] text-[#F8F6F1]"
        : "text-[#77736D] hover:text-[#252525] hover:bg-[#EEE9DF]/70"
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#F8F6F1]/90 backdrop-blur-md border-b border-[#E8E3DA]">
      <div className="h-[3px] w-full bg-gradient-to-r from-[#C7B8E8] via-[#E08A73] to-[#7BA895]" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-2xl bg-[#252525] flex items-center justify-center group-hover:scale-105 transition-transform">
            <Sparkles className="w-4 h-4 text-[#C7B8E8]" />
          </div>
          <div className="leading-none flex items-center gap-1.5">
            <span className="font-semibold tracking-[0.18em] text-xs sm:text-sm text-[#252525]">
              STYLEMATE
            </span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#C7B8E8]/55 text-[#252525] tracking-wider">
              AI
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-1">
          {publicLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={linkClass}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right CTA */}
        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />
          {user ? (
            <Link
              to="/dashboard"
              className="px-5 py-2.5 rounded-full bg-[#252525] text-[#F8F6F1] text-xs sm:text-sm font-medium hover:bg-[#3a3a3a] transition-all flex items-center gap-2"
            >
              Open Studio
              <ArrowRight className="w-3.5 h-3.5 text-[#C7B8E8]" />
            </Link>
          ) : (
            <>
              <Link
                to="/auth"
                className="px-4 py-2 text-xs sm:text-sm font-medium text-[#252525] hover:text-[#77736D] transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/auth"
                className="px-5 py-2.5 rounded-full bg-[#252525] text-[#F8F6F1] text-xs sm:text-sm font-medium hover:bg-[#3a3a3a] transition-all flex items-center gap-2"
              >
                Get Started
                <ArrowRight className="w-3.5 h-3.5 text-[#C7B8E8]" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <div className="md:hidden flex items-center gap-2">
          <ThemeToggle compact />
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="p-2 rounded-xl bg-white border border-[#E8E3DA] text-[#252525]"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-[#E8E3DA] overflow-hidden"
          >
            <div className="px-4 py-4 space-y-2">
              {publicLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block px-4 py-2.5 rounded-2xl text-sm font-medium ${
                      isActive
                        ? "bg-[#252525] text-[#F8F6F1]"
                        : "text-[#77736D] hover:bg-[#F8F6F1]"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to={user ? "/dashboard" : "/auth"}
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center mt-2 px-5 py-3 rounded-full bg-[#252525] text-[#F8F6F1] text-sm font-medium"
              >
                {user ? "Open Studio" : "Sign In / Get Started"}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
