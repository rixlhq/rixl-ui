import {useEffect, useSyncExternalStore} from "react";
import {steerFields, steerPage} from "./steer-fields";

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
    if (motion.value === "Page-wide") return steerPage(root);
  }, [motion.value]);

  return {motion, angle};
}
