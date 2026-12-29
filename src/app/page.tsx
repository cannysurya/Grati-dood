"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Heart, Lock, Mail, Sparkles } from "lucide-react";

export default function HomePage() {
  const [code, setCode] = useState("");
  const router = useRouter();

  function handleOpenCode(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) return;
    const slug = trimmed.includes("/l/")
      ? trimmed.split("/l/").pop()?.split("?")[0] || trimmed
      : trimmed;
    router.push(`/l/${slug}`);
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white flex flex-col justify-between px-5 py-8 safe-pt safe-pb">
      {/* Colorful ambient background */}
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-96 w-96 rounded-full bg-fuchsia-600/30 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-amber-500/20 blur-[120px]" />
      <div className="pointer-events-none absolute top-1/2 -left-24 h-72 w-72 rounded-full bg-cyan-500/20 blur-[120px]" />

      {/* Top nav */}
      <header className="relative z-10 mx-auto flex w-full max-w-4xl items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-lg tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-500 to-amber-400 text-slate-950 shadow-lg">
            <Mail className="h-5 w-5" />
          </span>
          <span>Grati-dood</span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-4 py-2 text-xs sm:text-sm font-semibold text-white transition hover:bg-white/20"
          >
            <Lock className="h-3.5 w-3.5 text-amber-300" />
            <span>Studio</span>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto my-auto max-w-2xl py-12 text-center space-y-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-fuchsia-400/30 bg-fuchsia-500/15 px-4 py-1.5 text-xs font-semibold text-fuchsia-200 backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          <span>Gratitude Letters · Festival Cards</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.1]">
          Send{" "}
          <span className="bg-gradient-to-r from-fuchsia-400 via-amber-300 to-cyan-300 bg-clip-text text-transparent">
            heartfelt cards
          </span>{" "}
          worth keeping.
        </h1>

        <p className="mx-auto max-w-lg text-base sm:text-lg text-slate-300 leading-relaxed">
          Personalized gratitude letters, New Year wishes, and festival cards
          with curated themes, handwritten fonts, and shared photo memories.
        </p>

        {/* Open letter by code/link */}
        <form
          onSubmit={handleOpenCode}
          className="mx-auto flex max-w-md flex-col sm:flex-row gap-2.5 rounded-2xl border border-white/15 bg-white/5 p-2 backdrop-blur-xl"
        >
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Paste your letter code or link..."
            className="flex-1 bg-transparent px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-500 to-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg transition hover:brightness-110"
          >
            <span>Open Card</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>


      </section>

      <footer className="relative z-10 text-center text-xs text-slate-500">
        Built and hosted by Surya · For warm moments
      </footer>
    </main>
  );
}
