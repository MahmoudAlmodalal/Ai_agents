import { initialCss, initialHtml, renderExercise } from './preview.js';

const html = document.getElementById('html');
const css = document.getElementById('css');
const frame = document.getElementById('preview');
const status = document.getElementById('status');
const run = document.getElementById('run');
const reset = document.getElementById('reset');

function preview() {
  for (const field of [html, css]) field.removeAttribute('aria-invalid');
  if (!('sandbox' in frame && 'srcdoc' in frame && frame.getAttribute('sandbox') === '')) {
    frame.hidden = true;
    run.disabled = true;
    status.textContent = 'تعذّر عزل المعاينة. راجع المصدر فقط أو افتح التمرين في متصفّح يدعم العزل.';
    return;
  }
  const result = renderExercise(html.value, css.value);
  if (!result.ok) {
    const field = document.getElementById(result.field);
    field?.setAttribute('aria-invalid', 'true');
    const where = field ? (field === html ? 'الهيكل' : 'التنسيق') + '، السطر ' + result.line + ' — ' : '';
    status.textContent = where + result.message + ' أبقينا آخر نتيجة سليمة.';
    field?.focus();
    return;
  }
  frame.srcdoc = result.srcdoc;
  frame.hidden = false;
  status.textContent = 'اجتاز المصدر الفحص. قارن المعاينة بالنتيجة المطلوبة أدناه.';
}

function restore() {
  html.value = initialHtml;
  css.value = initialCss;
  preview();
}

run.disabled = false;
reset.disabled = false;
run.addEventListener('click', preview);
reset.addEventListener('click', () => {
  if (window.confirm('هل تريد استبدال تعديلاتك بالمثال الأصلي؟')) {
    restore();
    html.focus();
  }
});
restore();
