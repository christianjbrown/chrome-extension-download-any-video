// An error's own text can end up in front of a person, so only the files that
// are known to keep it from them may read it. Anything new shows a sentence
// from shared/plain-words instead.
const READERS = [
  // Match Chrome's messages to sentences of our own, or to a closed tab.
  "background/chrome-errors.ts",
  "background/closed-tab-action.ts",
  // Shows the message of a UserFacingError only.
  "shared/plain-words.ts",
  "shared/error-message.ts",
];

const READS_ERROR_TEXT = /errorMessage\(|\b(?:error|cause)\.message\b/;

const sources = import.meta.glob("../src/**/*.ts", {
  query: "?raw",
  import: "default",
  eager: true,
});

describe("an error's own text", () => {
  it("is read only where it is kept from the person", () => {
    const readers = Object.entries(sources)
      .filter(([, text]) => READS_ERROR_TEXT.test(text))
      .map(([path]) => path.replace("../src/", ""));

    expect(new Set(readers)).toEqual(new Set(READERS));
  });
});
