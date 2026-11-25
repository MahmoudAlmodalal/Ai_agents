'use client';

import React from 'react';

/**
 * Thin scroll-progress bar pinned to the top of the viewport on topic pages.
 * Purely decorative (aria-hidden): it mirrors scroll position and carries no
 * information that is not already available from the scrollbar.
 * In RTL the fill grows from the right edge, matching reading direction.
 */
export function ReadingProgressBar() {
  const [progress, setProgress] = React.useState(0);

  React.useEffect(() => {
    let frame = 0;
    const update = () => {
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div
      data-testid="reading-progress"
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[calc(var(--z-header)+10)] h-1 bg-[var(--border-color)]/40"
    >
      <div
        data-testid="reading-progress-fill"
        className="h-full bg-[var(--brand-primary)] transition-[width] duration-150 ease-out"
        style={{ width: `${progress * 100}%` }}
      />
    </div>
  );
}
