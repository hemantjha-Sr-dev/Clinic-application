import { useEffect } from "react";

/** Runs `action` when the page is opened through a link such as /queue#add. */
export function useHashAction(hash: string, action: () => void) {
  useEffect(() => {
    if (location.hash !== hash) return;
    const frame = requestAnimationFrame(() => {
      action();
      history.replaceState(null, "", location.pathname);
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, action]);
}
