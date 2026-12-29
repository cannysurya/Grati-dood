"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import Link from "next/link";
import {
  Heart,
  ImagePlus,
  Lock,
  MailOpen,
  Send,
  Sparkles,
  Trash2,
  X,
  CheckCircle2,
} from "lucide-react";
import { LetterCard, LetterCardData } from "./LetterCard";
import { CATEGORIES, EFFECTS, FONTS, SIGN_OFFS, THEMES, getTheme } from "@/lib/styles";

interface LetterResponse {
  locked: boolean;
  slug?: string;
  type?: string;
  recipientName?: string;
  senderName?: string;
  themeId?: string;
  letter?: LetterCardData & { id: number; slug: string; effectId: string };
  replies?: (LetterCardData & { id: number; slug: string })[];
}

export function EnvelopeReveal({ slug }: { slug: string }) {
  const [data, setData] = useState<LetterResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pin, setPin] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [opened, setOpened] = useState(false);

  // Reply composer state
  const [showReply, setShowReply] = useState(false);
  const [replyType, setReplyType] = useState("gratitude");
  const [replyTitle, setReplyTitle] = useState("");
  const [replyBody, setReplyBody] = useState("");
  const [replySender, setReplySender] = useState("");
  const [replySignOff, setReplySignOff] = useState("With warmth,");
  const [replyTheme, setReplyTheme] = useState("pastel-bloom");
  const [replyFont, setReplyFont] = useState("script");
  const [replyPhotos, setReplyPhotos] = useState<{ url: string; caption: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);
  const [replySent, setReplySent] = useState(false);

  async function fetchLetter() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/letters/${slug}`);
      if (!res.ok) {
        setError(res.status === 404 ? "This letter could not be found." : "Failed to load letter.");
        setLoading(false);
        return;
      }
      const json: LetterResponse = await res.json();
      setData(json);
      if (!json.locked && json.letter) {
        setReplySender(json.letter.recipientName);
      }
    } catch {
      setError("Network error while loading your letter.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchLetter();
  }, [slug]);

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    setUnlocking(true);
    setError("");
    try {
      const res = await fetch(`/api/letters/${slug}/unlock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Incorrect passphrase");
        setUnlocking(false);
        return;
      }
      await fetchLetter();
    } catch {
      setError("Failed to verify passphrase");
    } finally {
      setUnlocking(false);
    }
  }

  function triggerEffect(effectId: string) {
    if (effectId === "none") return;
    if (effectId === "sparkles") {
      confetti({
        particleCount: 70,
        spread: 70,
        origin: { y: 0.55 },
        colors: ["#fbbf24", "#fde68a", "#ffffff", "#f59e0b"],
      });
    } else if (effectId === "hearts") {
      confetti({
        particleCount: 65,
        spread: 80,
        origin: { y: 0.55 },
        colors: ["#f43f5e", "#ec4899", "#fda4af", "#ffffff"],
      });
    } else {
      confetti({
        particleCount: 90,
        spread: 85,
        origin: { y: 0.55 },
      });
    }
  }

  function handleOpenEnvelope() {
    setOpened(true);
    if (data?.letter) {
      triggerEffect(data.letter.effectId);
    }
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const json = await res.json();
      if (res.ok && json.url) {
        setReplyPhotos((prev) => [...prev, { url: json.url, caption: "" }]);
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleSendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!replyTitle.trim() || !replyBody.trim()) return;
    setSendingReply(true);
    try {
      const res = await fetch(`/api/letters/${slug}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: replyType,
          title: replyTitle,
          body: replyBody,
          senderName: replySender,
          signOff: replySignOff,
          themeId: replyTheme,
          fontId: replyFont,
          photos: replyPhotos,
        }),
      });
      if (res.ok) {
        setReplySent(true);
        setShowReply(false);
        setReplyTitle("");
        setReplyBody("");
        setReplyPhotos([]);
        triggerEffect("hearts");
        await fetchLetter();
      }
    } finally {
      setSendingReply(false);
    }
  }

  const theme = getTheme(data?.letter?.themeId || data?.themeId || "aurora-pop");

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white p-6">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-fuchsia-500 border-t-transparent" />
          <p className="text-sm text-slate-300">Unsealing your letter...</p>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white p-6">
        <div className="max-w-md w-full rounded-3xl border border-white/10 bg-white/5 p-8 text-center space-y-4">
          <p className="text-4xl">💌</p>
          <h1 className="text-xl font-bold">{error}</h1>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-white text-slate-950 px-5 py-2.5 text-sm font-semibold"
          >
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  if (data?.locked) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${theme.outerBg} p-5`}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-sm w-full rounded-3xl border border-white/15 bg-white/10 backdrop-blur-xl p-7 text-center text-white shadow-2xl space-y-5"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
            <Lock className="h-7 w-7 text-amber-300" />
          </div>
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-widest text-white/70">
              Private Letter
            </p>
            <h1 className="text-2xl font-bold">
              For {data.recipientName}
            </h1>
            <p className="text-sm text-white/75">
              From {data.senderName}. Enter your secret passphrase to open.
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-3">
            <input
              type="password"
              maxLength={64}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Enter passphrase"
              className="w-full rounded-2xl border border-white/20 bg-black/30 px-4 py-3 text-center text-lg text-white placeholder:text-white/40 focus:border-amber-300 focus:outline-none"
              autoFocus
            />
            {error && <p className="text-xs text-rose-300">{error}</p>}
            <button
              type="submit"
              disabled={unlocking || !pin.trim()}
              className="w-full rounded-2xl bg-gradient-to-r from-fuchsia-500 to-amber-400 py-3 font-semibold text-slate-950 shadow-lg transition hover:brightness-110 disabled:opacity-50"
            >
              {unlocking ? "Checking..." : "Unlock Letter"}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  const letter = data?.letter;
  if (!letter) return null;

  return (
    <div className={`min-h-screen ${theme.outerBg} px-4 py-8 sm:py-12 safe-pb`}>
      <div className="mx-auto max-w-2xl space-y-6">
        <AnimatePresence mode="wait">
          {!opened ? (
            <motion.div
              key="envelope"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.04, y: -20 }}
              transition={{ duration: 0.35 }}
              className="flex min-h-[72vh] flex-col items-center justify-center"
            >
              <button
                onClick={handleOpenEnvelope}
                className={`group relative w-full max-w-md rounded-3xl border ${theme.borderClass} bg-gradient-to-br ${theme.envelopeBg} p-8 sm:p-10 text-center shadow-2xl transition-transform active:scale-95 hover:scale-[1.02]`}
              >
                <div
                  className={`mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full shadow-xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6 ${
                    theme.isDark
                      ? "bg-white/15 backdrop-blur-md border border-white/25 text-white"
                      : theme.sealColor
                  }`}
                >
                  <MailOpen className="h-9 w-9" />
                </div>
                <p className={`text-xs font-semibold uppercase tracking-[0.2em] ${theme.mutedColor}`}>
                  A special delivery for
                </p>
                <h1 className={`mt-2 text-3xl font-bold ${theme.textColor}`}>
                  {letter.recipientName}
                </h1>
                <p className={`mt-1 text-sm ${theme.mutedColor}`}>
                  From {letter.senderName}
                </p>

                <div className="mt-8 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold shadow-lg transition group-hover:shadow-xl bg-white text-slate-950">
                  <Sparkles className={`h-4 w-4 ${theme.isDark ? "text-fuchsia-600" : theme.accentColor}`} />
                  <span>Tap to Open</span>
                </div>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="opened"
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="space-y-6"
            >
              <LetterCard letter={letter} />

              {/* Action bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                <button
                  onClick={() => setShowReply((v) => !v)}
                  className="inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-500 to-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-md transition hover:brightness-110"
                >
                  <Heart className="h-4 w-4" />
                  <span>{showReply ? "Close Reply" : "Write Back"}</span>
                </button>
              </div>

              {replySent && (
                <div className="flex items-center gap-2 rounded-2xl border border-emerald-400/30 bg-emerald-500/20 px-4 py-3 text-sm text-emerald-100">
                  <CheckCircle2 className="h-5 w-5 text-emerald-300 shrink-0" />
                  <span>Your reply letter was delivered to {letter.senderName}!</span>
                </div>
              )}

              {/* Reply Composer Modal */}
              <AnimatePresence>
                {showReply && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4"
                    onClick={() => setShowReply(false)}
                  >
                    <motion.form
                      initial={{ opacity: 0, y: 40, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 40, scale: 0.98 }}
                      transition={{ duration: 0.22 }}
                      onClick={(e) => e.stopPropagation()}
                      onSubmit={handleSendReply}
                      className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-white/15 bg-slate-900 p-5 sm:p-6 text-white shadow-2xl space-y-4 safe-pb"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                          <Send className="h-4 w-4 text-fuchsia-400" />
                          <span>Send a Letter Back to {letter.senderName}</span>
                        </h2>
                        <button
                          type="button"
                          onClick={() => setShowReply(false)}
                          className="rounded-xl bg-white/10 p-2 text-slate-300 hover:bg-white/20 hover:text-white"
                          aria-label="Close reply form"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                  <div className="grid grid-cols-3 gap-2">
                    {CATEGORIES.map((c) => (
                      <button
                        type="button"
                        key={c.id}
                        onClick={() => setReplyType(c.id)}
                        className={`rounded-xl border px-2 py-2 text-xs font-semibold transition ${
                          replyType === c.id
                            ? "border-fuchsia-400 bg-fuchsia-500/20 text-white"
                            : "border-white/10 bg-white/5 text-white/70"
                        }`}
                      >
                        {c.emoji} {c.label.split(" ")[0]}
                      </button>
                    ))}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={replySender}
                      onChange={(e) => setReplySender(e.target.value)}
                      placeholder="Your Name"
                      className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-fuchsia-400 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={replyTitle}
                      onChange={(e) => setReplyTitle(e.target.value)}
                      placeholder="Card Title (e.g. Happy New Year!)"
                      required
                      className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-fuchsia-400 focus:outline-none"
                    />
                  </div>

                  <textarea
                    rows={4}
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    placeholder="Write your gratitude or festival wishes..."
                    required
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-fuchsia-400 focus:outline-none"
                  />

                  {/* Style selectors */}
                  <div className="grid sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs text-white/60 mb-1.5">Theme</label>
                      <select
                        value={replyTheme}
                        onChange={(e) => setReplyTheme(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-slate-800 px-3 py-2 text-sm text-white"
                      >
                        {THEMES.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-white/60 mb-1.5">Font Style</label>
                      <select
                        value={replyFont}
                        onChange={(e) => setReplyFont(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-slate-800 px-3 py-2 text-sm text-white"
                      >
                        {FONTS.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-white/60 mb-1.5">Sign-off</label>
                      <input
                        type="text"
                        list="reply-signoff-presets"
                        value={replySignOff}
                        onChange={(e) => setReplySignOff(e.target.value)}
                        placeholder="With love,"
                        className="w-full rounded-xl border border-white/15 bg-slate-800 px-3 py-2 text-sm text-white"
                      />
                      <datalist id="reply-signoff-presets">
                        {SIGN_OFFS.map((s) => (
                          <option key={s} value={s} />
                        ))}
                      </datalist>
                    </div>
                  </div>

                  {/* Photo upload */}
                  <div className="space-y-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-white/85 hover:bg-white/10">
                      <ImagePlus className="h-4 w-4 text-amber-300" />
                      <span>{uploading ? "Uploading..." : "Add Photo (optional)"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                        disabled={uploading}
                      />
                    </label>

                    {replyPhotos.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {replyPhotos.map((p, idx) => (
                          <div key={p.url} className="relative h-16 w-16 rounded-lg overflow-hidden border border-white/20">
                            <img src={p.url} alt="" className="h-full w-full object-cover" />
                            <button
                              type="button"
                              onClick={() =>
                                setReplyPhotos((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="absolute top-0.5 right-0.5 rounded-full bg-black/70 p-1 text-white"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={sendingReply}
                    className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-amber-400 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:brightness-110 disabled:opacity-50"
                  >
                    {sendingReply ? "Sending..." : "Send Reply Letter"}
                  </button>
                    </motion.form>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Replies thread */}
              {data.replies && data.replies.length > 0 && (
                <div className="space-y-4 pt-2">
                  <p className="text-xs font-semibold uppercase tracking-widest text-white/60 px-1">
                    Replies ({data.replies.length})
                  </p>
                  {data.replies.map((r) => (
                    <LetterCard key={r.id} letter={r} />
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <footer className="pt-6 text-center text-xs text-white/45">
          Built and hosted by Surya · For warm moments
        </footer>
      </div>
    </div>
  );
}
