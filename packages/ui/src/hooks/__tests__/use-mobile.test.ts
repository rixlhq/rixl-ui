import {createElement} from "react";
import {renderToString} from "react-dom/server";
import {act, renderHook} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vitest";
import {useIsMobile} from "../use-mobile";

const originalWidth = window.innerWidth;

function stubViewport(width: number) {
  const listeners = new Set<() => void>();
  Object.defineProperty(window, "innerWidth", {configurable: true, value: width});
  const addEventListener = vi.fn((_type: string, listener: () => void) => listeners.add(listener));
  const removeEventListener = vi.fn((_type: string, listener: () => void) => listeners.delete(listener));
  const matchMedia = vi.fn((query: string) => ({
    matches: width < 768,
    media: query,
    addEventListener,
    removeEventListener,
  }));
  vi.stubGlobal("matchMedia", matchMedia);
  return {
    matchMedia,
    addEventListener,
    removeEventListener,
    listenerCount: () => listeners.size,
    resize(next: number) {
      Object.defineProperty(window, "innerWidth", {configurable: true, value: next});
      listeners.forEach((listener) => listener());
    },
  };
}

describe("useIsMobile", () => {
  afterEach(() => {
    Object.defineProperty(window, "innerWidth", {configurable: true, value: originalWidth});
  });

  it("is true below the 768px breakpoint", () => {
    stubViewport(767);
    expect(renderHook(() => useIsMobile()).result.current).toBe(true);
  });

  it("is false at the breakpoint and above", () => {
    stubViewport(768);
    expect(renderHook(() => useIsMobile()).result.current).toBe(false);
  });

  it("updates when the viewport crosses the breakpoint", () => {
    const viewport = stubViewport(1024);
    const {result} = renderHook(() => useIsMobile());

    act(() => viewport.resize(500));

    expect(result.current).toBe(true);
  });

  it("subscribes to the 767px maximum-width media query", () => {
    const viewport = stubViewport(1024);
    renderHook(() => useIsMobile());

    expect(viewport.matchMedia).toHaveBeenCalledWith("(max-width: 767px)");
  });

  it("subscribes to media query change events", () => {
    const viewport = stubViewport(1024);
    renderHook(() => useIsMobile());

    expect(viewport.addEventListener).toHaveBeenCalledWith("change", expect.any(Function));
  });

  it("removes its media query change listener on unmount", () => {
    const viewport = stubViewport(1024);
    const {unmount} = renderHook(() => useIsMobile());

    unmount();

    expect(viewport.removeEventListener).toHaveBeenCalledWith("change", expect.any(Function));
    expect(viewport.listenerCount()).toBe(0);
  });

  it("renders as desktop on the server", () => {
    function Probe() {
      return String(useIsMobile());
    }

    expect(renderToString(createElement(Probe))).toBe("false");
  });
});
