import {useLayoutEffect, useSyncExternalStore} from "react";

export type Direction = "ltr" | "rtl";

const DIRECTION_STORAGE_KEY = "rixl-ui-playground-direction";

const listeners = new Set<() => void>();

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

function readDirection(): Direction {
  return localStorage.getItem(DIRECTION_STORAGE_KEY) === "rtl" ? "rtl" : "ltr";
}

/** The page's reading direction. Setting `dir` on `<html>` also covers portalled popups and the mobile sidebar sheet. Pre-rendered pages are LTR; hydration then switches to the saved direction. */
export function useDirection(): [Direction, (next: Direction) => void] {
  const direction = useSyncExternalStore<Direction>(subscribe, readDirection, () => "ltr");

  const setDirection = (next: Direction) => {
    localStorage.setItem(DIRECTION_STORAGE_KEY, next);
    for (const onChange of listeners) onChange();
  };

  useLayoutEffect(() => {
    document.documentElement.dir = direction;
  }, [direction]);

  return [direction, setDirection];
}
