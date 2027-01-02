import { useSyncExternalStore } from "react";
import { Lightbulb, Monitor, Moon, Sun } from "lucide-react";
import { animateThemeChange } from "./themeAnimation";

/** The choices in the theme menu. index.html applies the saved one before the page shows. */
export const themes = [
  { id: "light", label: "Light", Icon: Sun },
  { id: "dark", label: "Dark", Icon: Moon },
  { id: "lamplight", label: "Lamplight", Icon: Lightbulb },
  { id: "system", label: "System", Icon: Monitor }
];

const KEY = "theme";
const deviceIsDark = window.matchMedia("(prefers-color-scheme: dark)");
const listeners = new Set();

const isChoice = (value) => themes.some((theme) => theme.id === value);

function readChoice() {
  try {
    const saved = localStorage.getItem(KEY);
    return isChoice(saved) ? saved : "system";
  } catch {
    return "system";
  }
}

let choice = readChoice();

/** The colours on screen: light, dark or lamplight. */
const shown = () => (choice === "system" ? (deviceIsDark.matches ? "dark" : "light") : choice);

function apply() {
  document.documentElement.dataset.theme = shown();
  listeners.forEach((listener) => listener());
}

/** `from` is the button that was pressed: the animation starts there. */
export function setTheme(next, from) {
  const before = shown();
  choice = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // Storage is off: the theme lasts until the page closes
  }
  if (shown() === before) apply();
  else animateThemeChange(apply, from);
}

deviceIsDark.addEventListener("change", () => choice === "system" && apply());

// Another tab changed it
window.addEventListener("storage", (event) => {
  if (event.key !== KEY) return;
  choice = readChoice();
  apply();
});

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useTheme = () => ({
  choice: useSyncExternalStore(subscribe, () => choice),
  shown: useSyncExternalStore(subscribe, shown)
});
