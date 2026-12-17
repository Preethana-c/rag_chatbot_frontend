"use client";
import { X } from "lucide-react";
import { useEffect, type ButtonHTMLAttributes, type ReactNode } from "react";
import type { Institution } from "@/lib/types";
import { cn, initials } from "@/lib/util";

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" | "soft"; size?: "sm" | "md" };
export function Button({ variant = "primary", size = "md", className, ...p }: BtnProps) {
  const v = {
    primary: "bg-brand text-white shadow-lg shadow-brand/25 hover:brightness-110",
    soft: "bg-white/[0.06] text-white hover:bg-white/10",
    ghost: "text-white/60 hover:text-white hover:bg-white/5",
    danger: "bg-rose-500/10 text-rose-300 hover:bg-rose-500/20",
  }[variant];
  return (
    <button {...p} className={cn("inline-flex items-center justify-center gap-2 rounded-xl font-medium transition active:scale-[.98] disabled:opacity-40 disabled:pointer-events-none", size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2.5 text-sm", v, className)} />
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("card", className)}>{children}</div>;
}

export function Badge({ tone = "gray", children }: { tone?: "gray" | "green" | "red" | "amber" | "brand"; children: ReactNode }) {
  const t = { gray: "bg-white/[0.07] text-white/60", green: "bg-emerald-500/15 text-emerald-300", red: "bg-rose-500/15 text-rose-300", amber: "bg-amber-500/15 text-amber-300", brand: "bg-brand/20 text-brand" }[tone];
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium", t)}>{children}</span>;
}

export function Stat({ label, value, hint, icon }: { label: string; value: ReactNode; hint?: string; icon?: ReactNode }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between text-white/45">
        <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
        {icon}
      </div>
      <div className="mt-3 text-3xl font-semibold tracking-tight text-white">{value}</div>
      {hint && <div className="mt-1 text-xs text-white/40">{hint}</div>}
    </Card>
  );
}

export function PageHeader({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">{title}</h1>
        {sub && <p className="mt-1 text-sm text-white/45">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Empty({ icon, title, sub }: { icon: ReactNode; title: string; sub?: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-white/5 text-white/40">{icon}</div>
      <p className="font-medium text-white/80">{title}</p>
      {sub && <p className="mt-1 max-w-xs text-sm text-white/40">{sub}</p>}
    </div>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm" onMouseDown={onClose}>
      <div className="card max-h-[90vh] w-full max-w-lg animate-rise overflow-y-auto bg-ink-800 p-6" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-white/40 hover:bg-white/5 hover:text-white" aria-label="Close"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <div><label className="label">{label}</label>{children}</div>;
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={cn("relative h-6 w-11 shrink-0 rounded-full transition", on ? "bg-emerald-500" : "bg-white/15")}>
      <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all", on ? "left-[22px]" : "left-0.5")} />
    </button>
  );
}

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  return (
    <div style={{ width: size, height: size, fontSize: size * 0.36 }} className="grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand to-brand/40 font-semibold text-white">
      {initials(name)}
    </div>
  );
}

/** Institution logo, or a branded placeholder tile when none has been uploaded. */
export function InstLogo({ inst, size = 40 }: { inst?: Pick<Institution, "name" | "logo"> | null; size?: number }) {
  const style = { width: size, height: size };
  if (inst?.logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={inst.logo} alt={`${inst.name} logo`} style={style} className="shrink-0 rounded-xl bg-white/5 object-contain" />;
  }
  return (
    <div style={{ ...style, fontSize: size * 0.38 }} className="grid shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand to-brand/50 font-bold text-white shadow-lg shadow-brand/30">
      {inst ? initials(inst.name) : "TP"}
    </div>
  );
}

export function Bar({ value, max, className }: { value: number; max: number; className?: string }) {
  return (
    <div className={cn("h-2 overflow-hidden rounded-full bg-white/[0.07]", className)}>
      <div className="h-full rounded-full bg-gradient-to-r from-brand to-brand/60 transition-all" style={{ width: `${max ? Math.max(3, (value / max) * 100) : 0}%` }} />
    </div>
  );
}
