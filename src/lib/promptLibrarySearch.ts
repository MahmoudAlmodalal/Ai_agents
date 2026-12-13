import type { PromptLibraryRecord } from './promptLibrary';
import { normalizeArabic, normalizeTechnicalSearch } from '../utils/searchUtils';

function asciiDigits(value: string) {
  return value.replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15));
}

export function buildPromptSearchIndex(records: readonly PromptLibraryRecord[]) {
  return new Map(records.map(prompt => {
    const fields = [
      prompt.slug, prompt.number, prompt.title, prompt.titleAr, prompt.benefit,
      prompt.category, prompt.difficulty, prompt.operation, prompt.purpose,
      prompt.recommendedTool, prompt.sourceLabel, prompt.body,
      ...prompt.inputFiles, ...prompt.outputFiles, ...prompt.warnings,
      ...prompt.topicRefs.map(topic => topic.title),
    ].join(' ');
    return [prompt.slug, {
      raw: asciiDigits(normalizeArabic(fields)),
      technical: asciiDigits(normalizeTechnicalSearch(fields)),
    }] as const;
  }));
}

type PromptSearchIndex = ReturnType<typeof buildPromptSearchIndex>;

/** Bare numbers and "step" use the learner path; "prompt" uses the source label. */
export function createPromptSearchMatcher(query: string, index: PromptSearchIndex) {
  const raw = asciiDigits(normalizeArabic(query));
  if (!raw) return () => true;
  const technical = asciiDigits(normalizeTechnicalSearch(query));

  const step = /^(?:(?:الخطوه|خطوه|step)(?: رقم)?\s+|#\s*)?(\d+)$/u.exec(raw);
  if (step) {
    const order = Number(step[1]);
    return (prompt: PromptLibraryRecord) => prompt.buildOrder === order;
  }

  const source = /^(?:برومبت|البرومبت|prompt)(?: رقم)?\s*#?\s*(\d+)$/u.exec(raw);
  if (source) {
    const number = Number(source[1]);
    return (prompt: PromptLibraryRecord) => /^\d+$/u.test(prompt.number) && Number(prompt.number) === number;
  }

  return (prompt: PromptLibraryRecord) => {
    const fields = index.get(prompt.slug);
    return Boolean(fields && (fields.raw.includes(raw) || (technical && fields.technical.includes(technical))));
  };
}
