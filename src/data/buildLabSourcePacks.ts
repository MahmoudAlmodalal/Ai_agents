import { decodeAuthoredCode } from './authoredLabFileSource';
import { createStoredZip } from '@/src/lib/zipArchive';

export const NEXT_LAYOUT_SOURCE_PACK = {
  slug: 'nextjs-app-router',
  anchor: 'next-navigation-state-example',
  filename: 'next-layout-lab-sources.zip',
  files: [
    { id: 'next-layout-file-counter', path: 'app/layout-lab/Counter.jsx' },
    { id: 'next-layout-file-layout', path: 'app/layout-lab/layout.jsx' },
    { id: 'next-layout-file-one', path: 'app/layout-lab/one/page.jsx' },
    { id: 'next-layout-file-two', path: 'app/layout-lab/two/page.jsx' },
  ],
} as const;

export const NEXT_LAYOUT_SOURCE_README = `# مصادر مختبر التنقل في Next.js

هذه أربعة ملفات JSX تدريبية مطابقة للشرح، وليست مشروعًا يعمل وحده. لا تحتوي Root Layout أو package.json أو ملف القفل أو node_modules. لا يوجد تشغيل تلقائي.

1. فكّ الضغط في مجلد مستقل للمراجعة.
2. جهّز مشروع Next.js 15 App Router وReact 19 تدريبيًا جديدًا بالاعتماديات المثبّتة وRoot Layout وأمر npm run dev.
3. افحص الإصدارات في المشروع التدريبي فقط: npm ls next react react-dom --depth=0
4. انقل مجلد app/layout-lab إلى app في مشروع التدريب؛ إذا كنت تستخدم src/app، انقل layout-lab إلى src/app. لا تستبدل Root Layout ولا ملفات مشروعك الحقيقي.
5. شغّل npm run dev وافتح عنوان الطرفية المحلي مع /layout-lab/one. لا تنشر المشروع ولا تضف بيانات حقيقية.
6. ارفع عدادي التخطيط والصفحة إلى 1، وانتقل بالـLink. المتوقع 1 و0. ارفع عداد الصفحة إلى 1، ثم ارجع بالرابط العادي؛ المتوقع 0 و0. سجّل النتيجة الفعلية وطلب المستند الجديد.
7. عند غياب الأداة أو تعطيل JavaScript أو عدم التشغيل، سجّل «لم يُنفّذ». بقاء العداد لا يثبت حفظًا دائمًا أو أداءً أو نجاح مشروعك.

راجع شرح الموضوع 33 وسجل المختبر؛ هذه ملفات تدريبية لا سجل تنفيذ.
`;

export function buildLabSourcePack(slug: string | undefined, html: string) {
  const entry = NEXT_LAYOUT_SOURCE_PACK;
  if (slug !== entry.slug) return null;
  const id = `id="${entry.anchor}"`;
  const slot = `<!-- reader-example-return:${entry.anchor} -->`;
  if (html.split(id).length !== 2 || html.split(slot).length !== 2) return null;
  const start = html.indexOf(id), end = html.indexOf(slot);
  if (end <= start) return null;
  const section = html.slice(start, end);
  if ([...section.matchAll(/<pre\b[^>]*>\s*<code\b/g)].length !== entry.files.length) return null;
  const files = [];
  for (const [index, file] of entry.files.entries()) {
    const marker = `id="${file.id}"`;
    const next = entry.files[index + 1];
    if (section.split(marker).length !== 2 || !new RegExp('<h5\\b[^>]*\\s' + marker + '[^>]*>').test(section)) return null;
    const first = section.indexOf(marker);
    const last = next ? section.indexOf(`id="${next.id}"`) : section.length;
    if (last <= first) return null;
    const block = section.slice(first, last);
    if (!block.includes(`<span class="code-lang">${file.path}</span>`)) return null;
    const code = [...block.matchAll(/<pre\b[^>]*>\s*<code\b[^>]*>([\s\S]*?)<\/code>\s*<\/pre>/g)];
    if (code.length !== 1) return null;
    const source = decodeAuthoredCode(code[0][1]);
    if (!source || !/^(?:'use client';|import )/.test(source)) return null;
    files.push({ path: file.path, contents: source });
  }
  return { ...entry, sources: files, readme: NEXT_LAYOUT_SOURCE_README };
}

export type BuildLabSourcePack = NonNullable<ReturnType<typeof buildLabSourcePack>>;
export function buildLabSourcePackFiles(pack: BuildLabSourcePack) {
  return [{ path: 'README.md', contents: pack.readme }, ...pack.sources];
}
export function buildLabSourcePackDataUrl(pack: BuildLabSourcePack) {
  const bytes = createStoredZip(buildLabSourcePackFiles(pack), new Date('2026-12-01T00:00:00Z'));
  return 'data:application/zip;base64,' + btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''));
}
export function buildLabSourcePackArchiveRoot(pack: BuildLabSourcePack) {
  return `course/topics/${pack.slug}/build-sources`;
}
