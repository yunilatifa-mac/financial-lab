const EVENT = "student-finance-updated";
export function notifyFinanceUpdated() {
  window.dispatchEvent(new Event(EVENT));
  window.localStorage.setItem(EVENT, String(Date.now()));
}
export function watchFinanceUpdates(refresh: () => void) {
  const onStorage = (event: StorageEvent) => { if (event.key === EVENT) refresh(); };
  const onVisible = () => { if (document.visibilityState === "visible") refresh(); };
  window.addEventListener(EVENT, refresh);
  window.addEventListener("focus", refresh);
  window.addEventListener("storage", onStorage);
  document.addEventListener("visibilitychange", onVisible);
  const timer = window.setInterval(onVisible, 5000);
  return () => {
    window.removeEventListener(EVENT, refresh);
    window.removeEventListener("focus", refresh);
    window.removeEventListener("storage", onStorage);
    document.removeEventListener("visibilitychange", onVisible);
    window.clearInterval(timer);
  };
}