import React from "react";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-[#242424]/10 bg-[#F1EFEA]/70 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#242424] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-[#B9A7E8]" />
              </div>
              <span className="font-semibold tracking-[0.14em] text-sm">
                STYLEMATE AI
              </span>
            </div>
            <p className="text-sm text-[#242424]/65 max-w-md leading-relaxed">
              An intelligent digital wardrobe powered by computer vision, colour
              harmony science, and weather-aware styling to help you dress
              effortlessly from the pieces you already own.
            </p>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#242424]/50">
              Platform
            </h4>
            <ul className="space-y-2 text-sm text-[#242424]/75">
              <li>
                <Link to="/wardrobe" className="hover:text-[#242424] transition-colors">
                  My Digital Wardrobe
                </Link>
              </li>
              <li>
                <Link to="/stylist" className="hover:text-[#242424] transition-colors">
                  AI Outfit Stylist
                </Link>
              </li>
              <li>
                <Link to="/planner" className="hover:text-[#242424] transition-colors">
                  Weekly Planner
                </Link>
              </li>
              <li>
                <Link to="/favourites" className="hover:text-[#242424] transition-colors">
                  Saved Favourites
                </Link>
              </li>
              <li>
                <Link to="/analytics" className="hover:text-[#242424] transition-colors">
                  Wardrobe Analytics
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#242424]/50">
              Architecture
            </h4>
            <ul className="space-y-2 text-sm text-[#242424]/75">
              <li>
                <Link to="/about" className="hover:text-[#242424] transition-colors">
                  How the AI Works
                </Link>
              </li>
              <li>
                <Link to="/auth" className="hover:text-[#242424] transition-colors">
                  Create Account
                </Link>
              </li>
              <li className="text-xs text-[#242424]/55 pt-1">
                TensorFlow MobileNetV2 · OpenCV · Scikit-Learn · FastAPI
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#242424]/8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#242424]/55">
          <p>© {new Date().getFullYear()} STYLEMATE AI. Intelligent Wardrobe Studio.</p>
          <p>Crafted with editorial minimalism & real ML pipelines.</p>
        </div>
      </div>
    </footer>
  );
}
