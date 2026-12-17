"use client";
import { Building2, ChevronRight, GraduationCap, Plus, Trash2, UserCheck } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, Button, Card, Empty, Field, InstLogo, Modal, PageHeader, Stat, Toggle } from "@/components/ui";
import { useDbVersion } from "@/lib/hooks";
import { createInstitution, deleteInstitution, listInstitutions, listUsers, updateInstitution } from "@/lib/mock-db";
import type { Institution } from "@/lib/types";
import { PALETTE, cn, slugify } from "@/lib/util";

export default function AdminPage() {
  const v = useDbVersion();
  const insts = useMemo(() => listInstitutions(), [v]);
  const users = useMemo(() => listUsers(), [v]);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<Institution | null>(null);
  const count = (id: string, role: string) => users.filter((u) => u.instId === id && u.role === role).length;

  return (
    <>
      <PageHeader title="Institutions" sub="Every tuition centre on the platform. Each gets its own logo, colours and users."
        action={<Button onClick={() => setAdding(true)}><Plus size={16} /> New institution</Button>} />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Institutions" value={insts.length} hint={`${insts.filter((i) => i.active).length} active`} icon={<Building2 size={18} />} />
        <Stat label="Students" value={users.filter((u) => u.role === "student").length} icon={<GraduationCap size={18} />} />
        <Stat label="Tutors" value={users.filter((u) => u.role === "tutor").length} icon={<UserCheck size={18} />} />
        <Stat label="Deactivated users" value={users.filter((u) => !u.active).length} />
      </div>

      {insts.length === 0 ? (
        <Card><Empty icon={<Building2 />} title="No institutions yet" sub="Create the first one to get started." /></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {insts.map((i) => (
            <Card key={i.id} className={cn("p-5 transition hover:border-white/15", !i.active && "opacity-60")}>
              <div style={{ "--brand": i.color } as React.CSSProperties} className="flex items-start gap-4">
                <InstLogo inst={i} size={52} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2"><h3 className="truncate font-semibold text-white">{i.name}</h3><Badge tone={i.active ? "green" : "red"}>{i.active ? "Active" : "Suspended"}</Badge></div>
                  <p className="mt-0.5 text-xs text-white/40">/{i.slug} · {i.subjects.join(", ")}</p>
                  <div className="mt-4 flex gap-6 text-sm"><span><b className="text-white">{count(i.id, "student")}</b> <span className="text-white/40">students</span></span><span><b className="text-white">{count(i.id, "tutor")}</b> <span className="text-white/40">tutors</span></span></div>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
                <div className="flex items-center gap-2 text-xs text-white/50"><Toggle on={i.active} onChange={(a) => updateInstitution(i.id, { active: a })} label={`${i.active ? "Suspend" : "Activate"} ${i.name}`} />{i.active ? "Active" : "Suspended"}</div>
                <div className="flex gap-1">
                  <Button variant="danger" size="sm" onClick={() => setRemoving(i)} aria-label={`Delete ${i.name}`}><Trash2 size={14} /></Button>
                  <Link href={`/admin/institutions/${i.id}`}><Button variant="soft" size="sm">Manage <ChevronRight size={14} /></Button></Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <NewInstitution key={String(adding)} open={adding} onClose={() => setAdding(false)} />
      <Modal open={!!removing} onClose={() => setRemoving(null)} title="Delete institution?">
        <p className="text-sm text-white/60">This permanently deletes <b className="text-white">{removing?.name}</b> with all its users, documents and chat history. Suspend it instead if you may want it back.</p>
        <div className="mt-6 flex justify-end gap-2"><Button variant="ghost" onClick={() => setRemoving(null)}>Cancel</Button><Button variant="danger" onClick={() => { if (removing) deleteInstitution(removing.id); setRemoving(null); }}>Delete forever</Button></div>
      </Modal>
    </>
  );
}

function NewInstitution({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [f, setF] = useState({ name: "", slug: "", color: PALETTE[0].rgb, subjects: "Mathematics, Physics", adminName: "", adminUsername: "", adminPassword: "" });
  const [err, setErr] = useState("");
  function save() {
    const subjects = f.subjects.split(",").map((s) => s.trim()).filter(Boolean);
    if (!f.name.trim() || !f.adminName.trim() || !f.adminUsername.trim() || f.adminPassword.length < 6 || subjects.length === 0)
      return setErr("Fill in every field. Password needs 6+ characters.");
    const e = createInstitution({ ...f, name: f.name.trim(), slug: f.slug || slugify(f.name), subjects });
    if (e) return setErr(e);
    onClose();
  }
  return (
    <Modal open={open} onClose={onClose} title="New institution">
      <div className="space-y-4">
        <Field label="Institution name"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value, slug: slugify(e.target.value) })} placeholder="Tuition A" /></Field>
        <Field label="Portal address"><div className="flex items-center gap-2"><input className="input" value={f.slug} onChange={(e) => setF({ ...f, slug: slugify(e.target.value) })} /><span className="shrink-0 text-xs text-white/35">.yourportal.com</span></div></Field>
        <Field label="Subjects (comma separated)"><input className="input" value={f.subjects} onChange={(e) => setF({ ...f, subjects: e.target.value })} /></Field>
        <Field label="Colour"><div className="flex gap-3">{PALETTE.map((c) => <button key={c.name} aria-label={c.name} onClick={() => setF({ ...f, color: c.rgb })} style={{ background: `rgb(${c.rgb})` }} className={cn("h-8 w-8 rounded-full ring-offset-2 ring-offset-ink-800", f.color === c.rgb ? "ring-2 ring-white" : "opacity-70")} />)}</div></Field>
        <div className="border-t border-white/[0.06] pt-4">
          <p className="mb-3 text-xs font-medium text-white/50">First institution admin (they will add tutors and students)</p>
          <div className="space-y-3">
            <input className="input" placeholder="Admin full name" value={f.adminName} onChange={(e) => setF({ ...f, adminName: e.target.value })} />
            <div className="grid grid-cols-2 gap-3"><input className="input" placeholder="Username" value={f.adminUsername} onChange={(e) => setF({ ...f, adminUsername: e.target.value })} /><input className="input" placeholder="Password" value={f.adminPassword} onChange={(e) => setF({ ...f, adminPassword: e.target.value })} /></div>
          </div>
        </div>
        {err && <p role="alert" className="text-sm text-rose-300">{err}</p>}
        <div className="flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button onClick={save}>Create institution</Button></div>
      </div>
    </Modal>
  );
}
