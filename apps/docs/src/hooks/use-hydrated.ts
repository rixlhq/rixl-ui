import {useSyncExternalStore} from "react";

const subscribe = () => () => {};

/** False while pre-rendering and hydrating, true afterwards: gates markup that depends on the visitor's clock or browser. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
