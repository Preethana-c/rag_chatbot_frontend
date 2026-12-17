"use client";
import { InstitutionManager } from "@/components/InstitutionManager";
import { PageHeader } from "@/components/ui";
import { useSession } from "@/lib/hooks";

export default function ManagePage() {
  const { user } = useSession();
  if (!user?.instId) return null;
  return (
    <>
      <PageHeader title="Your institution" sub="Create tutors and students, control access and brand your portal." />
      <InstitutionManager instId={user.instId} />
    </>
  );
}
