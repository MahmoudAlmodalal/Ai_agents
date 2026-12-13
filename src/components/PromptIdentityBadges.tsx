import type { PromptLibraryRecord } from '@/src/lib/promptLibrary';

type PromptIdentity = Pick<PromptLibraryRecord, 'buildOrder' | 'number' | 'sourceGroup' | 'optional'>;

export function PromptIdentityBadges({ prompt, totalSteps }: { prompt: PromptIdentity; totalSteps?: number }) {
  const numberedSource = /^\d+$/u.test(prompt.number);
  const sourceDiffers = !numberedSource || Number(prompt.number) !== prompt.buildOrder;
  const sourceClass = 'rounded-md border border-[var(--border-color)] px-2 py-0.5 text-xs text-[var(--text-muted)]';

  return (
    <span className="inline-flex min-w-0 flex-wrap items-center gap-2">
      {prompt.buildOrder !== null ? (
        <span className="rounded-lg bg-emerald-700 px-2.5 py-1 text-xs font-bold text-white">
          الخطوة <bdi dir="ltr">{prompt.buildOrder}</bdi>{totalSteps ? <> من <bdi dir="ltr">{totalSteps}</bdi></> : null}
        </span>
      ) : totalSteps ? (
        <span className="rounded-lg bg-emerald-700 px-2.5 py-1 text-xs font-bold text-white">برومبت مساند</span>
      ) : null}
      {sourceDiffers && (
        <span className={sourceClass}>
          {prompt.sourceGroup === 'cheatsheet-core' ? (
            <>القالب <bdi dir="ltr">{prompt.number}</bdi></>
          ) : numberedSource ? (
            <>رقم البرومبت في المصدر: <bdi dir="ltr">{prompt.number}</bdi></>
          ) : (
            <>مرجع المصدر: <bdi dir="auto">{prompt.number}</bdi></>
          )}
        </span>
      )}
      {prompt.optional && <span className={sourceClass}>خطوة اختيارية</span>}
    </span>
  );
}
