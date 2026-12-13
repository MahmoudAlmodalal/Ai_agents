export function ToolSearchPhrase({ text }: { text: string }) {
  return <bdi dir="auto" data-tools-query-echo className="[overflow-wrap:anywhere]">{`«${text.trim()}»`}</bdi>;
}
