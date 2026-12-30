// A person is only ever shown a sentence written for them. An error carries one
// only by being a UserFacingError; anything else is for the console, and the
// person gets the generic sentence.
export const GENERIC_SENTENCE = "Something went wrong, please try again";

// An error whose message is a sentence for the person who clicked.
export class UserFacingError extends Error {}

// Where the original of an error is written down.
export interface ErrorLog {
  error(...details: unknown[]): void;
}

// The sentence an error was given for a person, if it was given one.
export function ownSentence(error: unknown): string | undefined {
  return error instanceof UserFacingError ? error.message : undefined;
}
