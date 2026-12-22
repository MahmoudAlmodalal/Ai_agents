'use client';

import { CandidateExternalVideo } from '@/src/types/learning.ts';
import { getExternalVideoDisplayState, getExternalSourceLabel } from '@/src/types/externalVideo.ts';
import React, { useId } from 'react';

interface ExternalVideoResourceProps {
  video?: CandidateExternalVideo;
  resource?: CandidateExternalVideo;
  topicTitle?: string;
  topicSlug?: string;
  contentVersion?: number;
}

const shellClass =
  'min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4 text-[var(--text-main)]';
const linkClass =
  'mt-3 inline-flex min-h-[44px] max-w-full items-center gap-2 rounded-lg border border-[var(--border-color)] px-4 py-2 font-semibold text-[var(--brand-primary)] underline underline-offset-4 transition-colors hover:bg-[var(--bg-card-subtle)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

/** Renders honest external video states without promising offline playback. */
export function ExternalVideoResource({
  video,
  resource,
  topicTitle = 'الموضوع',
  topicSlug,
  contentVersion,
}: ExternalVideoResourceProps) {
  const id = useId();
  const candidate = video ?? resource;
  const state = getExternalVideoDisplayState(candidate, topicSlug, contentVersion);

  if (!candidate || state === 'missing') {
    return (
      <section className={shellClass} dir="rtl" aria-label={`فيديو خارجي لموضوع ${topicTitle}`}>
        <h4 className="font-bold">فيديو خارجي</h4>
        <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
          لا يوجد مورد فيديو تمت مراجعته لهذا الموضوع حتى الآن.
        </p>
      </section>
    );
  }

  const approved = state === 'approved';
  const unavailable = state === 'unavailable';
  const sourceLabel = candidate.url ? getExternalSourceLabel(candidate.url) : '';

  return (
    <section
      className={shellClass}
      dir="rtl"
      aria-labelledby={`${id}-type ${id}-title`}
      data-video-state={state}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span id={`${id}-type`} className="text-sm font-semibold">مورد فيديو خارجي:</span>
        <span
          className="rounded-full border border-[var(--border-color)] px-2 py-1 text-xs font-semibold"
          role="status"
        >
          {approved ? 'مورد معتمد' : unavailable ? 'غير متاح' : 'مرشح — بانتظار المراجعة'}
        </span>
        {sourceLabel && (
          <span
            className="max-w-full break-all rounded-full border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-2.5 py-0.5 text-xs text-[var(--text-muted)] font-mono"
            dir="ltr"
            data-testid="external-video-source"
          >
            {sourceLabel}
          </span>
        )}
      </div>
      <h4 id={`${id}-title`} className="mt-2 break-words font-bold" dir="auto">
        {candidate.title}
      </h4>
      <p className="mt-2 break-words text-sm leading-6 text-[var(--text-muted)]" dir="auto">{candidate.purpose}</p>
      <p id={`${id}-availability`} className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
        {approved
          ? 'المصدر خارجي ويتطلب اتصالاً بالإنترنت. لا يعمل هذا الفيديو دون اتصال.'
          : unavailable
            ? 'تم تسجيل هذا المورد على أنه غير متاح. تحقق من مصادر أخرى أو تابع الدرس النصي.'
            : 'هذا رابط مرشح لم تتم الموافقة عليه كمورد تعليمي. يتطلب المصدر الخارجي اتصالاً بالإنترنت، ولا يتوفر دون اتصال.'}
      </p>
      {unavailable && (
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          الفيديو مش شرط لقراءة الشرح المكتوب أو تجربة التمارين المتاحة.
        </p>
      )}
      {state === 'approved' && (
        <a
          className={linkClass}
          href={candidate.url}
          target="_blank"
          rel="noreferrer noopener"
          aria-labelledby={`${id}-open ${id}-title`}
          aria-describedby={`${id}-availability`}
        >
          <span id={`${id}-open`}>فتح الفيديو في تبويب جديد</span>
          <span aria-hidden="true">↗</span>
        </a>
      )}
    </section>
  );
}

