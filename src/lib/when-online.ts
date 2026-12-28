/**
 * INC-1774 — WORK THAT NEEDS THE NETWORK AND THAT NOBODY ASKED FOR WAITS FOR IT. Run now, or, on a
 * device that is offline, once when it is back. Without this the page's own quiet download (the app
 * worker, src/routes/__root.tsx) failed on a device that had just gone offline, and the shell said
 * that part of the page was missing though nothing the person sees was. Returns its cancel.
 */
export function whenOnline(work: () => void): () => void {
  if (navigator.onLine) {
    work();
    return () => undefined;
  }
  window.addEventListener("online", work, { once: true });
  return () => window.removeEventListener("online", work);
}
