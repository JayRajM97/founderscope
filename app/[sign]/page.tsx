import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReadingView from "@/components/ReadingView";
import { isDateKey } from "@/lib/sky";
import { SIGNS, signBySlug } from "@/lib/zodiac";

type Props = {
  params: Promise<{ sign: string }>;
  searchParams: Promise<{ d?: string }>;
};

export function generateStaticParams() {
  return SIGNS.map((s) => ({ sign: s.slug }));
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { sign: slug } = await params;
  const { d } = await searchParams;
  const sign = signBySlug(slug);
  if (!sign) return {};
  const og = `/api/og?sign=${sign.slug}${isDateKey(d) ? `&d=${d}` : ""}`;
  const title = `${sign.name} horoscope today`;
  const description = `Today's forecast for ${sign.name}, with advice from a council of tech founders. Real quotes, real sources.`;
  return {
    title,
    description,
    openGraph: { title, description, images: [og] },
    twitter: { card: "summary_large_image", title, description, images: [og] },
  };
}

export default async function SignPage({ params, searchParams }: Props) {
  const { sign: slug } = await params;
  const { d } = await searchParams;
  if (!signBySlug(slug)) notFound();
  return <ReadingView key={slug} slug={slug} sharedDate={isDateKey(d) ? d : undefined} />;
}
