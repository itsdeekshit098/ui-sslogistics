import type { HighlightSegment } from "./highlight.types";

const normalize = (value: string): string => value.replace(/\s+/g, "").toLowerCase();

/**
 * Splits `text` around the first match of `query`, ignoring capitals and spaces
 * ("ka01" matches "KA 01 AB 1234"). With no query or no match it returns the text whole.
 */
export function getHighlightSegments(text: string, query: string): HighlightSegment[] {
  const whole = [{ text, highlighted: false }];
  if (!query.trim()) return whole;

  const normalizedQuery = normalize(query);
  const matchIndex = normalize(text).indexOf(normalizedQuery);
  if (matchIndex === -1) return whole;

  // Map the match back onto the original string, which still has its spaces.
  let position = 0;
  let start = -1;
  let end = -1;
  for (let i = 0; i < text.length; i++) {
    if (/\s/.test(text[i])) continue;
    if (position === matchIndex) start = i;
    if (position === matchIndex + normalizedQuery.length - 1) {
      end = i + 1;
      break;
    }
    position++;
  }
  if (start === -1 || end === -1) return whole;

  const segments: HighlightSegment[] = [];
  if (start > 0) segments.push({ text: text.slice(0, start), highlighted: false });
  segments.push({ text: text.slice(start, end), highlighted: true });
  if (end < text.length) segments.push({ text: text.slice(end), highlighted: false });
  return segments;
}
