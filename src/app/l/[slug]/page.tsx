import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { letters } from "@/db/schema";
import { EnvelopeReveal } from "@/components/EnvelopeReveal";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const letter = db.select().from(letters).where(eq(letters.slug, slug)).get();

  if (!letter) {
    return { title: "Letter Not Found" };
  }

  return {
    title: `A Special Letter for ${letter.recipientName}`,
    description: `${letter.senderName} sent you a personalized card. Tap to open!`,
  };
}

export default async function LetterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <EnvelopeReveal slug={slug} />;
}
