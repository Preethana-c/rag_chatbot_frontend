export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export function timeAgo(t: number) {
  const s = Math.max(1, Math.floor((Date.now() - t) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}
export const fmtSize = (b: number) => (b > 1e6 ? (b / 1e6).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1e3)) + " KB");
export const initials = (n: string) => n.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
export const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const PALETTE = [
  { name: "Violet", rgb: "139 92 246" },
  { name: "Teal", rgb: "20 184 166" },
  { name: "Rose", rgb: "244 63 94" },
  { name: "Amber", rgb: "245 158 11" },
  { name: "Sky", rgb: "14 165 233" },
  { name: "Emerald", rgb: "16 185 129" },
];

export const SUBJECT_STYLE: Record<string, { emoji: string; grad: string }> = {
  Mathematics: { emoji: "📐", grad: "from-violet-500/30 to-indigo-500/10" },
  Physics: { emoji: "🚀", grad: "from-sky-500/30 to-cyan-500/10" },
  Chemistry: { emoji: "🧪", grad: "from-emerald-500/30 to-lime-500/10" },
  Biology: { emoji: "🧬", grad: "from-rose-500/30 to-orange-500/10" },
  English: { emoji: "📚", grad: "from-amber-500/30 to-yellow-500/10" },
};
export const subjectStyle = (s: string) => SUBJECT_STYLE[s] ?? { emoji: "🎓", grad: "from-brand/30 to-brand/5" };

/** Read an image file as a data URL (max 400 KB because mock mode keeps it in localStorage). */
export function readImage(file: File): Promise<string> {
  return new Promise((res, rej) => {
    if (!file.type.startsWith("image/")) return rej(new Error("Please choose an image file."));
    if (file.size > 400_000) return rej(new Error("Logo must be under 400 KB."));
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = () => rej(new Error("Could not read file."));
    r.readAsDataURL(file);
  });
}

export async function readDocText(file: File): Promise<string> {
  // Mock mode only reads plain text. The real backend extracts, chunks and embeds PDFs/DOCX itself.
  if (/\.(txt|md|csv)$/i.test(file.name)) return file.text();
  return file.name.replace(/\.\w+$/, "").replace(/[_-]+/g, " ");
}

