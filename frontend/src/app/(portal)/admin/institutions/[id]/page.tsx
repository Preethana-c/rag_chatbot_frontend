"use client";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import { InstitutionManager } from "@/components/InstitutionManager";
import { InstLogo, PageHeader } from "@/components/ui";
import { useDbVersion } from "@/lib/hooks";
import { getInstitution } from "@/lib/mock-db";

export default function InstitutionDetail() {
  const { id } = useParams<{ id: string }>();
  const v = useDbVersion();
  const inst = useMemo(() => getInstitution(id), [id, v]);
  return (
    <div style={inst ? ({ "--brand": inst.color } as React.CSSProperties) : undefined}>
      <Link href="/admin" className="mb-5 inline-flex items-center gap-1.5 text-sm text-white/45 hover:text-white"><ArrowLeft size={15} /> All institutions</Link>
      <div className="mb-7 flex items-center gap-4"><InstLogo inst={inst} size={52} /><PageHeader title={inst?.name ?? "Institution"} sub={inst ? `/${inst.slug}` : undefined} /></div>
      <InstitutionManager instId={id} />
    </div>
  );
}
