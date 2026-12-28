import React from 'react';
import { STUDENT_BACKEND_PROMPTS } from '@/src/lib/promptCustomizer';

// Raw authored templates, never a learner's rendered variable values.
export function BackendOriginalPrint() {
  return <section aria-label="قوالب الباك إند الأصلية للطباعة" className="hidden print:block">
    <h2 className="font-black">قوالب الباك إند الأصلية للطباعة</h2>
    <p>التسعة بالنص الأصلي، بدون قيم مشروعك أو حالة التخصيص. عبّئ الحقول في نسختك عند التطبيق.</p>
    {STUDENT_BACKEND_PROMPTS.map(item=><article key={item.id} data-backend-print-prompt={item.number} className="my-4 min-w-0">
      <h3 className="font-bold">{item.number}. {item.titleAr}</h3>
      <p>المرحلة: {item.stageAr}</p>
      <pre dir="auto" className="max-w-full whitespace-pre-wrap [overflow-wrap:anywhere]">{item.rawTemplate}</pre>
    </article>)}
  </section>;
}
