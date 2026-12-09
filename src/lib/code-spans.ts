/** Splits text on `backticks`, the one formatting daily text allows (see content/daily/AGENTS.md). */
export const codeSpans = (text: string) =>
  text.split(/`([^`]+)`/).map((part, i) => ({ code: i % 2 === 1, text: part }))
