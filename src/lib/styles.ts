export type LetterCategory = "gratitude" | "new_year" | "festival";

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  cardBg: string;
  outerBg: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  badgeBg: string;
  borderClass: string;
  envelopeBg: string;
  sealColor: string;
  isDark: boolean;
}

export interface FontPreset {
  id: string;
  name: string;
  className: string;
  sample: string;
}

export interface EffectPreset {
  id: string;
  name: string;
  emoji: string;
}

export const CATEGORIES: { id: LetterCategory; label: string; emoji: string }[] = [
  { id: "gratitude", label: "Gratitude Letter", emoji: "💌" },
  { id: "new_year", label: "New Year Card", emoji: "🎆" },
  { id: "festival", label: "Festival Card", emoji: "🪔" },
];

export const THEMES: ThemePreset[] = [
  {
    id: "aurora-pop",
    name: "Aurora Pop",
    description: "Vibrant mesh gradient, modern & joyful",
    cardBg: "bg-gradient-to-br from-fuchsia-500/95 via-violet-600/95 to-cyan-500/95",
    outerBg: "bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-950",
    textColor: "text-white",
    mutedColor: "text-white/80",
    accentColor: "text-amber-200",
    badgeBg: "bg-white/20 text-white border-white/30",
    borderClass: "border-white/25",
    envelopeBg: "from-violet-600 to-fuchsia-600",
    sealColor: "bg-amber-300 text-purple-950",
    isDark: true,
  },
  {
    id: "midnight-gold",
    name: "Midnight Gold",
    description: "Deep navy with shimmering gold accents",
    cardBg: "bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900",
    outerBg: "bg-gradient-to-b from-slate-950 via-indigo-950 to-black",
    textColor: "text-amber-50",
    mutedColor: "text-amber-200/75",
    accentColor: "text-amber-400",
    badgeBg: "bg-amber-400/15 text-amber-300 border-amber-400/30",
    borderClass: "border-amber-400/30",
    envelopeBg: "from-slate-800 to-indigo-950",
    sealColor: "bg-amber-400 text-slate-950",
    isDark: true,
  },
  {
    id: "warm-parchment",
    name: "Warm Parchment",
    description: "Soft cream paper & timeless warmth",
    cardBg: "bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50",
    outerBg: "bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900",
    textColor: "text-stone-800",
    mutedColor: "text-stone-600",
    accentColor: "text-rose-700",
    badgeBg: "bg-rose-900/10 text-rose-800 border-rose-900/20",
    borderClass: "border-amber-900/15",
    envelopeBg: "from-amber-100 to-orange-100",
    sealColor: "bg-rose-700 text-amber-50",
    isDark: false,
  },
  {
    id: "festive-ember",
    name: "Festive Ember",
    description: "Rich crimson & marigold celebration",
    cardBg: "bg-gradient-to-br from-rose-600 via-red-600 to-amber-500",
    outerBg: "bg-gradient-to-br from-red-950 via-rose-950 to-amber-950",
    textColor: "text-white",
    mutedColor: "text-amber-100/85",
    accentColor: "text-yellow-200",
    badgeBg: "bg-white/20 text-yellow-100 border-white/30",
    borderClass: "border-amber-200/30",
    envelopeBg: "from-rose-700 to-amber-600",
    sealColor: "bg-yellow-300 text-red-950",
    isDark: true,
  },
  {
    id: "pastel-bloom",
    name: "Pastel Bloom",
    description: "Dreamy lavender, peach & mint",
    cardBg: "bg-gradient-to-br from-pink-100 via-purple-100 to-teal-100",
    outerBg: "bg-gradient-to-br from-slate-900 via-purple-950 to-teal-950",
    textColor: "text-slate-800",
    mutedColor: "text-slate-600",
    accentColor: "text-purple-700",
    badgeBg: "bg-purple-600/10 text-purple-800 border-purple-600/20",
    borderClass: "border-purple-900/15",
    envelopeBg: "from-pink-200 to-purple-200",
    sealColor: "bg-purple-600 text-white",
    isDark: false,
  },
  {
    id: "emerald-oasis",
    name: "Emerald Oasis",
    description: "Lush teal & mint with crisp contrast",
    cardBg: "bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700",
    outerBg: "bg-gradient-to-br from-emerald-950 via-teal-950 to-slate-950",
    textColor: "text-white",
    mutedColor: "text-emerald-100/80",
    accentColor: "text-lime-200",
    badgeBg: "bg-white/15 text-emerald-50 border-white/25",
    borderClass: "border-emerald-200/25",
    envelopeBg: "from-emerald-700 to-teal-700",
    sealColor: "bg-lime-300 text-emerald-950",
    isDark: true,
  },
];

export const FONTS: FontPreset[] = [
  {
    id: "sans",
    name: "Modern Sans",
    className: "font-sans",
    sample: "Clean & bright",
  },
  {
    id: "serif",
    name: "Editorial Serif",
    className: "font-serif",
    sample: "Timeless & warm",
  },
  {
    id: "script",
    name: "Handwritten",
    className: "font-script",
    sample: "Personal touch",
  },
  {
    id: "mono",
    name: "Cozy Typewriter",
    className: "font-mono",
    sample: "Nostalgic note",
  },
];

export const EFFECTS: EffectPreset[] = [
  { id: "confetti", name: "Confetti Burst", emoji: "🎉" },
  { id: "sparkles", name: "Golden Sparkles", emoji: "✨" },
  { id: "hearts", name: "Warm Hearts", emoji: "💖" },
  { id: "none", name: "Calm & Simple", emoji: "🕊️" },
];

export const SIGN_OFFS = [
  "With warmth,",
  "With love,",
  "Gratefully,",
  "Warm wishes,",
  "Cheers,",
  "Always,",
];

export function getTheme(id: string): ThemePreset {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export function getFont(id: string): FontPreset {
  return FONTS.find((f) => f.id === id) ?? FONTS[0];
}

export function getEffect(id: string): EffectPreset {
  return EFFECTS.find((e) => e.id === id) ?? EFFECTS[0];
}
