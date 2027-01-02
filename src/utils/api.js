import { useState } from "react";
import { deviceId } from "./usage";

const CODE_KEY = "ideacodex-tester-code";

export class ApiError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

/** Calls one of our AI routes. Throws an ApiError with a message fit to show. */
export async function postToAI(route, body, { code, signal } = {}) {
  let response;
  try {
    response = await fetch(`/api/${route}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-tester-code": encodeURIComponent(code || ""), "x-device-id": deviceId() },
      body: JSON.stringify(body),
      signal
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError("offline", "Could not connect. Check your internet and try again.");
  }

  if (!response.ok) {
    const details = await response.json().catch(() => null);
    throw new ApiError(
      details?.error?.code || "failed",
      details?.error?.message || "Something went wrong. Please try again."
    );
  }
  return response;
}

const isStored = (code) => {
  try {
    return localStorage.getItem(CODE_KEY) === code;
  } catch {
    return false;
  }
};

export function readCode() {
  // Testers get a link that ends in #code=...; the part after # is never sent
  // to the server by the browser
  const fromLink = new URLSearchParams(window.location.hash.slice(1)).get("code");
  try {
    if (fromLink) localStorage.setItem(CODE_KEY, fromLink);
    return fromLink || localStorage.getItem(CODE_KEY) || "";
  } catch {
    return fromLink || "";
  }
}

/** Saves the code from a tester's link, then takes it out of the address bar, where others could see it. */
export function hideCodeInAddress() {
  const fromLink = new URLSearchParams(window.location.hash.slice(1)).get("code");
  // Without storage the address is the only place that keeps the code through a reload
  if (!fromLink || readCode() !== fromLink || !isStored(fromLink)) return;
  window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
}

export function useTesterCode() {
  const [code, setCode] = useState(readCode);

  const saveCode = (next) => {
    setCode(next);
    try {
      if (next) localStorage.setItem(CODE_KEY, next);
      else localStorage.removeItem(CODE_KEY);
    } catch {
      // Storage is off: the code still works until the page closes
    }
  };

  return [code, saveCode];
}
