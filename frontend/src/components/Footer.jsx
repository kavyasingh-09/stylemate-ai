import React from "react";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-[#E8E3DA] bg-gradient-to-b from-[#EEE9DF]/70 via-[#F8F6F1] to-[#EFE8FA]/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#252525] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-[#C7B8E8]" />
              </div>
              <span className="font-semibold tracking-[0.18em] text-sm text-[#252525]">
                STYLEMATE AI
              </span>
            </div>
            <p className="text-sm text-[#77736D] max-w-sm leading-relaxed">
              Your wardrobe, reimagined with the power of AI. Organize your
              pieces with computer vision, explore colour harmony, and style
              effortlessly for every forecast.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#77736D]">
              Studio
            </h4>
            <ul className="space-y-2.5 text-sm text-[#252525]/80">
              <li>
                <Link to="/dashboard" className="hover:text-[#252525] transition-colors">
                  Overview
                </Link>
              </li>
              <li>
                <Link to="/wardrobe" className="hover:text-[#252525] transition-colors">
                  My Wardrobe
                </Link>
              </li>
              <li>
                <Link to="/stylist" className="hover:text-[#252525] transition-colors">
                  AI Stylist
                </Link>
              </li>
              <li>
                <Link to="/mix-match" className="hover:text-[#252525] transition-colors">
                  Mix & Match
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#77736D]">
              Curation
            </h4>
            <ul className="space-y-2.5 text-sm text-[#252525]/80">
              <li>
                <Link to="/planner" className="hover:text-[#252525] transition-colors">
                  Outfit Planner
                </Link>
              </li>
              <li>
                <Link to="/moodboard" className="hover:text-[#252525] transition-colors">
                  Moodboard
                </Link>
              </li>
              <li>
                <Link to="/favourites" className="hover:text-[#252525] transition-colors">
                  Favourites
                </Link>
              </li>
              <li>
                <Link to="/analytics" className="hover:text-[#252525] transition-colors">
                  Analytics
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#77736D]">
              Technology
            </h4>
            <ul className="space-y-2 text-sm text-[#252525]/80">
              <li>
                <Link to="/about" className="hover:text-[#252525] transition-colors">
                  How the AI Works
                </Link>
              </li>
              <li>
                <Link to="/auth" className="hover:text-[#252525] transition-colors">
                  Try Live Demo
                </Link>
              </li>
              <li className="text-xs text-[#77736D] pt-1 leading-relaxed">
                TensorFlow MobileNetV2 · OpenCV GrabCut · Scikit-Learn K-Means · FastAPI
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#E8E3DA] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#77736D]">
          <p>© {new Date().getFullYear()} STYLEMATE AI. Editorial Wardrobe Studio.</p>
          <p>Designed with minimalism, colour harmony & real ML pipelines.</p>
        </div>
      </div>
    </footer>
  );
}
