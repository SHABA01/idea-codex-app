import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { setTheme, themes, useTheme } from "../utils/theme";
import "../styles/ThemeMenu.css";

/** The theme button in every top bar, with its drop-down. */
export default function ThemeMenu() {
  const { choice } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const current = themes.find((theme) => theme.id === choice);

  useEffect(() => {
    if (!isOpen) return;
    rootRef.current.querySelector("[aria-checked=true]").focus();
    const onPointerDown = (event) => !rootRef.current.contains(event.target) && setIsOpen(false);
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [isOpen]);

  const close = () => {
    setIsOpen(false);
    buttonRef.current.focus();
  };

  const onKeyDown = (event) => {
    if (event.key === "Escape") return close();
    if (event.key === "Tab") return setIsOpen(false);
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const items = [...event.currentTarget.children];
    items.at((items.indexOf(document.activeElement) + step) % items.length).focus();
  };

  return (
    <div className="theme-menu" ref={rootRef}>
      <button
        type="button"
        ref={buttonRef}
        className="theme-menu-button"
        aria-label={`Theme: ${current.label}`}
        title={`Theme: ${current.label}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <current.Icon size={20} aria-hidden />
      </button>

      {isOpen && (
        <div className="theme-menu-list" role="menu" aria-label="Theme" onKeyDown={onKeyDown}>
          {themes.map((theme) => (
            <button
              key={theme.id}
              type="button"
              role="menuitemradio"
              aria-checked={theme.id === choice}
              onClick={() => {
                close();
                setTheme(theme.id, buttonRef.current);
              }}
            >
              <theme.Icon size={18} aria-hidden />
              <span>{theme.label}</span>
              {theme.id === choice && <Check size={16} aria-hidden />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
