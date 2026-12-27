import { BidiText } from './BidiText';

/** Isolate whole commands, paths and expressions including punctuation in RTL prose. */
export function LessonText({ text }: { text: string }) {
  return text.split(/(`[^`]+`)/g).map((part, index) =>
    part.startsWith('`')
      ? <code key={index} dir="ltr" className="text-[0.92em] [overflow-wrap:anywhere] [unicode-bidi:isolate]">{part.slice(1, -1)}</code>
      : <BidiText key={index} text={part} />
  );
}
