/**
 * Splits text around literal tokens, keeping each token as its own part.
 * Plain string search, so tokens never need regex escaping.
 */
export function splitTokens(text: string, tokens: readonly string[]): string[] {
  const parts: string[] = [];
  let rest = text;
  while (rest) {
    let at = -1;
    let found = "";
    for (const token of tokens) {
      if (!token) continue;
      const i = rest.indexOf(token);
      if (i !== -1 && (at === -1 || i < at)) {
        at = i;
        found = token;
      }
    }
    if (at === -1) {
      parts.push(rest);
      break;
    }
    if (at > 0) parts.push(rest.slice(0, at));
    parts.push(found);
    rest = rest.slice(at + found.length);
  }
  return parts;
}
