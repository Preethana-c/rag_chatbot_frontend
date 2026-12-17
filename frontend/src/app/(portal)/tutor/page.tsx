"use client";
import { AlertTriangle, CheckCircle2, MessageSquare, Ticket, Users } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { Avatar, Badge, Bar, Card, Empty, PageHeader, Stat } from "@/components/ui";
import { useDbVersion, useSession } from "@/lib/hooks";
import { listQueries, listTickets, listUsers } from "@/lib/mock-db";
import { timeAgo } from "@/lib/util";

const DAY = 86_400_000;

export default function TutorInsights() {
  const { user } = useSession();
  const v = useDbVersion();
  const data = useMemo(() => {
    if (!user?.instId) return null;
    const queries = listQueries(user.instId, user.subjects);
    const students = listUsers(user.instId).filter((u) => u.role === "student" && u.subjects.some((s) => user.subjects.includes(s)));
    const open = listTickets(user.instId, user.id).filter((t) => t.status === "open").length;
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const days = Array.from({ length: 7 }, (_, i) => {
      const from = start.getTime() - (6 - i) * DAY;
      const n = queries.filter((q) => q.at >= from && q.at < from + DAY).length;
      return { label: new Date(from).toLocaleDateString("en", { weekday: "short" }), n };
    });
    const topics = new Map<string, number>();
    queries.filter((q) => q.answered).forEach((q) => topics.set(q.topic, (topics.get(q.topic) ?? 0) + 1));
    const gaps = new Map<string, number>();
    queries.filter((q) => !q.answered).forEach((q) => gaps.set(q.question, (gaps.get(q.question) ?? 0) + 1));
    const perStudent = students.map((s) => {
      const qs = queries.filter((q) => q.studentId === s.id);
      const esc = qs.filter((q) => !q.answered).length;
      return { s, total: qs.length, esc, last: Math.max(0, ...qs.map((q) => q.at)) };
    }).sort((a, b) => b.esc - a.esc || b.total - a.total);
    return { queries, open, days, topics: [...topics].sort((a, b) => b[1] - a[1]).slice(0, 5), gaps: [...gaps].sort((a, b) => b[1] - a[1]).slice(0, 5), perStudent, students };
  }, [user, v]);

  if (!data || !user) return null;
  const answered = data.queries.filter((q) => q.answered).length;
  const rate = data.queries.length ? Math.round((answered / data.queries.length) * 100) : 0;
  const maxDay = Math.max(1, ...data.days.map((d) => d.n));

  return (
    <>
      <PageHeader title={`Hi, ${user.name.split(" ").slice(-1)[0]} 👋`} sub={`Insights for ${user.subjects.join(" & ")} — what your students are asking and where they get stuck.`} />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Questions" value={data.queries.length} hint="all time" icon={<MessageSquare size={18} />} />
        <Stat label="Answered from notes" value={`${rate}%`} hint={`${answered} of ${data.queries.length}`} icon={<CheckCircle2 size={18} />} />
        <Stat label="Open tickets" value={data.open} hint="need your reply" icon={<Ticket size={18} />} />
        <Stat label="Students" value={data.students.length} icon={<Users size={18} />} />
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <h3 className="mb-6 font-semibold text-white">Questions this week</h3>
          <div className="flex h-44 items-end gap-3">
            {data.days.map((d) => (
              <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-xs text-white/50">{d.n || ""}</span>
                <div className="w-full rounded-t-lg bg-gradient-to-t from-brand/40 to-brand transition-all" style={{ height: `${(d.n / maxDay) * 100}%`, minHeight: d.n ? 8 : 3, opacity: d.n ? 1 : 0.2 }} />
                <span className="text-[11px] text-white/40">{d.label}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-6">
          <h3 className="mb-4 font-semibold text-white">Most-asked topics</h3>
          {data.topics.length === 0 ? <p className="text-sm text-white/40">Nothing yet.</p> : (
            <div className="space-y-4">{data.topics.map(([t, n]) => (
              <div key={t}><div className="mb-1.5 flex justify-between text-sm"><span className="truncate pr-2 text-white/80">{t.replace(/\.\w+$/, "")}</span><span className="text-white/40">{n}</span></div><Bar value={n} max={data.topics[0][1]} /></div>
            ))}</div>
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <div className="p-6 pb-3"><h3 className="font-semibold text-white">Student progress</h3><p className="text-xs text-white/40">Students with many unanswered questions may be falling behind.</p></div>
          {data.perStudent.length === 0 ? <Empty icon={<Users />} title="No students yet" /> : (
            <div className="divide-y divide-white/[0.05]">
              {data.perStudent.map(({ s, total, esc, last }) => (
                <div key={s.id} className="flex items-center gap-3 px-6 py-3.5">
                  <Avatar name={s.name} size={34} />
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-white">{s.name}</p><p className="text-xs text-white/40">{last ? `Last asked ${timeAgo(last)}` : "No questions yet"}</p></div>
                  <div className="text-right text-xs text-white/50">{total} asked</div>
                  {esc >= 2 ? <Badge tone="amber"><AlertTriangle size={11} className="mr-1" />{esc} gaps</Badge> : total ? <Badge tone="green">On track</Badge> : <Badge>Inactive</Badge>}
                </div>
              ))}
            </div>
          )}
        </Card>
        <Card className="p-6 lg:col-span-2">
          <h3 className="font-semibold text-white">Gaps in your materials</h3>
          <p className="mb-4 text-xs text-white/40">Questions the notes couldn&apos;t answer. Upload a document to close them.</p>
          {data.gaps.length === 0 ? <p className="text-sm text-white/40">No gaps. 🎉</p> : (
            <ul className="space-y-3">{data.gaps.map(([q, n]) => (
              <li key={q} className="flex gap-3 rounded-xl bg-white/[0.03] p-3 text-sm text-white/80"><span className="mt-0.5 h-1.5 w-1.5 shrink-0 translate-y-1 rounded-full bg-amber-400" />{q}{n > 1 && <Badge tone="amber">×{n}</Badge>}</li>
            ))}</ul>
          )}
          <Link href="/tutor/tickets" className="mt-5 inline-block text-sm font-medium text-brand hover:underline">Go to tickets →</Link>
        </Card>
      </div>
    </>
  );
}
