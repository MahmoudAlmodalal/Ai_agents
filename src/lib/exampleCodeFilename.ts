/** Explicit simple source names appearing as a complete code-header segment.
 * This does not infer a filesystem path or assert a downloadable artifact. */
export function isExampleCodeFilename(name:string){
  return /^[a-z0-9][a-z0-9_-]{0,79}\.(?:py|mjs|cjs|js|jsx|ts|tsx|sh|html|css|sql|json|yaml|yml)$/.test(name);
}

export function codeFilenamesInHeader(label:string){
  return [...new Set(label.split('·').map(value=>value.trim()).filter(isExampleCodeFilename))];
}
