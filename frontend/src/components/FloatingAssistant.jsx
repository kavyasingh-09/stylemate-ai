import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, MessageSquare, Send, Sparkles, X } from "lucide-react";
import { api, resolveAssetUrl } from "../services/api";
import { useAuth } from "../hooks/useAuth";

const SAMPLE_QUESTIONS = [
  "What should I wear to college tomorrow?",
  "Suggest a party outfit",
  "How can I style my white shirt?",
  "Suggest an outfit for rainy weather",
];

export default function FloatingAssistant({ onSelectOutfit }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hello! I'm your STYLEMATE AI personal stylist. Ask me what to wear for an occasion, weather condition, or how to style a specific piece in your closet.",
      outfits: [],
    },
  ]);

  const sendMessage = async (textToSend) => {
    const query = (textToSend || input).trim();
    if (!query || loading) return;

    if (!user) {
      setOpen(false);
      navigate("/auth");
      return;
    }

    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: query }]);
    setLoading(true);
    try {
      const res = await api.stylistChat({ message: query });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: res.reply,
          outfits: res.outfits || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: err.message || "I couldn't reach the styling engine right now.",
          outfits: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            className="mb-3 w-[340px] sm:w-[390px] max-w-[calc(100vw-2.5rem)] rounded-3xl bg-white border border-[#E8E3DA] soft-shadow-lg overflow-hidden flex flex-col max-h-[560px]"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-[#252525] text-[#F8F6F1] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#C7B8E8] text-[#252525] flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold leading-none">
                    STYLEMATE AI Stylist
                  </p>
                  <p className="text-[11px] text-[#F8F6F1]/65 mt-1">
                    Connected to your live wardrobe
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/10 transition-colors"
                aria-label="Close AI assistant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 p-4 space-y-3 overflow-y-auto bg-[#F8F6F1]/65">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[#252525] text-[#F8F6F1]"
                        : "bg-white border border-[#E8E3DA] text-[#252525]"
                    }`}
                  >
                    {msg.text.replace(/\*\*/g, "")}
                  </div>

                  {msg.outfits?.length > 0 && (
                    <div className="mt-2 space-y-2 w-full">
                      {msg.outfits.map((out) => (
                        <div
                          key={out.id}
                          onClick={() => {
                            if (onSelectOutfit) {
                              onSelectOutfit(out);
                            } else {
                              setOpen(false);
                              navigate("/stylist");
                            }
                          }}
                          className="rounded-2xl bg-white border border-[#E8E3DA] p-2.5 cursor-pointer hover:border-[#C7B8E8] transition-colors space-y-2"
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-semibold text-[#252525] truncate">
                              {out.outfit_name}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-[#C7B8E8]/50 font-semibold shrink-0">
                              {out.score}%
                            </span>
                          </div>
                          <div className="flex gap-1.5">
                            {(out.items || []).slice(0, 4).map((it) => (
                              <img
                                key={it.id}
                                src={resolveAssetUrl(it.image_url)}
                                alt={it.clothing_name}
                                title={it.clothing_name}
                                className="w-11 h-14 rounded-lg object-cover border border-[#E8E3DA]"
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-[#77736D] px-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#252525]" />
                  <span>Curating from your wardrobe...</span>
                </div>
              )}

              {/* Quick Suggestions */}
              {messages.length <= 2 && !loading && (
                <div className="pt-2 space-y-1.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#77736D]">
                    Try asking
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SAMPLE_QUESTIONS.map((q) => (
                      <button
                        type="button"
                        key={q}
                        onClick={() => sendMessage(q)}
                        className="text-left text-[11px] px-2.5 py-1.5 rounded-xl bg-white border border-[#E8E3DA] hover:bg-[#C7B8E8]/35 transition-colors text-[#252525]"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-3 bg-white border-t border-[#E8E3DA] flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  user ? "Ask your AI stylist..." : "Sign in to chat with AI..."
                }
                className="flex-1 px-3.5 py-2 rounded-full bg-[#F8F6F1] border border-[#E8E3DA] text-xs focus:outline-none focus:border-[#C7B8E8]"
              />
              <button
                type="submit"
                disabled={loading}
                className="p-2.5 rounded-full bg-[#252525] text-[#F8F6F1] hover:bg-[#3a3a3a] disabled:opacity-50 transition-colors"
                aria-label="Send message"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="ml-auto flex items-center gap-2 px-4 py-3.5 rounded-full bg-[#252525] text-[#F8F6F1] soft-shadow-lg hover:scale-105 transition-all border border-[#E8E3DA]/20"
        aria-label="Open AI Stylist Assistant"
      >
        {open ? (
          <X className="w-5 h-5 text-[#C7B8E8]" />
        ) : (
          <MessageSquare className="w-5 h-5 text-[#C7B8E8]" />
        )}
        <span className="text-xs font-semibold hidden sm:inline">
          {open ? "Close Stylist" : "Ask AI Stylist"}
        </span>
      </button>
    </div>
  );
}
