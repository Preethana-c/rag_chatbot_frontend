"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { homeFor } from "@/components/AppShell";
import { useSession } from "@/lib/hooks";

export default function Index() {
  const { user, mounted } = useSession();
  const router = useRouter();
  useEffect(() => { if (mounted) router.replace(user ? homeFor(user.role) : "/login"); }, [mounted, user, router]);
  return null;
}
