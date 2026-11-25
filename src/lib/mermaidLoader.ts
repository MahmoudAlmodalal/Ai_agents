// Lazy loader for the mermaid bundle (~500 kB). Statically importing mermaid
// pulled it into the first-load JS of every page using a diagram viewer.
// This module keeps one shared dynamic-import promise and initializes mermaid
// once per theme, so pages only pay the cost when a diagram actually renders.

type MermaidApi = (typeof import('mermaid'))['default'];

let mermaidPromise: Promise<MermaidApi> | null = null;
let initializedTheme: 'dark' | 'neutral' | null = null;

export async function getMermaid(theme: 'dark' | 'neutral'): Promise<MermaidApi> {
  if (!mermaidPromise) {
    mermaidPromise = import('mermaid').then((mod) => mod.default);
  }
  const mermaid = await mermaidPromise;
  if (initializedTheme !== theme) {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'loose',
      theme,
      // SVG text labels (not HTML foreignObject labels): SVG labels honor
      // classDef text colors, so dark prebuilt nodes keep light captions.
      htmlLabels: false,
      fontFamily: 'inherit, system-ui, -apple-system, sans-serif',
      fontSize: 13,
      flowchart: {
        useMaxWidth: false,
        curve: 'basis',
      },
      sequence: {
        useMaxWidth: false,
        showSequenceNumbers: true,
      },
      er: {
        useMaxWidth: false,
      },
    });
    initializedTheme = theme;
  }
  return mermaid;
}
