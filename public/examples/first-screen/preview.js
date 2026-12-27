// This is a small line grammar, not a browser HTML/CSS parser. Never insert
// the submitted document or let the browser resolve a resource in it.
export const initialHtml = `<h1>مهامي لهذا اليوم</h1>
<p>ابدأ بمهمة واحدة.</p>
<button>أضف مهمة</button>`;
export const initialCss = `h1 { color: #25375e; font-size: 26px; }
p { color: #374151; margin: 12px; }
button { background-color: #1855ba; color: #ffffff; padding: 12px; }`;

const elements = ['h1', 'p', 'button'];
const escapeText = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const error = (field, line, message) => ({ ok: false, field, line, message });

function validValue(property, value) {
  if (property === 'color' || property === 'background-color') return /^#[a-fA-F0-9]{6}$/.test(value);
  const size = /^(\d{1,2})px$/.exec(value);
  if (!size) return false;
  if (property === 'font-size') return Number(size[1]) >= 12 && Number(size[1]) <= 48;
  return (property === 'padding' || property === 'margin') && Number(size[1]) <= 40;
}

export function renderExercise(html, css) {
  if (html.length + css.length > 16384 || new TextEncoder().encode(html + css).byteLength > 16384) {
    return error('both', 0, 'اختصر الملفين إلى ١٦ كيلوبايت معًا ثم أعد المحاولة.');
  }
  const body = [];
  const styles = [];
  const lines = html.split('\n');
  for (const [i, raw] of lines.entries()) {
    if (!raw.trim()) continue;
    const match = /^<(h1|p|button)>([^<>]*)<\/\1>$/.exec(raw.trim());
    if (!match || !match[2].trim() || elements[body.length] !== match[1]) {
      return error('html', i + 1, 'اكتب العنوان ثم الفقرة ثم الزر، كل عنصر بنص فقط في سطر دون سمات.');
    }
    const [, tag, text] = match;
    body.push(`<${tag}>${escapeText(text)}</${tag}>`);
  }
  if (body.length !== elements.length) return error('html', lines.length + 1, 'أكمل العناصر الثلاثة حسب ترتيب المثال.');
  for (const [i, raw] of css.split('\n').entries()) {
    if (!raw.trim()) continue;
    const match = /^(h1|p|button)\s*\{([^{}]+)\}$/.exec(raw.trim());
    if (!match) return error('css', i + 1, 'اكتب قاعدة واحدة للعنوان أو الفقرة أو الزر في هذا السطر.');
    const declarations = [];
    for (const part of match[2].trim().replace(/;$/, '').split(';')) {
      const pair = /^([a-z-]+)\s*:\s*([#a-zA-Z0-9]+)$/.exec(part.trim());
      if (!pair || !validValue(pair[1], pair[2])) {
        return error('css', i + 1, 'راجع اسم الخاصية ومدى القيمة، وافصل الخصائص بفاصلة منقوطة.');
      }
      declarations.push(pair[1] + ':' + pair[2]);
    }
    styles.push(match[1] + '{' + declarations.join(';') + '}');
  }
  const policy = "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'";
  const srcdoc = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${policy}">
<style>body{background:#fff;color:#17213d;font-family:system-ui;overflow-wrap:anywhere}
button{font:inherit;min-height:44px;max-width:100%;border:0;border-radius:8px}
${styles.join('\n')}</style></head><body>${body.join('\n')}</body></html>`;
  return { ok: true, srcdoc };
}
