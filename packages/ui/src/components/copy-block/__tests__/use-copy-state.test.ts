import {act, renderHook} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vitest";
import {useCopyState} from "../use-copy-state";

function stubClipboard(writeText: (text: string) => Promise<void>) {
  vi.stubGlobal("navigator", {...navigator, clipboard: {writeText}});
}

describe("useCopyState", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("starts idle", () => {
    const {result} = renderHook(() => useCopyState("one"));

    expect(result.current.state).toBe("idle");
  });

  it("resets copied feedback when the value changes", async () => {
    stubClipboard(vi.fn().mockResolvedValue(undefined));
    const {result, rerender} = renderHook(({value}) => useCopyState(value), {initialProps: {value: "one"}});

    await act(async () => result.current.handleCopy());
    expect(result.current.state).toBe("copied");

    rerender({value: "two"});
    expect(result.current.state).toBe("idle");
  });

  it("discards a stale clipboard result after the value changes and copies the new value", async () => {
    let finishFirst: (() => void) | undefined;
    const first = new Promise<void>((resolve) => {
      finishFirst = resolve;
    });
    const writeText = vi
      .fn()
      .mockImplementationOnce(() => first)
      .mockResolvedValueOnce(undefined);
    stubClipboard(writeText);
    const {result, rerender} = renderHook(({value}) => useCopyState(value), {initialProps: {value: "one"}});

    act(() => {
      void result.current.handleCopy();
    });
    expect(result.current.state).toBe("pending");

    rerender({value: "two"});
    await act(async () => {
      finishFirst?.();
      await first;
    });
    expect(result.current.state).toBe("idle");

    await act(async () => result.current.handleCopy());
    expect(writeText).toHaveBeenLastCalledWith("two");
    expect(result.current.state).toBe("copied");
  });

  it("does not start a second copy while confirmation is pending", async () => {
    let finish: (() => void) | undefined;
    const pending = new Promise<void>((resolve) => {
      finish = resolve;
    });
    const writeText = vi.fn().mockImplementation(() => pending);
    stubClipboard(writeText);
    const {result} = renderHook(() => useCopyState("one"));

    act(() => {
      void result.current.handleCopy();
    });
    await act(async () => result.current.handleCopy());
    expect(writeText).toHaveBeenCalledTimes(1);

    await act(async () => {
      finish?.();
      await pending;
    });
  });

  it("restarts copied feedback timing when another copy succeeds", async () => {
    vi.useFakeTimers();
    stubClipboard(vi.fn().mockResolvedValue(undefined));
    const {result} = renderHook(() => useCopyState("one"));

    await act(async () => result.current.handleCopy());
    act(() => vi.advanceTimersByTime(1000));
    await act(async () => result.current.handleCopy());
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.state).toBe("copied");

    act(() => vi.advanceTimersByTime(500));
    expect(result.current.state).toBe("idle");
  });

  it("clears active copied feedback timing when unmounted", async () => {
    vi.useFakeTimers();
    stubClipboard(vi.fn().mockResolvedValue(undefined));
    const {result, unmount} = renderHook(() => useCopyState("one"));

    await act(async () => result.current.handleCopy());
    expect(vi.getTimerCount()).toBe(1);

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });

  it("keeps the current copy pending when a stale request fails", async () => {
    let failFirst: ((error: Error) => void) | undefined;
    let finishSecond: (() => void) | undefined;
    const first = new Promise<void>((_resolve, reject) => {
      failFirst = reject;
    });
    const second = new Promise<void>((resolve) => {
      finishSecond = resolve;
    });
    const writeText = vi
      .fn()
      .mockImplementationOnce(() => first)
      .mockImplementationOnce(() => second);
    stubClipboard(writeText);
    const {result, rerender} = renderHook(({value}) => useCopyState(value), {initialProps: {value: "one"}});

    act(() => {
      void result.current.handleCopy();
    });
    rerender({value: "two"});
    act(() => {
      void result.current.handleCopy();
    });

    await act(async () => {
      failFirst?.(new Error("Denied"));
      await first.catch(() => {});
    });

    expect(result.current.state).toBe("pending");
    await act(async () => result.current.handleCopy());
    expect(writeText).toHaveBeenCalledTimes(2);

    await act(async () => {
      finishSecond?.();
      await second;
    });
  });

  it("returns to idle after a failed copy and accepts a retry", async () => {
    const writeText = vi.fn().mockRejectedValueOnce(new Error("Denied")).mockResolvedValueOnce(undefined);
    stubClipboard(writeText);
    const {result} = renderHook(() => useCopyState("one"));

    await act(async () => result.current.handleCopy());
    expect(result.current.state).toBe("idle");

    await act(async () => result.current.handleCopy());
    expect(writeText).toHaveBeenCalledTimes(2);
    expect(result.current.state).toBe("copied");
  });
});
