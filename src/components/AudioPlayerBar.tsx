import React from 'react';
import Link from 'next/link';
import styles from './AudioPlayerBar.module.css';
import { SkipBack, SkipForward, Play, Pause, Square, X } from 'lucide-react';
import { READER_ANCHORS } from '@/src/lib/readerAnchors';
import { TopicItem } from '@/src/types/topic.ts';

interface AudioPlayerBarProps {
  currentTopic: Pick<TopicItem, 'slug' | 'number' | 'title'> | null;
  status: 'idle' | 'pending' | 'playing' | 'paused' | 'failed' | 'start-timeout' | 'ended' | 'stopped';
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onNext?: () => void;
  onPrev?: () => void;
  onClose: () => void;
  rate: number;
  onRateChange: (rate: number) => void;
}

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const iconControl = `size-[44px] shrink-0 rounded-full border border-[var(--border-color)] bg-[var(--bg-card-subtle)] hover:bg-[var(--border-color)] text-[var(--text-main)] flex items-center justify-center transition-colors cursor-pointer ${focusRing}`;

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({
  currentTopic,
  status,
  onPlay,
  onPause,
  onStop,
  onNext,
  onPrev,
  onClose,
  rate,
  onRateChange,
}) => {
  const speedHelpId = React.useId();
  const textHelpId = React.useId();
  const sequenceHelpId = React.useId();
  const playing = status === 'playing';
  const pending = status === 'pending';
  const failed = status === 'failed';
  const startTimedOut = status === 'start-timeout';
  const ended = status === 'ended';
  const stopped = status === 'stopped';
  if (!currentTopic && !playing) return null;
  const playbackLabel = playing ? 'إيقاف مؤقت' : status === 'paused' ? 'استئناف القراءة' :
    pending ? 'بانتظار بدء القراءة' : failed || startTimedOut ? 'جرّب تشغيل القراءة مرة ثانية' : ended ? 'أعد تشغيل المقطع' : 'تشغيل القراءة';
  const sequenceHelp = !onPrev && !onNext ? 'ما في موضوع قبل أو بعد هذا الموضوع.' :
    !onPrev ? 'هذا أول موضوع بترتيب الدورة.' : !onNext ? 'هذا آخر موضوع بترتيب الدورة.' : 'السابق والتالي بيمشوا حسب ترتيب الدورة، مش نتائج البحث.';

  return (
    <aside
      className={`${styles.player} fixed inset-x-0 bottom-2.5 mx-auto z-[var(--z-audio)] w-[95%] sm:w-[92%] max-w-2xl bg-[var(--bg-surface)]/95 border border-[var(--border-color)] rounded-2xl shadow-2xl p-2 sm:px-4 sm:py-3 backdrop-blur-md flex flex-wrap items-center justify-between gap-1 sm:gap-2 motion-safe:transition-[bottom] no-print audio-player-bar`}
      aria-label="مشغل القراءة الصوتية الذكية"
      onKeyDownCapture={(event) => {
        // Holding Enter after a label/state change is not another activation.
        if (event.key === 'Enter' && event.repeat && !event.nativeEvent.isComposing &&
            event.target instanceof Element && event.target.closest('button')) event.preventDefault();
      }}
      onKeyDown={(event) => {
        // Leave the speed selector's native keyboard behaviour intact, and
        // require a fresh, unmodified Escape to close the whole player.
        if (event.key !== 'Escape' || event.defaultPrevented || event.repeat ||
            event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 ||
            event.ctrlKey || event.altKey || event.shiftKey || event.metaKey ||
            event.target instanceof HTMLSelectElement) return;
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }}
    >
      {/* Left: Indicator & Title */}
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 basis-full sm:basis-0 sm:flex-1">
        {/* Animated Sound Wave */}
        <div className="flex items-end gap-0.5 h-4 sm:h-5 w-5 shrink-0" aria-hidden="true">
          <span
            className={`w-0.5 sm:w-1 rounded-full bg-[var(--brand-primary)] ${
              playing ? 'equalizer-bar-1 h-4 sm:h-5' : 'h-1.5'
            }`}
          />
          <span
            className={`w-0.5 sm:w-1 rounded-full bg-emerald-500 ${
              playing ? 'equalizer-bar-2 h-3 sm:h-4' : 'h-1'
            }`}
          />
          <span
            className={`w-0.5 sm:w-1 rounded-full bg-[var(--brand-primary)] ${
              playing ? 'equalizer-bar-3 h-4 sm:h-5' : 'h-2'
            }`}
          />
        </div>

        {currentTopic ? <Link
          href={`/learn/${encodeURIComponent(currentTopic.slug)}#${READER_ANCHORS.explanation}`}
          prefetch={false}
          aria-describedby={textHelpId}
          className={`flex min-h-[44px] min-w-0 flex-col justify-center rounded-md px-1 py-0.5 ${focusRing}`}
        >
          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">موضوع <bdi dir="ltr">{currentTopic.number}</bdi></span>
          <span className="truncate text-xs font-bold text-[var(--text-main)] sm:max-w-xs" dir="auto">{currentTopic.title}</span>
          <span className="text-[11px] font-bold text-[var(--primary)] underline underline-offset-4">اقرأ نص هذا الدرس</span>
        </Link> : <p className="min-w-0 truncate text-xs font-bold text-[var(--text-main)]">جاهز للقراءة</p>}
      </div>

      {/* Center: Playback Controls */}
      <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
        <button
          onClick={onPrev}
          type="button"
          aria-disabled={!onPrev}
          aria-describedby={sequenceHelpId}
          className={`${iconControl} aria-disabled:cursor-default aria-disabled:opacity-50`}
          title="الموضوع السابق"
        >
          <SkipBack aria-hidden="true" className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={playing ? onPause : pending ? undefined : onPlay}
          title={playbackLabel}
          aria-label={playbackLabel}
          aria-disabled={pending}
          className={`size-[44px] shrink-0 rounded-full bg-[#1e3a5f] dark:bg-[#162c46] hover:bg-blue-700 text-white flex items-center justify-center font-bold shadow-md cursor-pointer aria-disabled:cursor-default aria-disabled:opacity-70 ${focusRing}`}
        >
          {playing ? <Pause aria-hidden="true" className="size-4 fill-current" /> : <Play aria-hidden="true" className="size-4 fill-current" />}
        </button>

        <button
          onClick={stopped ? undefined : onStop}
          type="button"
          aria-disabled={stopped}
          className={`${iconControl} aria-disabled:cursor-default aria-disabled:opacity-50`}
          title="إيقاف كامل"
        >
          <Square aria-hidden="true" className="w-3 h-3 fill-current" />
        </button>

        <button
          onClick={onNext}
          type="button"
          aria-disabled={!onNext}
          aria-describedby={sequenceHelpId}
          className={`${iconControl} aria-disabled:cursor-default aria-disabled:opacity-50`}
          title="الموضوع التالي"
        >
          <SkipForward aria-hidden="true" className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Right: Speed & Close */}
      <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
        <select
          value={rate}
          onChange={(e) => onRateChange(parseFloat(e.target.value))}
          aria-label="سرعة القراءة"
          aria-describedby={speedHelpId}
          title="تغيير السرعة يعيد قراءة الموضوع من بدايته"
          dir="ltr"
          className={`min-h-[44px] min-w-[44px] text-[11px] sm:text-xs bg-[var(--bg-card-subtle)] border border-[var(--border-color)] rounded-lg px-1 text-[var(--text-main)] font-mono cursor-pointer ${focusRing}`}
        >
          <option value="0.8">0.8x</option>
          <option value="1">1.0x</option>
          <option value="1.2">1.2x</option>
          <option value="1.5">1.5x</option>
        </select>

        <button
          onClick={onClose}
          type="button"
          className={`size-[44px] shrink-0 rounded-lg text-[var(--text-muted)] hover:text-red-600 flex items-center justify-center transition-colors cursor-pointer ${focusRing}`}
          title="إغلاق المشغل"
          aria-keyshortcuts="Escape"
        >
          <X aria-hidden="true" className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className={pending || failed || startTimedOut || ended || stopped ? 'flex basis-full flex-wrap items-center gap-x-3 px-1 text-xs leading-6' : 'sr-only'}>
        <p role="status">{pending ? 'بانتظار بدء القراءة الصوتية.' : failed ? 'تعذّرت القراءة الصوتية لهذا الدرس.'
          : startTimedOut ? 'المتصفح ما أكّد بدء الصوت خلال المهلة. جرّب مرة ثانية أو افتح الشرح المكتوب.'
          : ended ? 'انتهى المقطع الصوتي، مش الدرس كامل. افتح النص لتكمّل الشرح.'
          : stopped ? 'توقّفت القراءة. لما تشغّلها مرة ثانية، بتبدأ من أول المقطع.' : ''}</p>
      </div>
      <p id={sequenceHelpId} className={onPrev && onNext ? 'sr-only' : 'basis-full px-1 text-[11px] leading-5 text-[var(--text-muted)]'}>{sequenceHelp}</p>
      <p id={textHelpId} className="sr-only">فتح الشرح في نفس التبويب يوقف القراءة الصوتية.</p>
      <p id={speedHelpId} className="sr-only">تغيير السرعة يعيد القراءة من البداية. إذا القراءة موقوفة مؤقتًا، السرعة الجديدة بتتطبّق لما تستأنف. زر إغلاق المشغل مستقل عن قائمة السرعة.</p>
    </aside>
  );
};
