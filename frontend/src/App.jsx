import React from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { AuthProvider } from "./hooks/useAuth";
import { ToastProvider } from "./hooks/useToast";
import { ThemeProvider } from "./hooks/useTheme";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import StudioLayout from "./components/StudioLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import FloatingAssistant from "./components/FloatingAssistant";

import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import AboutPage from "./pages/AboutPage";
import DashboardPage from "./pages/DashboardPage";
import WardrobePage from "./pages/WardrobePage";
import AIStylistPage from "./pages/AIStylistPage";
import MixMatchPage from "./pages/MixMatchPage";
import MoodboardPage from "./pages/MoodboardPage";
import PlannerPage from "./pages/PlannerPage";
import FavouritesPage from "./pages/FavouritesPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import ProfilePage from "./pages/ProfilePage";

function PublicShell({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6F1] text-[#252525]">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

function StudioRoute({ children }) {
  return (
    <ProtectedRoute>
      <StudioLayout>{children}</StudioLayout>
    </ProtectedRoute>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.18 }}
      >
        <Routes location={location}>
          {/* Public Editorial Pages */}
          <Route
            path="/"
            element={
              <PublicShell>
                <LandingPage />
              </PublicShell>
            }
          />
          <Route
            path="/auth"
            element={
              <PublicShell>
                <AuthPage />
              </PublicShell>
            }
          />
          <Route
            path="/about"
            element={
              <PublicShell>
                <AboutPage />
              </PublicShell>
            }
          />

          {/* Authenticated Studio Pages with Left Sidebar */}
          <Route
            path="/dashboard"
            element={
              <StudioRoute>
                <DashboardPage />
              </StudioRoute>
            }
          />
          <Route
            path="/wardrobe"
            element={
              <StudioRoute>
                <WardrobePage />
              </StudioRoute>
            }
          />
          <Route
            path="/stylist"
            element={
              <StudioRoute>
                <AIStylistPage />
              </StudioRoute>
            }
          />
          <Route
            path="/mix-match"
            element={
              <StudioRoute>
                <MixMatchPage />
              </StudioRoute>
            }
          />
          <Route
            path="/moodboard"
            element={
              <StudioRoute>
                <MoodboardPage />
              </StudioRoute>
            }
          />
          <Route
            path="/planner"
            element={
              <StudioRoute>
                <PlannerPage />
              </StudioRoute>
            }
          />
          <Route
            path="/favourites"
            element={
              <StudioRoute>
                <FavouritesPage />
              </StudioRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <StudioRoute>
                <AnalyticsPage />
              </StudioRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <StudioRoute>
                <ProfilePage />
              </StudioRoute>
            }
          />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <AnimatedRoutes />
            <FloatingAssistant />
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
