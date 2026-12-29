import type { Metadata, Viewport } from "next";
import {
  Plus_Jakarta_Sans,
  Playfair_Display,
  Caveat,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { PwaRegister } from "@/components/PwaRegister";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
});

const caveat = Caveat({
  variable: "--font-script",
  subsets: ["latin"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Grati-dood",
  description:
    "Send heartfelt gratitude letters, New Year cards, and festival greetings with custom styles and memories.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Grati-dood",
  },
};

export const viewport: Viewport = {
  themeColor: "#1e1b4b",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${playfair.variable} ${caveat.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-950 text-white font-sans selection:bg-fuchsia-500/30 selection:text-white">
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
