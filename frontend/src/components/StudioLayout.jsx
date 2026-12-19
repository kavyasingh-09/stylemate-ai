import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, Sparkles } from "lucide-react";
import Sidebar from "./Sidebar";
import ThemeToggle from "./ThemeToggle";

export default function StudioLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#F8F6F1] text-[#252525]">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Bar */}
        <header className="md:hidden sticky top-0 z-30 h-16 px-4 bg-white/90 backdrop-blur-md border-b border-[#E8E3DA] flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-xl bg-[#F8F6F1] border border-[#E8E3DA]"
            aria-label="Open studio navigation"
          >
            <Menu className="w-5 h-5 text-[#252525]" />
          </button>

          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-[#252525] flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-[#C7B8E8]" />
            </div>
            <span className="font-semibold tracking-[0.15em] text-xs">
              STYLEMATE AI
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <Link
              to="/stylist"
              className="px-3 py-1.5 rounded-full bg-[#C7B8E8]/50 text-[#252525] text-[11px] font-semibold"
            >
              Style
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-10 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
