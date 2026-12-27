const statuses = [
  ['مسودة لم تُرسل', 'Draft', '', ''],
  ['أُرسل الطلب وينتظر المراجعة', 'Submitted', 'PENDING_REVIEW', 'pending'],
  ['وافق المسؤول ولم يتم التسليم', 'Approved', 'APPROVED', 'approved'],
  ['تسلّم الطالب المعدّة', 'Active', 'ISSUED', 'active'],
  ['رفض المسؤول الطلب', 'Rejected', '', 'rejected'],
  ['أُلغي الطلب', 'Cancelled', '', ''],
  ['تجاوزت الإعارة موعد الإرجاع', 'Overdue', '', ''],
  ['استُلمت المعدّة عند الإرجاع', 'Returned', '', 'returned'],
];

export function BorrowHubStatuses() {
  return (
    <details className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-4">
      <summary className="min-h-11 cursor-pointer py-2 font-bold text-[var(--primary)]">قاموس حالات طلب الاستعارة في BorrowHub</summary>
      <p>نقرأ الصف حسب معنى الحدث. تقارن الأعمدة بين مخطط الحالات ومثال حدّ الطلبين في المواصفات ومثال الشارة في الواجهة. تعني الشرطة أن المثال المختصر لم يعرض هذه القيمة.</p>
      <div role="region" tabIndex={0} aria-label="مقارنة حالات الطلب" className="my-3 overflow-auto">
        <table className="w-full text-start text-sm">
          <thead><tr>{['المعنى', 'المخطط', 'المواصفات', 'الواجهة'].map(title => <th scope="col" key={title} className="p-2 text-start">{title}</th>)}</tr></thead>
          <tbody>{statuses.map(([label, ...codes]) => (
            <tr key={label} className="border-t border-[var(--border-color)]">
              <th scope="row" className="min-w-36 p-2 text-start">{label}</th>
              {codes.map((code, index) => <td key={index} className="p-2"><bdi dir="ltr" className="whitespace-nowrap font-mono">{code || '—'}</bdi></td>)}
            </tr>
          ))}</tbody>
        </table>
      </div>
      <p className="pb-4">اتفق على قيم عقد البيانات قبل الربط. إذا ظهرت حالة خارج مجموعة الشارات، أضف ترجمة صريحة واختبارًا لها. لا تعرضها كطلب معلّق تلقائيًا.</p>
    </details>
  );
}
