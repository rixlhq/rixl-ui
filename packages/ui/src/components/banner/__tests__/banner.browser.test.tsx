import {describe, it, expect, afterEach} from "vitest";
import {render, cleanup} from "@testing-library/react";
import {axeViolations} from "../../../../test/a11y";
import {Banner, BannerDescription, BannerTitle} from "../banner";

const LONG_TITLE = "Your subscription renewal could not be processed because the card on file was declined by the issuing bank";

function renderLongTitle() {
  return render(
    <Banner className="w-64">
      <BannerTitle>{LONG_TITLE}</BannerTitle>
    </Banner>
  );
}

describe("Banner Browser Mode", () => {
  afterEach(() => {
    cleanup();
    document.documentElement.classList.remove("light", "dark");
  });

  it("uses the full text column for a plain message", () => {
    const {getByRole} = render(
      <Banner className="w-96" role="alert">
        Upload failed. Please try again.
      </Banner>
    );
    const range = document.createRange();
    range.selectNodeContents(getByRole("alert"));
    expect(range.getClientRects()).toHaveLength(1);
  });

  it("wraps a long title onto more than one line", () => {
    const {getByText} = renderLongTitle();
    const title = getByText(LONG_TITLE);

    expect(title.getBoundingClientRect().height).toBeGreaterThan(parseFloat(getComputedStyle(title).lineHeight) * 1.5);
  });

  it("shows the whole title without clipping it", () => {
    const {getByText} = renderLongTitle();
    const title = getByText(LONG_TITLE);

    expect(title.scrollHeight).toBeLessThanOrEqual(title.clientHeight);
  });

  it("wraps an unbreakable title inside the banner", () => {
    const {getByText} = render(
      <Banner className="w-64">
        <BannerTitle>{"averyveryveryverylongunbrokenidentifier".repeat(3)}</BannerTitle>
      </Banner>
    );
    const title = getByText(/averyvery/);

    expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth);
  });

  for (const theme of ["light", "dark"]) {
    it(`has no WCAG 2.2 AA violations across every variant in the ${theme} theme`, async () => {
      document.documentElement.classList.add(theme);
      render(
        <div className="flex flex-col gap-4 bg-rixl-bg p-4">
          <Banner>
            <BannerTitle>Heads up</BannerTitle>
            <BannerDescription>You can add components to your app.</BannerDescription>
          </Banner>
          <Banner variant="destructive" role="alert">
            <BannerTitle>Upload failed</BannerTitle>
            <BannerDescription>The file is larger than 10 MB.</BannerDescription>
          </Banner>
          <Banner variant="success">
            <BannerTitle>Saved</BannerTitle>
            <BannerDescription>Your changes are live.</BannerDescription>
          </Banner>
          <Banner variant="warning">
            <BannerTitle>Storage almost full</BannerTitle>
            <BannerDescription>You have used 90% of your plan.</BannerDescription>
          </Banner>
        </div>
      );

      expect(await axeViolations(document.body)).toEqual([]);
    });
  }
});
