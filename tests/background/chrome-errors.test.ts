import { ChromeErrorExplainer } from "../../src/background/chrome-errors";
import {
  GENERIC_SENTENCE,
  UserFacingError,
} from "../../src/shared/plain-words";
import { CHROME_TRANSLATIONS } from "../../src/wiring/chrome-translations";

describe("ChromeErrorExplainer", () => {
  const explainer = new ChromeErrorExplainer(CHROME_TRANSLATIONS, {
    error: vi.fn(),
  });

  it.each([
    [
      "Cannot access a chrome:// URL",
      "Chrome does not let extensions into its own pages",
    ],
    [
      'Cannot access contents of url "chrome://extensions/". Extension manifest must request permission to access this host.',
      "Chrome does not let extensions into its own pages",
    ],
    [
      "The extensions gallery cannot be scripted.",
      "Chrome does not let extensions into the Web Store",
    ],
    [
      'Cannot access contents of url "file:///Users/me/clip.html". Extension manifest must request permission to access this host.',
      "Turn on Allow access to file URLs for this extension to use it on local files",
    ],
    [
      "The 'activeTab' permission is required to script this tab",
      "Click the button on the tab that shows the video",
    ],
  ])("explains %s", (chromeSays, meaning) => {
    expect(explainer.explain(new Error(chromeSays))).toBe(meaning);
  });

  it.each([
    new Error("NETWORK_FAILED"),
    new TypeError("Cannot read properties of undefined"),
    "odd thing at /tmp/x",
  ])("keeps an unknown error to the console: %s", (error) => {
    const log = { error: vi.fn() };
    const own = new ChromeErrorExplainer(CHROME_TRANSLATIONS, log);

    expect(own.explain(error)).toBe(GENERIC_SENTENCE);
    expect(log.error).toHaveBeenCalledWith(expect.any(String), error);
  });

  it("shows a sentence written for the person", () => {
    expect(explainer.explain(new UserFacingError("No video here"))).toBe(
      "No video here",
    );
  });

  it("speaks only the translations it was given", () => {
    const own = new ChromeErrorExplainer(
      [{ pattern: /^Nope/, message: "Chrome said no" }],
      { error: vi.fn() },
    );

    expect(own.explain(new Error("Nope, not today"))).toBe("Chrome said no");
    expect(own.explain(new Error("Cannot access a chrome:// URL"))).toBe(
      GENERIC_SENTENCE,
    );
  });
});
