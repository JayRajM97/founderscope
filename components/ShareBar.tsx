"use client";

import { useState } from "react";
import { MOOD_LABEL, Reading } from "@/lib/reading";

export default function ShareBar({ reading }: { reading: Reading }) {
  const [copied, setCopied] = useState(false);
  const { sign, council, mood, dateKey } = reading;

  const url = typeof window !== "undefined" ? `${window.location.origin}/${sign.slug}?d=${dateKey}` : "";
  const names = council.map((c) => c.advisor.name);
  const lead = council[0];
  const shortQuote = lead.quote.text.length <= 110 ? `\n\n“${lead.quote.text}” — ${lead.advisor.name}` : "";
  const text = `${sign.name} today: ${MOOD_LABEL[mood]}.\nMy council: ${names.slice(0, -1).join(", ")} & ${names.at(-1)}.${shortQuote}\n\nWho's reading your stars?`;

  const xHref = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  const liHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;

  async function nativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Founderscope", text, url });
        return;
      } catch {
        /* cancelled */
      }
    }
    copy();
  }

  async function copy() {
    await navigator.clipboard.writeText(`${text}\n${url}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="share">
      <a className="btn btn-primary" href={xHref} target="_blank" rel="noopener noreferrer">
        Post on X
      </a>
      <a className="btn" href={liHref} target="_blank" rel="noopener noreferrer">
        Share on LinkedIn
      </a>
      <button className="btn only-mobile" onClick={nativeShare}>
        Share…
      </button>
      <button className="btn" onClick={copy}>
        {copied ? "Copied ✓" : "Copy text + link"}
      </button>
    </div>
  );
}
