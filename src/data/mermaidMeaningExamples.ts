// Fixed teaching sources, shared by the lesson and both material archives.
// Example A is deliberately invalid; B is syntactically valid but wrong.
export const MERMAID_MEANING_TOPIC = 'mermaid-syntax';
export const MERMAID_MEANING_EXAMPLES = [
  {
    id: 'A',
    filename: 'broken.mmd',
    source: `flowchart TD
    Check{"Slot available?"
    Check -- Yes --> Continue["Offer next step"]
    Check -- No --> Unavailable["Show unavailable"]`,
  },
  {
    id: 'B',
    filename: 'wrong-meaning.mmd',
    source: `flowchart TD
    Check{"Slot available?"}
    Continue["Offer next step"]
    Unavailable["Show unavailable"]
    Check -- Yes --> Continue
    Check -- No --> Continue`,
  },
  {
    id: 'C',
    filename: 'expected-meaning.mmd',
    source: `flowchart TD
    Check{"Slot available?"}
    Continue["Offer next step"]
    Unavailable["Show unavailable"]
    Check -- Yes --> Continue
    Check -- No --> Unavailable`,
  },
] as const;

type MeaningExample = typeof MERMAID_MEANING_EXAMPLES[number];

export function mermaidMeaningDataUrl(example: MeaningExample) {
  return 'data:text/plain;charset=utf-8,' + encodeURIComponent(example.source);
}

export function mermaidMeaningCodeHtml(example: MeaningExample) {
  return example.source.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function mermaidMeaningArchivePath(example: MeaningExample) {
  return `course/topics/${MERMAID_MEANING_TOPIC}/examples/${example.filename}`;
}
