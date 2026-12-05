// Re-checks that every quote in data/advisors.json still appears word-for-word at its source URL.
// Some sites (tesla.com, news.stanford.edu) block scripts; those are reported as BLOCKED, check them by hand.
import { readFile } from "node:fs/promises";

const advisors = JSON.parse(await readFile(new URL("../data/advisors.json", import.meta.url), "utf8"));
const norm = (s) =>
  s
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#39;|&#x27;|&rsquo;|&lsquo;|[‘’]/g, "'")
    .replace(/&quot;|&ldquo;|&rdquo;|[“”]/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/\*/g, "")
    .replace(/\s+/g, " ")
    .toLowerCase();

const pages = new Map();
let missing = 0;
for (const a of advisors) {
  for (const q of a.quotes) {
    if (!pages.has(q.url)) {
      try {
        const res = await fetch(q.url, { headers: { "user-agent": "Mozilla/5.0 (quote-checker)" } });
        pages.set(q.url, res.ok ? norm(await res.text()) : null);
      } catch {
        pages.set(q.url, null);
      }
    }
    const page = pages.get(q.url);
    const needle = norm(q.text).replace(/^[\s.'"]+|[\s.'"!?]+$/g, "");
    const status = page === null ? "BLOCKED" : page.includes(needle) ? "OK" : "MISSING";
    if (status === "MISSING") missing++;
    console.log(`${status.padEnd(8)} ${a.name.padEnd(18)} ${q.text.slice(0, 60)}`);
  }
}
process.exit(missing ? 1 : 0);
