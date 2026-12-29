"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Copy,
  Eye,
  Heart,
  ImagePlus,
  Lock,
  LogOut,
  Mail,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import { LetterCard } from "@/components/LetterCard";
import { CATEGORIES, EFFECTS, FONTS, SIGN_OFFS, THEMES } from "@/lib/styles";

interface AdminLetterItem {
  id: number;
  slug: string;
  type: string;
  title: string;
  body: string;
  senderName: string;
  recipientName: string;
  themeId: string;
  fontId: string;
  effectId: string;
  hasPin: boolean;
  isReply: boolean;
  viewedAt: string | null;
  createdAt: string;
  photos: { id: number; filePath: string; caption: string | null }[];
}

export default function AdminStudioPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [tab, setTab] = useState<"compose" | "sent">("compose");
  const [letters, setLetters] = useState<AdminLetterItem[]>([]);

  // Composer state
  const [type, setType] = useState("gratitude");
  const [recipientName, setRecipientName] = useState("");
  const [senderName, setSenderName] = useState("Surya");
  const [signOff, setSignOff] = useState("With warmth,");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [themeId, setThemeId] = useState("aurora-pop");
  const [fontId, setFontId] = useState("sans");
  const [effectId, setEffectId] = useState("confetti");
  const [pin, setPin] = useState("");
  const [photos, setPhotos] = useState<{ url: string; caption: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createdSlug, setCreatedSlug] = useState<string | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  async function checkAuth() {
    const res = await fetch("/api/auth/admin");
    const json = await res.json();
    setAuthenticated(Boolean(json.authenticated));
    setAuthChecked(true);
    if (json.authenticated) {
      await loadLetters();
    }
  }

  async function loadLetters() {
    const res = await fetch("/api/letters");
    if (res.ok) {
      const json = await res.json();
      setLetters(json.letters || []);
    }
  }

  useEffect(() => {
    checkAuth();
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/auth/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const json = await res.json();
    if (!res.ok) {
      setAuthError(json.error || "Invalid passphrase");
      return;
    }
    setAuthenticated(true);
    setPassword("");
    await loadLetters();
  }

  async function handleLogout() {
    await fetch("/api/auth/admin", { method: "DELETE" });
    setAuthenticated(false);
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
        setPhotos((prev) => [...prev, { url: json.url, caption: "" }]);
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/letters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          recipientName,
          senderName,
          signOff,
          title,
          body,
          themeId,
          fontId,
          effectId,
          pin: pin.trim() || undefined,
          photos,
        }),
      });
      const json = await res.json();
      if (res.ok && json.letter) {
        setCreatedSlug(json.letter.slug);
        setRecipientName("");
        setTitle("");
        setBody("");
        setPin("");
        setPhotos([]);
        await loadLetters();
      }
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(slug: string) {
    await fetch(`/api/letters/${slug}`, { method: "DELETE" });
    await loadLetters();
  }

  function copyLink(slug: string) {
    const url = `${window.location.origin}/l/${slug}`;
    navigator.clipboard.writeText(url);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(null), 2000);
  }

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        Loading studio...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white p-5">
        <div className="max-w-sm w-full rounded-3xl border border-white/15 bg-white/5 p-7 backdrop-blur-xl space-y-5">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Home</span>
            </Link>
            <Lock className="h-5 w-5 text-amber-300" />
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-bold">Sender Studio</h1>
            <p className="text-xs text-slate-400">
              Enter your admin passphrase to craft letters and view replies.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin passphrase"
              className="w-full rounded-xl border border-white/15 bg-black/30 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-fuchsia-400 focus:outline-none"
              autoFocus
            />
            {authError && <p className="text-xs text-rose-400">{authError}</p>}
            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-amber-400 py-3 text-sm font-bold text-slate-950 shadow-lg"
            >
              Unlock Studio
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white px-4 py-6 sm:py-8 safe-pt safe-pb">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="rounded-xl border border-white/10 bg-white/5 p-2.5 text-slate-300 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-300" />
                <span>Sender Studio</span>
              </h1>
              <p className="text-xs text-slate-400">
                Craft cards, copy magic links & read replies
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/wall"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold hover:bg-white/10"
            >
              <Heart className="h-3.5 w-3.5 text-rose-400" />
              <span>Walls</span>
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Lock</span>
            </button>
          </div>
        </header>

        {/* Tabs */}
        <div className="inline-flex rounded-2xl border border-white/10 bg-white/5 p-1">
          <button
            onClick={() => setTab("compose")}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === "compose" ? "bg-white text-slate-950" : "text-slate-300"
            }`}
          >
            ✍️ Compose Card
          </button>
          <button
            onClick={() => setTab("sent")}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === "sent" ? "bg-white text-slate-950" : "text-slate-300"
            }`}
          >
            📬 Sent & Replies ({letters.length})
          </button>
        </div>

        {tab === "compose" ? (
          <div className="grid lg:grid-cols-2 gap-6 items-start">
            {/* Composer Form */}
            <form
              onSubmit={handleCreate}
              className="rounded-3xl border border-white/15 bg-white/5 p-5 sm:p-6 space-y-5"
            >
              {createdSlug && (
                <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/15 p-4 space-y-2">
                  <p className="text-xs font-semibold text-emerald-200">
                    🎉 Card created! Share this magic link:
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 truncate rounded-lg bg-black/30 px-3 py-2 text-xs text-emerald-100">
                      {`${typeof window !== "undefined" ? window.location.origin : ""}/l/${createdSlug}`}
                    </code>
                    <button
                      type="button"
                      onClick={() => copyLink(createdSlug)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-400 px-3 py-2 text-xs font-bold text-slate-950"
                    >
                      {copiedSlug === createdSlug ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copiedSlug === createdSlug ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Category */}
              <div className="grid grid-cols-3 gap-2">
                {CATEGORIES.map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => setType(c.id)}
                    className={`rounded-xl border px-2 py-2.5 text-xs font-semibold transition ${
                      type === c.id
                        ? "border-fuchsia-400 bg-fuchsia-500/20 text-white"
                        : "border-white/10 bg-white/5 text-slate-300"
                    }`}
                  >
                    {c.emoji} {c.label}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    Recipient Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="e.g. Alex"
                    className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-fuchsia-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-fuchsia-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Card Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Grateful for you this year!"
                  className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-fuchsia-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Personal Message *
                </label>
                <textarea
                  rows={5}
                  required
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write from the heart..."
                  className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-fuchsia-400 focus:outline-none"
                />
              </div>

              {/* Curated Styles */}
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Theme</label>
                  <select
                    value={themeId}
                    onChange={(e) => setThemeId(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-xs text-white"
                  >
                    {THEMES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Font</label>
                  <select
                    value={fontId}
                    onChange={(e) => setFontId(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-xs text-white"
                  >
                    {FONTS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Effect</label>
                  <select
                    value={effectId}
                    onChange={(e) => setEffectId(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-xs text-white"
                  >
                    {EFFECTS.map((ef) => (
                      <option key={ef.id} value={ef.id}>
                        {ef.emoji} {ef.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Sign-off
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {SIGN_OFFS.map((preset) => (
                    <button
                      type="button"
                      key={preset}
                      onClick={() => setSignOff(preset)}
                      className={`rounded-lg border px-2.5 py-1 text-xs transition ${
                        signOff === preset
                          ? "border-fuchsia-400 bg-fuchsia-500/20 text-white"
                          : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={signOff}
                  onChange={(e) => setSignOff(e.target.value)}
                  placeholder="e.g. With love,"
                  className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2 text-xs text-white focus:border-fuchsia-400 focus:outline-none"
                />
              </div>

              {/* Optional PIN + Photos */}
              <div className="grid sm:grid-cols-2 gap-3 items-end">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    Optional 4-Digit PIN
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={12}
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="Leave blank for no PIN"
                    className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2 text-xs text-white placeholder:text-slate-500"
                  />
                </div>

                <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold hover:bg-white/10">
                  <ImagePlus className="h-4 w-4 text-amber-300" />
                  <span>{uploading ? "Uploading..." : "Add Photo"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                    disabled={uploading}
                  />
                </label>
              </div>

              {photos.length > 0 && (
                <div className="space-y-2">
                  {photos.map((p, idx) => (
                    <div
                      key={p.url}
                      className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 p-2"
                    >
                      <img
                        src={p.url}
                        alt=""
                        className="h-12 w-12 rounded-lg object-cover"
                      />
                      <input
                        type="text"
                        value={p.caption}
                        onChange={(e) =>
                          setPhotos((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, caption: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Optional Polaroid caption..."
                        className="flex-1 bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setPhotos((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="p-1.5 text-slate-400 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="submit"
                disabled={creating}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-fuchsia-500 to-amber-400 py-3.5 text-sm font-bold text-slate-950 shadow-lg transition hover:brightness-110 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                <span>{creating ? "Creating..." : "Create & Generate Link"}</span>
              </button>
            </form>

            {/* Live Preview */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 px-1">
                Live Card Preview
              </p>
              <LetterCard
                letter={{
                  type,
                  title,
                  body,
                  senderName,
                  signOff,
                  recipientName,
                  themeId,
                  fontId,
                  photos: photos.map((p) => ({
                    filePath: p.url,
                    caption: p.caption,
                  })),
                }}
              />
            </div>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {letters.map((l) => (
              <div
                key={l.id}
                className="rounded-3xl border border-white/10 bg-white/5 p-5 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-semibold">
                      {l.isReply ? "💌 Reply" : l.type.replace("_", " ")}
                    </span>
                    <div className="flex items-center gap-1.5 text-slate-400">
                      {l.hasPin && <Lock className="h-3.5 w-3.5 text-amber-300" />}
                      {l.viewedAt && (
                        <span className="inline-flex items-center gap-1 text-emerald-300">
                          <Eye className="h-3.5 w-3.5" /> Opened
                        </span>
                      )}
                    </div>
                  </div>
                  <h3 className="font-bold text-base line-clamp-1">{l.title}</h3>
                  <p className="text-xs text-slate-400">
                    From <span className="text-white">{l.senderName}</span> → To{" "}
                    <span className="text-white">{l.recipientName}</span>
                  </p>
                  <p className="text-xs text-slate-300 line-clamp-3">{l.body}</p>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                  <button
                    onClick={() => copyLink(l.slug)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20"
                  >
                    {copiedSlug === l.slug ? (
                      <Check className="h-3.5 w-3.5 text-emerald-300" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copiedSlug === l.slug ? "Copied" : "Copy Link"}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/l/${l.slug}`}
                      className="rounded-xl bg-fuchsia-500/20 px-3 py-1.5 text-xs font-semibold text-fuchsia-200 hover:bg-fuchsia-500/30"
                    >
                      <Mail className="h-3.5 w-3.5 inline mr-1" />
                      Open
                    </Link>
                    <button
                      onClick={() => handleDelete(l.slug)}
                      className="rounded-xl bg-rose-500/15 p-1.5 text-rose-300 hover:bg-rose-500/30"
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
