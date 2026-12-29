"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  EyeOff,
  Globe,
  Heart,
  Lock,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { THEMES, getTheme } from "@/lib/styles";

interface WallPostItem {
  id: number;
  visibility: "public" | "private";
  authorName: string | null;
  isAnonymous: boolean;
  message: string;
  themeId: string;
  approved: boolean;
  createdAt: string;
}

export default function GratitudeWallPage() {
  const [publicPosts, setPublicPosts] = useState<WallPostItem[]>([]);
  const [privatePosts, setPrivatePosts] = useState<WallPostItem[]>([]);
  const [canPost, setCanPost] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"public" | "private">("public");

  // Compose state
  const [showForm, setShowForm] = useState(false);
  const [visibility, setVisibility] = useState<"public" | "private">("public");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [message, setMessage] = useState("");
  const [themeId, setThemeId] = useState("pastel-bloom");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function loadWall() {
    setLoading(true);
    try {
      const res = await fetch("/api/wall");
      if (!res.ok) {
        setIsAdmin(false);
        setCanPost(false);
        setPublicPosts([]);
        setPrivatePosts([]);
        return;
      }
      const json = await res.json();
      setPublicPosts(json.publicPosts || []);
      setPrivatePosts(json.privatePosts || []);
      setCanPost(Boolean(json.canPost));
      setIsAdmin(Boolean(json.isAdmin));
      if (json.recipientName && !authorName) {
        setAuthorName(json.recipientName);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWall();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/wall", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visibility,
          isAnonymous,
          authorName,
          message,
          themeId,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not post note");
        return;
      }
      setMessage("");
      setShowForm(false);
      await loadWall();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    await fetch(`/api/wall/${id}`, { method: "DELETE" });
    await loadWall();
  }

  const displayedPosts = tab === "private" && isAdmin ? privatePosts : publicPosts;

  return (
    <div className="min-h-screen bg-slate-950 text-white px-4 py-8 safe-pt safe-pb">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Home</span>
            </Link>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight flex items-center gap-2.5">
              <Heart className="h-7 w-7 text-rose-400 fill-rose-400/20" />
              <span>Wall of Gratitude</span>
            </h1>
            <p className="text-sm text-slate-400">
              Kind words, shared memories, and notes of appreciation.
            </p>
          </div>

          {canPost ? (
            <button
              onClick={() => setShowForm((v) => !v)}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-fuchsia-500 to-amber-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              <span>{showForm ? "Close" : "Add Gratitude Note"}</span>
            </button>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs text-slate-300 max-w-xs">
              Open a personal letter link first to unlock posting on the wall.
            </div>
          )}
        </header>

        {/* Admin tabs */}
        {isAdmin && (
          <div className="inline-flex rounded-2xl border border-white/10 bg-white/5 p-1">
            <button
              onClick={() => setTab("public")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                tab === "public" ? "bg-white text-slate-950" : "text-slate-300"
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>Public Wall ({publicPosts.length})</span>
            </button>
            <button
              onClick={() => setTab("private")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                tab === "private" ? "bg-white text-slate-950" : "text-slate-300"
              }`}
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Personal Private Wall ({privatePosts.length})</span>
            </button>
          </div>
        )}

        {/* Compose Form */}
        {showForm && canPost && (
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-white/15 bg-white/5 p-6 backdrop-blur-xl space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-300" />
                <span>Leave a Note</span>
              </h2>

              <div className="flex rounded-xl border border-white/15 bg-black/30 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setVisibility("public")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
                    visibility === "public"
                      ? "bg-fuchsia-500 text-white"
                      : "text-slate-300"
                  }`}
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>Public Wall</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVisibility("private")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
                    visibility === "private"
                      ? "bg-amber-400 text-slate-950"
                      : "text-slate-300"
                  }`}
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Personal (Only Owner)</span>
                </button>
              </div>
            </div>

            <textarea
              rows={3}
              maxLength={1000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write something you're grateful for..."
              required
              className="w-full rounded-2xl border border-white/15 bg-black/30 p-4 text-sm text-white placeholder:text-slate-400 focus:border-fuchsia-400 focus:outline-none"
            />

            <div className="grid sm:grid-cols-2 gap-4 items-center">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="rounded border-white/20"
                  />
                  <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                  <span>Post anonymously</span>
                </label>

                {!isAnonymous && (
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Your Name"
                    className="w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2 text-sm text-white placeholder:text-slate-400"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1.5">
                  Card Style
                </label>
                <select
                  value={themeId}
                  onChange={(e) => setThemeId(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-slate-900 px-3.5 py-2 text-sm text-white"
                >
                  {THEMES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error && <p className="text-xs text-rose-400">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto rounded-xl bg-gradient-to-r from-fuchsia-500 to-amber-400 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-lg transition hover:brightness-110 disabled:opacity-50"
            >
              {submitting ? "Posting..." : "Post Note"}
            </button>
          </form>
        )}

        {/* Notes grid */}
        {loading ? (
          <div className="py-16 text-center text-sm text-slate-400">
            Loading notes...
          </div>
        ) : !isAdmin ? (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-12 text-center space-y-4">
            <Lock className="mx-auto h-8 w-8 text-amber-300" />
            <p className="text-base font-semibold">Admin Only</p>
            <p className="text-sm text-slate-400">
              The Wall of Gratitude is currently private.
            </p>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-xl bg-white text-slate-950 px-5 py-2.5 text-xs font-bold"
            >
              Sign in via Studio
            </Link>
          </div>
        ) : displayedPosts.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-12 text-center space-y-2">
            <p className="text-3xl">✨</p>
            <p className="text-base font-semibold">No notes here yet</p>
            <p className="text-sm text-slate-400">
              Be the first to share a note of gratitude!
            </p>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
            {displayedPosts.map((post) => {
              const t = getTheme(post.themeId);
              return (
                <article
                  key={post.id}
                  className={`break-inside-avoid rounded-3xl border ${t.borderClass} ${t.cardBg} ${t.textColor} p-6 shadow-xl space-y-4`}
                >
                  <p className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
                    {post.message}
                  </p>
                  <div className={`pt-3 border-t ${t.borderClass} flex items-center justify-between text-xs`}>
                    <span className={`font-bold ${t.accentColor}`}>
                      {post.isAnonymous ? "Anonymous" : post.authorName || "A Friend"}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={t.mutedColor}>
                        {new Date(post.createdAt).toLocaleDateString()}
                      </span>
                      {isAdmin && (
                        <button
                          onClick={() => handleDelete(post.id)}
                          className="rounded-lg bg-black/20 p-1.5 hover:bg-black/40 transition"
                          title="Delete post"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
