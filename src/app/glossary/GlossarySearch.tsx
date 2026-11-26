'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { normalizeArabic } from '@/src/utils/searchUtils';

interface GlossaryTerm {
  term: string;
  meaning: string;
  slug: string;
  group: 'foundation' | 'backend';
}

// Source: Weapon_of_the_Era_Website_Content_AR.md, section 14 (group: foundation).
const terms: GlossaryTerm[] = [
  {
    term: "PRD",
    meaning: "لماذا وما المنتج الذي نبنيه ولمن.",
    slug: "prd-specification",
    group: "foundation"
  },
  {
    term: "SRS",
    meaning: "مواصفات سلوك النظام وكيف نختبرها.",
    slug: "srs",
    group: "foundation"
  },
  {
    term: "MVP",
    meaning: "أصغر نطاق عملي لتحقيق هدف أساسي.",
    slug: "project-idea-mvp",
    group: "foundation"
  },
  {
    term: "Business Rule",
    meaning: "قيد أو سياسة تحدد السلوك المقبول.",
    slug: "conceptual-domain-model",
    group: "foundation"
  },
  {
    term: "User Story",
    meaning: "حاجة مستخدم بلغة بسيطة.",
    slug: "prd-specification",
    group: "foundation"
  },
  {
    term: "Acceptance Criteria",
    meaning: "شروط قابلة للاختبار لإكمال ميزة.",
    slug: "srs",
    group: "foundation"
  },
  {
    term: "Git",
    meaning: "تتبع نسخ الملفات والتغييرات.",
    slug: "git-project-docs",
    group: "foundation"
  },
  {
    term: "GitHub",
    meaning: "استضافة المستودع والتعاون.",
    slug: "github-docs-collaboration",
    group: "foundation"
  },
  {
    term: "Commit",
    meaning: "تسجيل تغيير ضمن تاريخ المشروع.",
    slug: "git-project-docs",
    group: "foundation"
  },
  {
    term: "Branch",
    meaning: "خط تطوير منفصل.",
    slug: "git-project-docs",
    group: "foundation"
  },
  {
    term: "Pull Request",
    meaning: "طلب دمج تغييرات مع مراجعة.",
    slug: "github-docs-collaboration",
    group: "foundation"
  },
  {
    term: "User Flow",
    meaning: "رحلة المستخدم خطوة بخطوة.",
    slug: "user-flow-modeling",
    group: "foundation"
  },
  {
    term: "Domain Model",
    meaning: "مفاهيم العمل والعلاقات بينها.",
    slug: "conceptual-domain-model",
    group: "foundation"
  },
  {
    term: "Use Case",
    meaning: "الوظائف التي يقدمها النظام لأدواره.",
    slug: "use-case-diagram",
    group: "foundation"
  },
  {
    term: "Activity Diagram",
    meaning: "تسلسل أنشطة عملية تجارية وقراراتها.",
    slug: "activity-diagram",
    group: "foundation"
  },
  {
    term: "Sequence Diagram",
    meaning: "ترتيب الرسائل بين المشاركين.",
    slug: "sequence-diagram-modeling",
    group: "foundation"
  },
  {
    term: "State Diagram",
    meaning: "حالات الكائن وكيف ينتقل بينها.",
    slug: "state-diagram",
    group: "foundation"
  },
  {
    term: "Class Diagram",
    meaning: "بنية التصميم الكائني والعلاقات.",
    slug: "class-diagram-design",
    group: "foundation"
  },
  {
    term: "ERD",
    meaning: "الجداول والعلاقات في قاعدة البيانات.",
    slug: "relational-erd-design",
    group: "foundation"
  },
  {
    term: "DBML",
    meaning: "لغة نصية لوصف قاعدة البيانات.",
    slug: "dbml-dbdiagram-io",
    group: "foundation"
  },
  {
    term: "PK / FK",
    meaning: "مفاتيح أساسية وأجنبية.",
    slug: "relational-erd-design",
    group: "foundation"
  },
  {
    term: "Cardinality",
    meaning: "نوع العلاقة 1:1 / 1:N / N:M.",
    slug: "relational-erd-design",
    group: "foundation"
  },
  {
    term: "UI",
    meaning: "المظهر والمكونات البصرية.",
    slug: "ui-ux-roles-navigation",
    group: "foundation"
  },
  {
    term: "UX",
    meaning: "سهولة إنجاز المستخدم أهدافه.",
    slug: "ux-blueprint",
    group: "foundation"
  },
  {
    term: "Screen Inventory",
    meaning: "قائمة منظمة بالشاشات المطلوبة.",
    slug: "screen-inventory",
    group: "foundation"
  },
  {
    term: "Wireframe",
    meaning: "تخطيط مبدئي للعناصر.",
    slug: "screen-inventory",
    group: "foundation"
  },
  {
    term: "Prototype",
    meaning: "نموذج تفاعلي قبل البرمجة.",
    slug: "interactive-prototype",
    group: "foundation"
  },
  {
    term: "Design System",
    meaning: "قواعد وأصول التصميم المتكررة.",
    slug: "design-system-rules",
    group: "foundation"
  },
  {
    term: "DESIGN.md",
    meaning: "مرجع قابل للقراءة آليًا وبشريًا للتصميم.",
    slug: "design-md-spec",
    group: "foundation"
  },
  {
    term: "AI Agent",
    meaning: "مساعد يمكنه تنفيذ مهام باستخدام سياق وأدوات.",
    slug: "ai-coding-agent",
    group: "foundation"
  },
  {
    term: "Skill",
    meaning: "تعليمات تخصصية مضافة للـAgent.",
    slug: "agent-skills",
    group: "foundation"
  },
  {
    term: "MCP",
    meaning: "آلية وصل الـAgent بخدمة أو بيانات خارجية.",
    slug: "mcp-protocol",
    group: "foundation"
  },
  {
    term: "Spec Kit",
    meaning: "تنظيم التطوير بالاعتماد على المواصفات.",
    slug: "spec-kit-workflow",
    group: "foundation"
  },
  {
    term: "Mock Data",
    meaning: "بيانات تمثيلية للاختبار قبل الـBackend.",
    slug: "frontend-incremental-implementation",
    group: "foundation"
  },
  {
    term: "QA",
    meaning: "تحقق من جودة التنفيذ وصحته.",
    slug: "integrated-project-qa",
    group: "foundation"
  },
  {
    term: "API",
    meaning: "واجهة يتبادل عبرها البرنامج البيانات بعقد موثق.",
    slug: "backend-architecture-api-contracts",
    group: "backend"
  },
  {
    term: "Endpoint",
    meaning: "مسار محدد يستقبل طلبًا ويعيد استجابة.",
    slug: "backend-architecture-api-contracts",
    group: "backend"
  },
  {
    term: "HTTP Status Code",
    meaning: "رقم يصف نتيجة الطلب: نجاح أو خطأ عميل أو خادم.",
    slug: "backend-architecture-api-contracts",
    group: "backend"
  },
  {
    term: "Migration",
    meaning: "تغيير مخطط قاعدة البيانات بخطوات موثقة قابلة للتتبع.",
    slug: "postgresql-database-setup",
    group: "backend"
  },
  {
    term: "ORM",
    meaning: "ربط كيانات الكود بجداول قاعدة البيانات.",
    slug: "django-backend",
    group: "backend"
  },
  {
    term: "Index",
    meaning: "بنية تسريع البحث في جدول قاعدة البيانات بثمن مساحة وكتابة.",
    slug: "database-performance-engineering",
    group: "backend"
  },
  {
    term: "Authentication",
    meaning: "التحقق من هوية المستخدم.",
    slug: "auth-permissions",
    group: "backend"
  },
  {
    term: "Authorization",
    meaning: "التحقق مما يحق للمستخدم فعله بعد معرفة هويته.",
    slug: "auth-permissions",
    group: "backend"
  },
  {
    term: "RBAC",
    meaning: "صلاحيات مبنية على أدوار المستخدمين.",
    slug: "auth-permissions",
    group: "backend"
  },
  {
    term: "CORS",
    meaning: "قواعد المتصفح لقبول طلبات الواجهة من نطاق مختلف.",
    slug: "frontend-backend-integration",
    group: "backend"
  },
  {
    term: "Environment Variable",
    meaning: "قيمة إعداد تُقرأ عند التشغيل ولا تُكتب في الكود.",
    slug: "backend-database-deployment",
    group: "backend"
  },
  {
    term: "Docker",
    meaning: "تشغيل التطبيق واعتمادياته في حاوية معزولة قابلة للتكرار.",
    slug: "docker-container-workflow",
    group: "backend"
  },
  {
    term: "Container",
    meaning: "بيئة تشغيل معزولة تحمل التطبيق واعتمادياته.",
    slug: "docker-container-workflow",
    group: "backend"
  },
  {
    term: "Cache",
    meaning: "تخزين نتائج مؤقت لتسريع الطلبات المتكررة.",
    slug: "redis-optional-infrastructure",
    group: "backend"
  },
  {
    term: "Redis",
    meaning: "مخزن مفاتيح في الذاكرة يستخدم للتخزين المؤقت والطوابير.",
    slug: "redis-optional-infrastructure",
    group: "backend"
  },
  {
    term: "SSH",
    meaning: "اتصال آمن بصدفة الخادم لإدارته عن بعد.",
    slug: "linux-server-operations",
    group: "backend"
  },
  {
    term: "Nginx",
    meaning: "خادم وكيل أمامي يوزع الطلبات ويقدم الملفات الثابتة.",
    slug: "linux-server-operations",
    group: "backend"
  },
  {
    term: "Deployment",
    meaning: "نشر نسخة تعمل من التطبيق على بيئة عامة.",
    slug: "backend-database-deployment",
    group: "backend"
  },
  {
    term: "Rollback",
    meaning: "العودة إلى نسخة سابقة معروفة السلامة بعد نشر معيب.",
    slug: "project-operations-runbook",
    group: "backend"
  },
  {
    term: "Backup",
    meaning: "نسخة احتياطية قابلة للاستعادة من البيانات.",
    slug: "project-operations-runbook",
    group: "backend"
  },
  {
    term: "Runbook",
    meaning: "دليل تشغيل مكتوب لما يُفعل عند الأعطال المتوقعة.",
    slug: "project-operations-runbook",
    group: "backend"
  },
  {
    term: "Health Check",
    meaning: "فحص دوري يؤكد أن الخدمة تستجيب كما ينبغي.",
    slug: "project-operations-runbook",
    group: "backend"
  },
  {
    term: "Log",
    meaning: "سجل أحداث التطبيق المستخدم في التشخيص والتدقيق.",
    slug: "linux-server-operations",
    group: "backend"
  }
];
export function glossaryTermAnchorId(term: string) {
  return `term-${term.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}`;
}

function normalize(value: string) {
  return normalizeArabic(value.normalize('NFKD').replace(/\u0640/g, ''));
}

const groups: Array<{ id: GlossaryTerm['group']; title: string; note: string }> = [
  { id: 'foundation', title: 'مصطلحات التأسيس والتصميم', note: 'المصطلحات الـ35 من المصدر الأصلي.' },
  { id: 'backend', title: 'مصطلحات الخادم والنشر', note: 'إضافات بنفس الأسلوب تغطي المواضيع 38–58.' },
];

export default function GlossarySearch() {
  const [query, setQuery] = useState('');

  // Adopt a shared search from the URL once after mount (keeps the terms server-rendered).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('q');
    if (q) setQuery(q);
  }, []);

  // Keep the search in the address bar so a filtered glossary is shareable.
  useEffect(() => {
    const current = new URLSearchParams(window.location.search);
    if ((current.get('q') ?? '') === query) return;
    if (query) current.set('q', query);
    else current.delete('q');
    const next = current.toString();
    window.history.replaceState(null, '', next ? `${window.location.pathname}?${next}` : window.location.pathname);
  }, [query]);
  const visible = terms.filter(item => normalize(`${item.term} ${item.meaning}`).includes(normalize(query)));
  return <section className="mt-6" aria-label="مصطلحات المسار">
    <div className="no-print">
      <label htmlFor="glossary-search" className="block font-bold">ابحث في المصطلحات</label>
      <input id="glossary-search" type="search" value={query} onChange={event => setQuery(event.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]" placeholder="مثال: مفاتيح أو ERD أو Docker" />
      <p role="status" className="my-4 text-sm text-[var(--text-muted)]">{visible.length ? `${visible.length} من ${terms.length} مصطلحًا` : 'لا توجد نتائج؛ جرّب كلمة أخرى.'}</p>
    </div>
    {groups.map((group) => {
      const groupTerms = visible.filter((item) => item.group === group.id);
      if (groupTerms.length === 0) return null;
      return (
        <div key={group.id} className="mb-8">
          <h2 className="text-xl font-black text-[var(--text-main)]">{group.title}</h2>
          <p className="mt-1 mb-4 text-xs text-[var(--text-faint)]">{group.note}</p>
          <div className="grid gap-3 md:grid-cols-2">
            {groupTerms.map((item) => (
              <article key={item.term} id={glossaryTermAnchorId(item.term)} className="flex scroll-mt-36 flex-col justify-between rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
                <div>
                  <h3 className="font-mono font-bold text-[var(--primary)]" dir="ltr">{item.term}</h3>
                  <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">{item.meaning}</p>
                </div>
                <div className="no-print mt-4 pt-3 border-t border-[var(--border-color)]">
                  <Link
                    href={`/learn/${item.slug}`}
                    className="inline-block font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
                  >
                    اقرأ الموضوع
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      );
    })}
  </section>;
}
