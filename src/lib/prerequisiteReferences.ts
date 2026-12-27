// The source is authored prerequisite prose. Only explicit core-topic markers
// are recognized; never guess a topic from a filename, year or bare number.
const DIGITS = '[0-9٠-٩۰-۹]+';
const RANGE = `${DIGITS}(?:\\s*[-–—]\\s*${DIGITS})?`;
const REFERENCE = new RegExp(`(?:^|[\\s(])(?:الموضوع(?:ان|ين)?|المواضيع|موضوع(?:ان|ين)?|مواضيع)\\s+(${RANGE}(?:\\s*(?:أو|او|و)\\s*${RANGE})*)`, 'gu');
const SPANS = new RegExp(`(${DIGITS})(?:\\s*[-–—]\\s*(${DIGITS}))?`, 'gu');
const CORE_MAX = 58;

function number(value: string) {
  return Number(value.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))));
}

export function explicitPrerequisiteTopics(prose: string): number[] {
  const result = new Set<number>();
  for (const match of prose.matchAll(REFERENCE)) {
    for (const [, from, to] of match[1].matchAll(SPANS)) {
      const start = number(from);
      const end = to ? number(to) : start;
      if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end > CORE_MAX || end < start) continue;
      for (let n = start; n <= end; n++) result.add(n);
    }
  }
  return [...result];
}

export type PrerequisiteTopic = { number: string; slug: string; title: string };

export function prerequisiteReferences(prose: string, available: readonly PrerequisiteTopic[], current: string) {
  return explicitPrerequisiteTopics(prose).filter(n => n !== number(current)).map(n => ({
    number: String(n).padStart(2, '0'),
    topic: available.find(topic => number(topic.number) === n) ?? null,
  }));
}
