import { unstable_rethrow } from "next/navigation";
import { useCallback, useState } from "react";
import { useLoading } from "@/components/global-loader";
import type { ToastData } from "@/components/toast";

/** Runs a server action: tracks that it is running and shows its error in the toast. */
export function useAction() {
  const [toast, setToast] = useState<ToastData>(null);
  const [busy, setBusy] = useState(false);
  useLoading(busy);
  const closeToast = useCallback(() => setToast(null), []);
  const run = useCallback(async <T extends { error?: string }>(action: () => Promise<T>, success?: string): Promise<T | { error: string }> => {
    setBusy(true);
    try {
      const result = await action();
      const message = result.error ?? success;
      if (message) setToast({ message, error: !!result.error });
      return result;
    } catch (error) {
      unstable_rethrow(error); // redirects
      const message = "Something went wrong. Try again.";
      setToast({ message, error: true });
      return { error: message };
    } finally {
      setBusy(false);
    }
  }, []);
  return { run, busy, toast, setToast, closeToast };
}
