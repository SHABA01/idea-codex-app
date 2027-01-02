import { useEffect, useState } from "react";

const PREFIX = "ideacodex-kept-";

/**
 * useState for things people type: it survives a reload and leaving the page.
 * It is kept only until the tab closes, because ideas are personal.
 */
export function useKeptState(name, initial) {
  const key = PREFIX + name;
  const start = () => (typeof initial === "function" ? initial() : initial);
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(key)) ?? start();
    } catch {
      return start();
    }
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage is off: it stays until the page closes
    }
  }, [key, value]);

  return [value, setValue];
}

export function forgetKept(name) {
  try {
    sessionStorage.removeItem(PREFIX + name);
  } catch {
    // Nothing was kept
  }
}
