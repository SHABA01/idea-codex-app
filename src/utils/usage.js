/** What the dashboard counts. Only the name of a mode or tool is sent, never what was written. */

const KEY = "ideacodex-device";
let id;

/** A random number for this browser. It keeps one person's history apart from another's. */
export function deviceId() {
  if (id) return id;
  try {
    id = localStorage.getItem(KEY);
    if (!id) localStorage.setItem(KEY, (id = crypto.randomUUID()));
  } catch {
    id ||= crypto.randomUUID(); // storage is off: a new number each visit
  }
  return id;
}

export function countUse(kind, item) {
  fetch("/api/usage", {
    method: "POST",
    keepalive: true,
    headers: { "Content-Type": "application/json", "x-device-id": deviceId() },
    body: JSON.stringify({ kind, item })
  }).catch(() => {}); // counting must never get in the way
}

export async function loadUsage({ days, who, code, signal }) {
  const params = new URLSearchParams({
    days,
    who,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"
  });
  const response = await fetch(`/api/usage?${params}`, {
    headers: { "x-device-id": deviceId(), "x-tester-code": encodeURIComponent(code || "") },
    signal
  });
  const body = await response.json().catch(() => null);
  if (!response.ok || !body) throw new Error(body?.error?.message || "Your dashboard could not load. Please try again.");
  return body;
}

export async function deleteUsage() {
  const response = await fetch("/api/usage", { method: "DELETE", headers: { "x-device-id": deviceId() } });
  if (!response.ok) throw new Error("Your history could not be deleted. Please try again.");
}
