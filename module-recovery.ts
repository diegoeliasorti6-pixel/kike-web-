const RETRY_KEY = "quique:module-recovery";
const RETRY_INTERVAL = 60_000;
let installed = false;

export function isModuleLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  return /Importing a module script failed|Failed to fetch dynamically imported module|error loading dynamically imported module|Loading chunk .+ failed|Unable to preload CSS/i.test(message);
}

// A failed import is cached by the browser. Router invalidation alone cannot
// retry it; refresh the document once, keeping auth and the current URL intact.
export function recoverModuleLoad(error: unknown): boolean {
  if (typeof window === "undefined" || !isModuleLoadError(error)) return false;
  try {
    const now = Date.now();
    const lastRetry = Number(window.sessionStorage.getItem(RETRY_KEY) ?? 0);
    if (lastRetry > 0 && now - lastRetry < RETRY_INTERVAL) return false;
    window.sessionStorage.setItem(RETRY_KEY, String(now));
    window.location.reload();
    return true;
  } catch {
    // If storage is unavailable, leave the error boundary visible instead of
    // risking an endless reload loop.
    return false;
  }
}

export function installModuleRecovery() {
  if (typeof window === "undefined" || installed) return;
  installed = true;
  window.addEventListener("vite:preloadError", (event) => {
    const error = (event as Event & { payload?: unknown }).payload;
    if (recoverModuleLoad(error)) event.preventDefault();
  });
  window.addEventListener("unhandledrejection", (event) => {
    if (recoverModuleLoad(event.reason)) event.preventDefault();
  });
}