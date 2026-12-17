"use client";
import { ArrowRight, BellDot } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { Card } from "@/components/ui";
import { useDbVersion, useSession } from "@/lib/hooks";
import { listDocs, listStudentTickets } from "@/lib/mock-db";
import { cn, subjectStyle } from "@/lib/util";

export default function StudentHome() {
  const { user } = useSession();
  const v = useDbVersion();
  const info = useMemo(() => {
    if (!user?.instId) return null;
    const docs = listDocs(user.instId);
    const tickets = listStudentTickets(user.id);
    return { docs, tickets };
  }, [user, v]);
  if (!user || !info) return null;

  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const waiting = info.tickets.filter((t) => t.status === "open").length;

  return (
    <>
      <div className="mb-10">
        <p className="text-sm text-white/40">{greet},</p>
        <h1 className="mt-1 text-4xl font-semibold tracking-tight text-white">{user.name.split(" ")[0]} <span className="inline-block animate-pulse">✨</span></h1>
        <p className="mt-3 text-lg text-white/50">What do you want to learn today?</p>
        {waiting > 0 && <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-500/10 px-4 py-1.5 text-sm text-amber-300"><BellDot size={14} /> {waiting} question{waiting > 1 ? "s" : ""} waiting for your tutor</p>}
      </div>

      {user.subjects.length === 0 ? <Card className="p-10 text-center text-white/50">You&apos;re not enrolled in any subjects yet. Ask your institution admin.</Card> : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {user.subjects.map((s, i) => {
            const st = subjectStyle(s);
            const n = info.docs.filter((d) => d.subject === s).length;
            return (
              <Link key={s} href={`/student/chat/${encodeURIComponent(s)}`} style={{ animationDelay: `${i * 70}ms` }}
                className={cn("group relative animate-rise overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br p-7 transition duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-2xl hover:shadow-brand/10", st.grad)}>
                <div className="mb-10 grid h-16 w-16 place-items-center rounded-2xl bg-black/30 text-4xl backdrop-blur transition group-hover:scale-110">{st.emoji}</div>
                <h3 className="text-2xl font-semibold text-white">{s}</h3>
                <p className="mt-1 text-sm text-white/50">{n} study document{n === 1 ? "" : "s"} ready</p>
                <div className="mt-6 flex items-center gap-2 text-sm font-medium text-white/80">Start chatting <ArrowRight size={16} className="transition group-hover:translate-x-1" /></div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
