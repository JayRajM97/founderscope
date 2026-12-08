"use client";

import { useEffect, useState } from "react";
import { CouncilSeat, formatDateKey, Reading } from "@/lib/reading";
import { drawShareImage } from "@/lib/shareImage";
import { photoSrc } from "./Avatar";

const SITE = "https://founderscope-psi.vercel.app";

const ICONS = {
  x: "M4 4l16 16M20 4 4 20",
  linkedin: "M4.5 9.5v10M4.5 5.2v.1M9.5 19.5v-10M9.5 13.5c0-2.4 1.6-4.1 3.9-4.1s3.6 1.6 3.6 4.1v6",
  copy: "M9 9h10.5v10.5H9zM15 9V4.5H4.5V15H9",
  link: "M10 14a4.2 4.2 0 0 0 6 0l3-3a4.2 4.2 0 0 0-6-6l-1 1M14 10a4.2 4.2 0 0 0-6 0l-3 3a4.2 4.2 0 0 0 6 6l1-1",
  image: "M4 5h16v14H4zM4 16l4.5-4.5 4 4 2.5-2.5L20 18M15.5 9.5v.1",
  share: "M12 15V3.5M7.5 8 12 3.5 16.5 8M5 12v8h14v-8",
};

function Icon({ d }: { d: string }) {
  return (
    <svg className="share-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/**
 * "Share your reading": a preview of the image and the post text, then one button per way to share it.
 * The image comes from /api/og and includes a rerolled council if there is one.
 */
export default function ShareBar({ reading, council }: { reading: Reading; council: CouncilSeat[] }) {
  const [done, setDone] = useState<string | null>(null);
  const [image, setImage] = useState<{ blob: Blob; url: string } | null>(null);
  const [canNative, setCanNative] = useState(false);
  const [origin, setOrigin] = useState("");
  const { sign, dateKey } = reading;

  useEffect(() => {
    setOrigin(location.origin);
    setCanNative(typeof navigator.share === "function");
  }, []);

  // Links and the image always point at the real site, even from a preview or local copy.
  const base = /founderscope/.test(origin) ? origin : SITE;
  const url = origin ? `${base}/${sign.slug}?d=${dateKey}` : "";
  const councilKey = council.map((c) => c.advisor.id).join(",");

  // Redraw the card whenever the council changes (a reroll shows up in the image too).
  useEffect(() => {
    if (!origin) return;
    let alive = true;
    drawShareImage(reading, council, (id) => photoSrc(id), base.replace(/^https?:\/\//, ""))
      .then(
        (blob) =>
          new Promise<void>((done) => {
            // A data URL (not blob:) so the image also shows inside sandboxed previews.
            const fr = new FileReader();
            fr.onload = () => {
              if (alive) setImage({ blob, url: String(fr.result) });
              done();
            };
            fr.readAsDataURL(blob);
          }),
      )
      .catch(() => alive && setImage(null));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [origin, reading.dateKey, sign.slug, councilKey]);

  const names = council.map((c) => c.advisor.name);
  const lead = council.find((c) => c.quote.text.length <= 110);
  const post =
    `${sign.name}, ${formatDateKey(dateKey, { month: "short", day: "numeric" })}: ${reading.verdict}.` +
    `\nMy council: ${names.slice(0, -1).join(", ")} & ${names.at(-1)}.` +
    (lead ? `\n\n“${lead.quote.text}” (${lead.advisor.name})` : "") +
    `\n\nWho's reading your stars?`;

  const xHref = `https://x.com/intent/post?text=${encodeURIComponent(post)}&url=${encodeURIComponent(url)}`;
  const liHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;

  function flash(what: string) {
    setDone(what);
    setTimeout(() => setDone((d) => (d === what ? null : d)), 1800);
  }

  async function copy(what: "text" | "link") {
    try {
      await navigator.clipboard.writeText(what === "text" ? `${post}\n${url}` : url);
      flash(what);
    } catch {
      /* clipboard blocked */
    }
  }

  function imageFile() {
    return image ? new File([image.blob], `founderscope-${sign.slug}-${dateKey}.png`, { type: "image/png" }) : null;
  }

  function download() {
    const file = imageFile();
    if (!file || !image) return;
    const a = document.createElement("a");
    a.href = image.url;
    a.download = file.name;
    a.click();
    flash("image");
  }

  async function nativeShare() {
    try {
      const file = imageFile();
      if (file && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text: post, url });
      else await navigator.share({ title: `Founderscope: ${sign.name}`, text: post, url });
    } catch {
      /* cancelled */
    }
  }

  return (
    <section className="share-card" aria-labelledby="share-title">
      <h2 id="share-title" className="section-title">
        Share your reading
      </h2>
      <p className="share-lede">
        Post it, send it to your co-founder or drop it in the group chat. The image shows your forecast and{" "}
        {council.some((c) => c.rolled) ? "the council you rolled" : "today's council"}.
      </p>

      <div className="share-preview">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="share-image" src={image.url} alt={`Share image: ${sign.name}, ${reading.verdict}`} />
        ) : (
          <div className="share-image share-image-loading" aria-hidden="true" />
        )}
        <details className="share-text-wrap">
          <summary>Preview the post text</summary>
          <pre className="share-text">{post}</pre>
        </details>
      </div>

      <div className="share-actions">
        <a className="btn btn-primary share-btn" href={xHref} target="_blank" rel="noopener noreferrer">
          <Icon d={ICONS.x} /> Post on X
        </a>
        <a className="btn share-btn" href={liHref} target="_blank" rel="noopener noreferrer">
          <Icon d={ICONS.linkedin} /> Share on LinkedIn
        </a>
        <button type="button" className="btn share-btn" onClick={() => copy("text")}>
          <Icon d={ICONS.copy} /> {done === "text" ? "Copied ✓" : "Copy text"}
        </button>
        <button type="button" className="btn share-btn" onClick={() => copy("link")}>
          <Icon d={ICONS.link} /> {done === "link" ? "Link copied ✓" : "Copy link"}
        </button>
        {image && (
          <button type="button" className="btn share-btn" onClick={download}>
            <Icon d={ICONS.image} /> {done === "image" ? "Saved ✓" : "Download image"}
          </button>
        )}
        {canNative && (
          <button type="button" className="btn share-btn" onClick={nativeShare}>
            <Icon d={ICONS.share} /> More…
          </button>
        )}
      </div>
    </section>
  );
}
