"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { currentUser, getVersion, subscribe } from "./mock-db";

/** Re-render whenever the mock store changes. Pair with useMemo([v]) to read data. */
export function useDbVersion() {
  return useSyncExternalStore(subscribe, getVersion, () => 0);
}

/** True after first client render, so localStorage-backed data never causes hydration mismatches. */
export function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

export function useSession() {
  const v = useDbVersion();
  const mounted = useMounted();
  return { user: mounted ? currentUser() : null, mounted, v };
}
