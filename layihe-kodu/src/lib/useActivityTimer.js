import { useEffect } from "react";
import { useStore } from "@/lib/store";

// Uşaq saytda olduqca (səhifə açıq və görünəndirsə) hər dəqiqəni bugünkü vaxta əlavə edir
export function useActivityTimer(active) {
  const { addMinute } = useStore();
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => {
      if (document.visibilityState === "visible") addMinute();
    }, 60_000);
    return () => clearInterval(t);
  }, [active, addMinute]);
}
