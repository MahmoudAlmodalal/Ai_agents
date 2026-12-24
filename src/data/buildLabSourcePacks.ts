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

export const REACT_ROW_SOURCE_PACK = {
  slug: 'react-components-state',
  anchor: 'react-list-key-identity',
  filename: 'react-row-keys-sources.zip',
  title: 'مفاتيح React',
  header: 'React JSX · app/page.jsx · training project',
  blockIndex: 1,
} as const;

export const NEXT_PUBLIC_SOURCE_PACK = {
  slug: 'vercel-frontend-deployment',
  anchor: 'next-public-build-proof',
  filename: 'next-public-build-sources.zip',
  title: 'قيمة البناء العامة',
  header: 'JSX · app/page.jsx · مشروع مستقل',
  blockIndex: 0,
} as const;

const REACT_ROW_README = `# مصادر مختبر مفاتيح React

ملف app/page.jsx تدريبي واحد مطابق للشرح، وليس تطبيقًا مستقلًا. لا يوجد Root Layout أو package.json أو ملف القفل أو node_modules.

1. فكّ الضغط في مجلد منفصل للمراجعة. جهّز مشروع Next.js 15 App Router وReact 19 تدريبيًا جديدًا باعتمادياته وRoot Layout وأمر npm run dev.
2. افحص npm ls next react react-dom --depth=0 في مجلد التدريب، ثم انقل page.jsx إلى app (أو src/app) في مشروع التدريب فقط. لا تستبدل صفحة مشروعك الحقيقي.
3. شغّل npm run dev وافتح العنوان المحلي. علّم كاميرا BH-01 في القائمتين ثم بدّل الترتيب. المتوقع انتقال التحديد إلى BH-02 في قائمة الموقع وبقاؤه عند BH-01 في قائمة المعرّف.
4. بدّل مرة ثانية ثم اضغط ابدأ من جديد. سجّل الترتيب والمعرف المحدد فعليًا، ولا تَعُد القراءة تنفيذًا.
5. إذا لم تتوفر الاعتماديات أو JavaScript، اكتب «لم يُنفّذ». هذا ليس دليل حفظ أو صلاحيات أو سلوك مكونات مشروعك.

راجع الموضوع 31 وسجل المختبر. لا حاجة إلى API أو حساب أو نشر.
`;

const NEXT_PUBLIC_README = `# مصادر مختبر قيمة البناء العامة في Next.js

ملف app/page.jsx تدريبي واحد مطابق للشرح، وليس تطبيقًا مستقلًا. لا يحتوي Root Layout أو package.json أو ملف القفل أو node_modules. لا توجد أسرار أو قيم Vercel حقيقية.

1. فكّ الضغط في مجلد منفصل، وجهّز مشروع Next.js App Router تدريبيًا جديدًا باعتمادياته وRoot Layout وملف القفل وأوامر build/start. انقل page.jsx إلى app (أو src/app) في مشروع التدريب فقط.
2. الجولة الأولى من Terminal على Linux/macOS/WSL:

   NEXT_PUBLIC_LAB_TARGET=preview-v1 npm run build
   NEXT_PUBLIC_LAB_TARGET=preview-v2 npm run start -- --hostname 127.0.0.1 --port 3100

3. اختر منفذًا محليًا غير مستخدم، وافتحه في متصفح جديد. اضغط زر عرض القيمة. المتوقع preview-v1 رغم أن أمر التشغيل يحمل v2. أوقف خادم التدريب فقط بـ Ctrl+C قبل الجولة الثانية.
4. الجولة الثانية:

   NEXT_PUBLIC_LAB_TARGET=preview-v2 npm run build
   NEXT_PUBLIC_LAB_TARGET=preview-v2 npm run start -- --hostname 127.0.0.1 --port 3100

5. افتح صفحة جديدة واضغط الزر؛ المتوقع preview-v2. سجّل إصدار Next.js وقيمة البناء والتشغيل والقيمة المرصودة لكل جولة. إذا لم تنفّذ جولة فاكتب Not Run.

لا تستخدم next dev لهذا الاختبار أو ترفع شيئًا. لا يثبت المختبر نشر Vercel أو اتصال API أو كل متغيرات الخادم. راجع الموضوع 52.
`;

export type BuildLabSourcePack = {
  slug: string;
  anchor: string;
  filename: string;
  title: string;
  sources: { path: string; contents: string }[];
  readme: string;
};

function exactLabSection(anchor: string, html: string) {
  const id = `id="${anchor}"`;
  const slot = `<!-- reader-example-return:${anchor} -->`;
  if (html.split(id).length !== 2 || html.split(slot).length !== 2 || !new RegExp('<h4\\b[^>]*\\s' + id + '[^>]*>').test(html)) return null;
  const start = html.indexOf(id), end = html.indexOf(slot);
  return end > start ? html.slice(start, end) : null;
}

function exactBlocks(section: string) {
  return [...section.matchAll(/<pre\b[^>]*>\s*<code\b[^>]*>([\s\S]*?)<\/code>\s*<\/pre>/g)];
}

function pageSourcePack(entry: typeof REACT_ROW_SOURCE_PACK | typeof NEXT_PUBLIC_SOURCE_PACK, html: string, readme: string): BuildLabSourcePack | null {
  const section = exactLabSection(entry.anchor, html);
  if (!section) return null;
  const blocks = exactBlocks(section);
  if (blocks.length !== 2) return null;
  const marker = `<span class="code-lang">${entry.header}</span>`;
  if (section.split(marker).length !== 2) return null;
  const headerIndex = section.indexOf(marker);
  const block = blocks[entry.blockIndex];
  // The reviewed header must be between the previous code block and this one.
  if (headerIndex >= block.index! || (entry.blockIndex > 0 && headerIndex <= blocks[0].index! + blocks[0][0].length)) return null;
  const source = decodeAuthoredCode(block[1]);
  if (!source || !/^(?:'use client';|"use client";)/.test(source) || !source.includes('export default function Page()')) return null;
  return { slug: entry.slug, anchor: entry.anchor, filename: entry.filename, title: entry.title, sources: [{ path: 'app/page.jsx', contents: source }], readme };
}

export function buildLabSourcePack(slug: string | undefined, html: string): BuildLabSourcePack | null {
  if (slug === REACT_ROW_SOURCE_PACK.slug) return pageSourcePack(REACT_ROW_SOURCE_PACK, html, REACT_ROW_README);
  if (slug === NEXT_PUBLIC_SOURCE_PACK.slug) return pageSourcePack(NEXT_PUBLIC_SOURCE_PACK, html, NEXT_PUBLIC_README);
  const entry = NEXT_LAYOUT_SOURCE_PACK;
  if (slug !== entry.slug) return null;
  const section = exactLabSection(entry.anchor, html);
  if (!section || exactBlocks(section).length !== entry.files.length) return null;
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
    const code = exactBlocks(block);
    if (code.length !== 1) return null;
    const source = decodeAuthoredCode(code[0][1]);
    if (!source || !/^(?:'use client';|import )/.test(source)) return null;
    files.push({ path: file.path, contents: source });
  }
  return { slug: entry.slug, anchor: entry.anchor, filename: entry.filename, title: 'التنقل في Next.js', sources: files, readme: NEXT_LAYOUT_SOURCE_README };
}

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
