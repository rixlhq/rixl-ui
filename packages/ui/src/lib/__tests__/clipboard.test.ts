import {describe, expect, it, vi} from "vitest";
import {copyToClipboard} from "../clipboard";

describe("copyToClipboard", () => {
  it("writes the exact text through the Clipboard API", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", {...navigator, clipboard: {writeText}});

    await copyToClipboard("copy me");

    expect(writeText).toHaveBeenCalledWith("copy me");
  });

  it("rejects when the Clipboard API is unavailable", async () => {
    vi.stubGlobal("navigator", {...navigator, clipboard: undefined});

    await expect(copyToClipboard("abc")).rejects.toThrow("Clipboard API unavailable");
  });
});
