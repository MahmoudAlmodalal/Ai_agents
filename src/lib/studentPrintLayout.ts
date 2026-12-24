export function escapePrintText(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function printBidiText(text: string) {
  return text.split(/([A-Za-z][A-Za-z0-9_.+-]*|[0-9]+)/g).map((part, index) =>
    index % 2 ? '<bdi dir="ltr">' + escapePrintText(part) + '</bdi>' : escapePrintText(part)).join('');
}

export function printWritingField(label: string, lines: number) {
  return `<dt>${escapePrintText(label)}</dt><dd aria-label="مساحة كتابة فارغة">${Array.from({ length: lines }, () => '<span class="writing-line" aria-hidden="true"></span>').join('')}</dd>`;
}

export const STUDENT_PRINT_STYLE = `<style>
  * { box-sizing: border-box; }
  :root { color-scheme: light; }
  body { margin: 0; padding: 1rem; font: 1rem/1.6 Tahoma, "Noto Sans Arabic", "Noto Naskh Arabic", Arial, sans-serif; color: #17283b; background: #edf2f6; }
  main { width: 100%; max-width: 740px; margin: auto; overflow-wrap: anywhere; }
  .screen-help { padding: .8rem 1rem; margin: 0 0 1rem; border: 1px solid #9cabb7; border-radius: .6rem; background: white; }
  .round { background: #fff; padding: 1.2rem; margin: 0 0 1rem; border: 1px solid #bdc9d3; border-radius: .65rem; }
  .masthead { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .35rem; padding-bottom: .4em; border-bottom: 2px solid #17656a; font-weight: 700; color: #17656a; }
  .eyebrow { font-size: .9em; }
  h1 { line-height: 1.25; font-size: 1.45em; margin: .55em 0 .25em; }
  h2 { font-size: 1.2em; line-height: 1.4; margin: .15em 0 .35em; }
  p { margin: .3em 0; }
  .note { font-size: .91em; color: #41556a; }
  .scenario { border: 1px solid #9cabb7; background: #f5f8fa; border-radius: .45rem; padding: .5em .75em; margin: .6em 0; }
  .question { font-weight: 700; }
  dl { margin: .4em 0; }
  dt { font-size: .95em; font-weight: 700; margin: .25em 0 0; }
  dd { margin: 0 0 .25em; }
  .writing-line { display: block; min-block-size: 2.15em; border-block-end: 1px solid #8193a3; }
  .inline-blank { display: inline-block; min-inline-size: 3em; border-block-end: 1px solid #8193a3; line-height: 1.3; }
  .box { display: inline-block; width: .9em; height: .9em; border: 1px solid #526171; vertical-align: middle; margin-inline: .2em; }
  .footer { border-top: 1px solid #bdc9d3; padding-top: .4em; margin-top: .7em; font-size: .86em; color: #41556a; }
  @page { size: A4; margin: 14mm 15mm; }
  @media print {
    body { margin: 0; padding: 0; color: #151515; background: white; font-size: 12pt; line-height: 1.5; }
    main { max-width: none; }
    .screen-help { display: none; }
    .round { padding: 0; border: 0; border-radius: 0; margin: 0; break-after: page; break-inside: avoid; }
    .round:last-child { break-after: auto; }
    .masthead, .note, .footer { color: #222; }
    .masthead { border-color: #444; }
    .scenario { border-color: #777; background: white; }
    .writing-line { min-block-size: 10mm; border-color: #777; }
    dt, dd { break-inside: avoid; }
  }
</style>`;
