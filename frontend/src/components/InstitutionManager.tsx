"use client";
import { GraduationCap, ImagePlus, MessageSquare, Plus, Search, Trash2, UserCheck, Users, FileText } from "lucide-react";
import { useMemo, useState } from "react";
import { useDbVersion } from "@/lib/hooks";
import { createUser, deleteUser, getInstitution, listDocs, listQueries, listUsers, updateInstitution, updateUser } from "@/lib/mock-db";
import type { Institution, User } from "@/lib/types";
import { PALETTE, cn, readImage, timeAgo } from "@/lib/util";
import { Avatar, Badge, Button, Card, Empty, Field, InstLogo, Modal, Stat, Toggle } from "./ui";

export function InstitutionManager({ instId }: { instId: string }) {
  const v = useDbVersion();
  const inst = useMemo(() => getInstitution(instId), [instId, v]);
  const users = useMemo(() => listUsers(instId), [instId, v]);
  const docs = useMemo(() => listDocs(instId), [instId, v]);
  const queries = useMemo(() => listQueries(instId), [instId, v]);
  const [tab, setTab] = useState<"users" | "branding">("users");

  if (!inst) return <Empty icon={<Users />} title="Institution not found" />;
  const tutors = users.filter((u) => u.role === "tutor");
  const students = users.filter((u) => u.role === "student");

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Students" value={students.length} hint={`${students.filter((s) => s.active).length} active`} icon={<GraduationCap size={18} />} />
        <Stat label="Tutors" value={tutors.length} hint={`${tutors.filter((s) => s.active).length} active`} icon={<UserCheck size={18} />} />
        <Stat label="Documents" value={docs.length} icon={<FileText size={18} />} />
        <Stat label="Questions asked" value={queries.length} hint={`${queries.filter((q) => !q.answered).length} escalated`} icon={<MessageSquare size={18} />} />
      </div>

      <div className="flex gap-1 rounded-xl bg-white/[0.04] p-1 sm:w-fit">
        {(["users", "branding"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={cn("flex-1 rounded-lg px-5 py-2 text-sm font-medium capitalize transition sm:flex-none", tab === t ? "bg-white/10 text-white" : "text-white/50 hover:text-white")}>{t}</button>
        ))}
      </div>

      {tab === "users" ? <UsersPanel inst={inst} users={users} /> : <BrandingPanel inst={inst} />}
    </div>
  );
}

/* ------------------------------------ users ------------------------------------ */
function UsersPanel({ inst, users }: { inst: Institution; users: User[] }) {
  const [role, setRole] = useState<"student" | "tutor">("student");
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<User | null>(null);
  const rows = users.filter((u) => u.role === role && (u.name + u.username).toLowerCase().includes(q.toLowerCase()));

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-3 border-b border-white/[0.06] p-4">
        <div className="flex gap-1 rounded-lg bg-white/[0.04] p-1">
          {(["student", "tutor"] as const).map((r) => (
            <button key={r} onClick={() => setRole(r)} className={cn("rounded-md px-4 py-1.5 text-sm transition", role === r ? "bg-brand text-white" : "text-white/50 hover:text-white")}>{r === "student" ? "Students" : "Tutors"}</button>
          ))}
        </div>
        <div className="relative min-w-[180px] flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input className="input py-2 pl-9" placeholder={`Search ${role}s…`} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Button onClick={() => setAdding(true)}><Plus size={16} /> Add {role}</Button>
      </div>

      {rows.length === 0 ? (
        <Empty icon={<Users />} title={q ? "No matches" : `No ${role}s yet`} sub={q ? "Try another search." : `Accounts are created here — ${role}s can't sign up on their own.`} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-[11px] uppercase tracking-wider text-white/35">
              <th className="px-5 py-3 font-medium">Name</th><th className="px-3 py-3 font-medium">Username</th><th className="px-3 py-3 font-medium">Subjects</th><th className="px-3 py-3 font-medium">Added</th><th className="px-3 py-3 font-medium">Active</th><th className="px-5 py-3" />
            </tr></thead>
            <tbody>
              {rows.map((u) => (
                <tr key={u.id} className="border-t border-white/[0.05] transition hover:bg-white/[0.02]">
                  <td className="px-5 py-3"><div className="flex items-center gap-3"><Avatar name={u.name} size={32} /><span className="font-medium text-white">{u.name}</span></div></td>
                  <td className="px-3 py-3 text-white/50">{u.username}</td>
                  <td className="px-3 py-3"><div className="flex flex-wrap gap-1">{u.subjects.map((s) => <Badge key={s}>{s}</Badge>)}</div></td>
                  <td className="px-3 py-3 text-white/40">{timeAgo(u.createdAt)}</td>
                  <td className="px-3 py-3"><Toggle on={u.active} onChange={(a) => updateUser(u.id, { active: a })} label={`${u.active ? "Deactivate" : "Activate"} ${u.name}`} /></td>
                  <td className="px-5 py-3 text-right"><Button variant="danger" size="sm" onClick={() => setRemoving(u)} aria-label={`Remove ${u.name}`}><Trash2 size={14} /></Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AddUser key={String(adding)} open={adding} onClose={() => setAdding(false)} inst={inst} role={role} />
      <Modal open={!!removing} onClose={() => setRemoving(null)} title="Remove user?">
        <p className="text-sm text-white/60"><b className="text-white">{removing?.name}</b> will lose access and their chat history will be deleted. To keep their data, deactivate them instead.</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setRemoving(null)}>Cancel</Button>
          <Button variant="danger" onClick={() => { if (removing) deleteUser(removing.id); setRemoving(null); }}>Remove</Button>
        </div>
      </Modal>
    </Card>
  );
}

function AddUser({ open, onClose, inst, role }: { open: boolean; onClose: () => void; inst: Institution; role: "student" | "tutor" }) {
  const [f, setF] = useState({ name: "", username: "", password: "", subjects: [] as string[] });
  const [err, setErr] = useState("");
  const toggle = (s: string) => setF({ ...f, subjects: f.subjects.includes(s) ? f.subjects.filter((x) => x !== s) : [...f.subjects, s] });
  const genPw = () => setF({ ...f, password: Math.random().toString(36).slice(2, 6) + "-" + Math.random().toString(36).slice(2, 6) });

  function save() {
    if (!f.name.trim() || !f.username.trim() || f.password.length < 6) return setErr("Fill in name, username and a password of at least 6 characters.");
    if (f.subjects.length === 0) return setErr("Pick at least one subject.");
    const e = createUser({ instId: inst.id, role, name: f.name.trim(), username: f.username.trim(), password: f.password, subjects: f.subjects });
    if (e) return setErr(e);
    onClose();
  }
  return (
    <Modal open={open} onClose={onClose} title={`Add ${role}`}>
      <div className="space-y-4">
        <Field label="Full name"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Username"><input className="input" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} /></Field>
          <Field label="Password"><div className="flex gap-2"><input className="input" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /><Button type="button" variant="soft" size="sm" onClick={genPw}>Generate</Button></div></Field>
        </div>
        <Field label={role === "tutor" ? "Subjects they teach" : "Enrolled subjects"}>
          <div className="flex flex-wrap gap-2">
            {inst.subjects.map((s) => (
              <button type="button" key={s} onClick={() => toggle(s)} className={cn("rounded-full border px-3.5 py-1.5 text-sm transition", f.subjects.includes(s) ? "border-brand bg-brand/20 text-white" : "border-white/10 text-white/50 hover:text-white")}>{s}</button>
            ))}
          </div>
        </Field>
        {err && <p role="alert" className="text-sm text-rose-300">{err}</p>}
        <p className="text-xs text-white/35">Share the username and password with them securely — they can&apos;t register themselves.</p>
        <div className="flex justify-end gap-2 pt-1"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button onClick={save}>Create {role}</Button></div>
      </div>
    </Modal>
  );
}

/* ----------------------------------- branding ----------------------------------- */
function BrandingPanel({ inst }: { inst: Institution }) {
  const [f, setF] = useState({ name: inst.name, tagline: inst.tagline, color: inst.color, logo: inst.logo, subjects: inst.subjects.join(", ") });
  const [err, setErr] = useState("");
  const [saved, setSaved] = useState(false);
  const preview = { name: f.name, logo: f.logo };

  async function pick(file?: File) {
    if (!file) return;
    try { setF({ ...f, logo: await readImage(file) }); setErr(""); } catch (e) { setErr((e as Error).message); }
  }
  function save() {
    const subjects = f.subjects.split(",").map((s) => s.trim()).filter(Boolean);
    if (!f.name.trim() || subjects.length === 0) return setErr("Name and at least one subject are required.");
    updateInstitution(inst.id, { name: f.name.trim(), tagline: f.tagline.trim(), color: f.color, logo: f.logo, subjects });
    setSaved(true); setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <Card className="space-y-5 p-6">
        <div className="flex items-center gap-4">
          <InstLogo inst={preview} size={72} />
          <div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white/[0.06] px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10">
              <ImagePlus size={16} /> Upload logo
              <input type="file" accept="image/*" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
            </label>
            {f.logo && <button onClick={() => setF({ ...f, logo: undefined })} className="ml-3 text-xs text-white/40 hover:text-white">Remove</button>}
            <p className="mt-2 text-xs text-white/35">PNG, SVG or JPG, under 400 KB. Square works best.</p>
          </div>
        </div>
        <Field label="Institution name"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Tagline (shown on the login page)"><input className="input" value={f.tagline} onChange={(e) => setF({ ...f, tagline: e.target.value })} /></Field>
        <Field label="Subjects (comma separated)"><input className="input" value={f.subjects} onChange={(e) => setF({ ...f, subjects: e.target.value })} /></Field>
        <Field label="Brand colour">
          <div className="flex flex-wrap gap-3">
            {PALETTE.map((c) => (
              <button key={c.name} aria-label={c.name} onClick={() => setF({ ...f, color: c.rgb })}
                style={{ background: `rgb(${c.rgb})` }} className={cn("h-9 w-9 rounded-full ring-offset-2 ring-offset-ink-800 transition", f.color === c.rgb ? "ring-2 ring-white" : "opacity-70 hover:opacity-100")} />
            ))}
          </div>
        </Field>
        {err && <p role="alert" className="text-sm text-rose-300">{err}</p>}
        <div className="flex items-center gap-3"><Button onClick={save}>Save branding</Button>{saved && <span className="text-sm text-emerald-300">Saved ✓</span>}</div>
      </Card>

      <Card className="h-fit p-5">
        <p className="mb-4 text-[11px] font-medium uppercase tracking-wider text-white/35">Live preview</p>
        <div style={{ "--brand": f.color } as React.CSSProperties} className="rounded-2xl border border-white/10 bg-ink-900 p-4">
          <div className="flex items-center gap-3"><InstLogo inst={preview} size={36} /><div><p className="text-sm font-semibold text-white">{f.name || "Institution"}</p><p className="text-[11px] text-white/40">{f.tagline || "Your tagline"}</p></div></div>
          <div className="mt-4 space-y-2">
            <div className="rounded-lg bg-brand/15 px-3 py-2 text-xs text-white">Active menu item</div>
            <div className="rounded-lg px-3 py-2 text-xs text-white/50">Another item</div>
          </div>
          <button className="mt-4 w-full rounded-xl bg-brand py-2 text-xs font-medium text-white">Primary button</button>
        </div>
      </Card>
    </div>
  );
}
