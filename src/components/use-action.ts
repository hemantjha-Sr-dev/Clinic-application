import { unstable_rethrow } from "next/navigation";
import { useCallback, useState } from "react";
import type { ToastData } from "@/components/toast";

/** Runs a server action: tracks that it is running and shows its error in the toast. */
export function useAction() {
  const [toast, setToast] = useState<ToastData>(null);
  const [busy, setBusy] = useState(false);
  const closeToast = useCallback(() => setToast(null), []);
  const run = useCallback(async <T extends { error?: string }>(action: () => Promise<T>): Promise<T | { error: string }> => {
    setBusy(true);
    try {
      const result = await action();
      if (result.error) setToast({ message: result.error });
      return result;
    } catch (error) {
      unstable_rethrow(error); // redirects
      const message = "Something went wrong. Try again.";
      setToast({ message });
      return { error: message };
    } finally {
      setBusy(false);
    }
  }, []);
  return { run, busy, toast, setToast, closeToast };
}
