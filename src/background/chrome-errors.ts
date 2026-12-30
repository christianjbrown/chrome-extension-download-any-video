import { errorMessage } from "../shared/error-message";
import {
  GENERIC_SENTENCE,
  ownSentence,
  type ErrorLog,
} from "../shared/plain-words";
import type { ErrorExplainer } from "./download-steps";

// A refusal Chrome words its own way, and what to say instead.
export interface Translation {
  readonly pattern: RegExp;
  readonly message: string;
}

// Written before the original of a failure in the console.
const LOG_LABEL = "Download failed:";

const sentenceFor = (error: unknown): string =>
  ownSentence(error) ?? GENERIC_SENTENCE;

// Says what Chrome's terser refusals mean for the person who clicked.
// The first translation whose pattern matches wins. Anything else Chrome says
// goes to the console and no further.
export class ChromeErrorExplainer implements ErrorExplainer {
  constructor(
    private readonly translations: readonly Translation[],
    private readonly log: ErrorLog,
  ) {}

  explain(error: unknown): string {
    this.log.error(LOG_LABEL, error);
    return this.translation(errorMessage(error)) ?? sentenceFor(error);
  }

  private translation(message: string): string | undefined {
    return this.translations.find(({ pattern }) => pattern.test(message))
      ?.message;
  }
}
