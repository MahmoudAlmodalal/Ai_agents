/** Explicit simple source names appearing as a complete code-header segment.
 * This does not infer a filesystem path or assert a downloadable artifact. */
export function isExampleCodeFilename(name:string){
  return /^[a-z0-9][a-z0-9_-]{0,79}\.(?:py|mjs|cjs|js|jsx|ts|tsx|sh|html|css|sql|json|yaml|yml)$/.test(name);
}

// These copy-only training paths have a complete literal header segment on
// the specified example. Do not infer basenames, arbitrary paths, or pack
// contents: those have their own separate native file inventory.
const OPTIONAL_CODE_PATHS=[
  {slug:'nextjs-app-router',anchor:'next-template-boundary-proof',name:'app/layout-lab/template.jsx'},
  {slug:'vercel-frontend-deployment',anchor:'next-server-render-env-proof',name:'app/render-dynamic-lab/page.jsx'},
] as const;
type ExampleLocation={slug:string;anchor:string};
export function isExampleCodeReference(name:string){
  return isExampleCodeFilename(name)||OPTIONAL_CODE_PATHS.some(entry=>entry.name===name);
}

/** Partial simple names never infer a path or match a full wrong extension. */
export function isPartialExampleCodeReference(name:string){
  return /^[a-z0-9][a-z0-9_-]{3,79}(?:\.[a-z]{1,3})?$/.test(name);
}
export function matchesIndexedExampleCodeName(indexedName:string,query:string){
  const name=indexedName.toLowerCase();
  if(isExampleCodeReference(query))return name===query;
  return isPartialExampleCodeReference(query)&&!name.includes('/')&&name.includes(query);
}

export function codeFilenamesInHeader(label:string,location?:ExampleLocation){
  return [...new Set(label.split('·').map(value=>value.trim()).filter(name=>
    isExampleCodeFilename(name)||Boolean(location&&OPTIONAL_CODE_PATHS.some(entry=>
      entry.slug===location.slug&&entry.anchor===location.anchor&&entry.name===name
    ))
  ))];
}
