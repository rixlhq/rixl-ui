import {useEffect, useSyncExternalStore} from "react";
import {steerFields} from "./steer-fields";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function useSetting(key: string, options: string[], fallback: string) {
  const value = useSyncExternalStore(
    subscribe,
    () => {
      const saved = localStorage.getItem(key);
      return saved && options.includes(saved) ? saved : fallback;
    },
    () => fallback
  );

  function onValueChange(next: unknown) {
    if (typeof next !== "string" || !options.includes(next)) return;
    localStorage.setItem(key, next);
    for (const listener of listeners) listener();
  }

  return {options, value, onValueChange};
}

function useMotion() {
  return useSetting("rixl-ui-playground-motion", ["Static", "Glow", "Page-wide"], "Glow");
}

export function useGlow() {
  return useMotion().value === "Glow";
}

// Use the document root so the preview reaches popups mounted outside the layout.
export function useGlass() {
  const motion = useMotion();
  const angle = useSetting("rixl-ui-playground-angle", ["Vertical", "Diagonal"], "Diagonal");

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.glassDirection = angle.value;
    return () => {
      delete root.dataset.glassDirection;
    };
  }, [angle.value]);

  useEffect(() => {
    const root = document.documentElement;
    if (motion.value === "Glow") return steerFields(root);
    if (motion.value !== "Page-wide") return;
    function track(event: PointerEvent) {
      root.style.setProperty("--rixl-pointer", event.clientX + "px " + event.clientY + "px");
    }
    root.classList.add("docs-glass-light");
    root.addEventListener("pointermove", track, true);
    return () => {
      root.removeEventListener("pointermove", track, true);
      root.classList.remove("docs-glass-light");
      root.style.removeProperty("--rixl-pointer");
    };
  }, [motion.value]);

  return {motion, angle};
}
