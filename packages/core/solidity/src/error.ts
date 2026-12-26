export type OptionsErrorMessages = { [prop in string]?: string };

export class OptionsError extends Error {
  constructor(readonly messages: OptionsErrorMessages) {
    super('Invalid options');
  }
}

/**
 * Runs all of the given validations, then throws a single `OptionsError` with the messages from every one that failed.
 * If more than one validation reports the same option, the first message is kept.
 */
export function validateAll(...validations: (() => void)[]): void {
  let messages: OptionsErrorMessages = {};

  for (const validate of validations) {
    try {
      validate();
    } catch (e: unknown) {
      if (!(e instanceof OptionsError)) {
        throw e;
      }
      messages = { ...e.messages, ...messages };
    }
  }

  if (Object.keys(messages).length > 0) {
    throw new OptionsError(messages);
  }
}
