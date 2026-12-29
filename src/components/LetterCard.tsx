"use client";

import { CATEGORIES, getFont, getTheme } from "@/lib/styles";
import { Sparkles } from "lucide-react";

export interface LetterPhotoItem {
  id?: number;
  filePath: string;
  caption?: string | null;
}

export interface LetterCardData {
  type: string;
  title: string;
  body: string;
  senderName: string;
  signOff?: string;
  recipientName: string;
  themeId: string;
  fontId: string;
  createdAt?: string;
  photos?: LetterPhotoItem[];
  isReply?: boolean;
}

export function LetterCard({ letter }: { letter: LetterCardData }) {
  const theme = getTheme(letter.themeId);
  const font = getFont(letter.fontId);
  const category =
    CATEGORIES.find((c) => c.id === letter.type) ?? CATEGORIES[0];

  const isScript = font.id === "script";

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border ${theme.borderClass} ${theme.cardBg} ${theme.textColor} shadow-2xl p-6 sm:p-10 transition-all`}
    >
      {/* Subtle decorative glow */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-56 w-56 rounded-full bg-black/10 blur-3xl" />

      <div className="relative z-10 space-y-6">
        {/* Top badge */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide backdrop-blur-md ${theme.badgeBg}`}
          >
            <span>{category.emoji}</span>
            <span>{letter.isReply ? `Reply · ${category.label}` : category.label}</span>
          </span>
          {letter.createdAt && (
            <span className={`text-xs ${theme.mutedColor}`}>
              {new Date(letter.createdAt).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          )}
        </div>

        {/* Recipient & Title */}
        <div className="space-y-2">
          <p className={`text-sm font-medium ${theme.accentColor} flex items-center gap-1.5`}>
            <Sparkles className="h-3.5 w-3.5" />
            <span>Dear {letter.recipientName || "Friend"},</span>
          </p>
          <h1
            className={`${font.className} ${
              isScript ? "text-3xl sm:text-4xl" : "text-2xl sm:text-3xl"
            } font-bold leading-tight tracking-tight`}
          >
            {letter.title || "Your Special Message"}
          </h1>
        </div>

        {/* Photos (Polaroid style) */}
        {letter.photos && letter.photos.length > 0 && (
          <div
            className={`grid gap-4 pt-2 ${
              letter.photos.length === 1
                ? "grid-cols-1"
                : "grid-cols-1 sm:grid-cols-2"
            }`}
          >
            {letter.photos.map((photo, idx) => (
              <figure
                key={photo.filePath + idx}
                className={`group rounded-2xl bg-white p-2.5 pb-3 shadow-lg text-slate-800 transition-transform duration-300 ${
                  idx % 2 === 0 ? "-rotate-1 hover:rotate-0" : "rotate-1 hover:rotate-0"
                }`}
              >
                <div className="overflow-hidden rounded-xl bg-slate-100 aspect-[4/3]">
                  <img
                    src={photo.filePath}
                    alt={photo.caption || "Shared memory"}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                {photo.caption && (
                  <figcaption className="mt-2 text-center font-script text-lg text-slate-700">
                    {photo.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        )}

        {/* Message body */}
        <div
          className={`${font.className} ${
            isScript
              ? "text-xl sm:text-2xl leading-relaxed"
              : "text-base sm:text-lg leading-relaxed"
          } whitespace-pre-wrap break-words`}
        >
          {letter.body || "Write your heartfelt message here..."}
        </div>

        {/* Signature */}
        <div className={`pt-4 border-t ${theme.borderClass} flex items-end justify-between`}>
          <div>
            <p className={`text-xs uppercase tracking-widest ${theme.mutedColor}`}>
              {letter.signOff || "With warmth,"}
            </p>
            <p
              className={`${font.className} ${
                isScript ? "text-3xl" : "text-xl"
              } font-bold mt-0.5 ${theme.accentColor}`}
            >
              {letter.senderName || "Surya"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
