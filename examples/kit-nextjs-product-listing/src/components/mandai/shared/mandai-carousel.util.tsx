'use client';

import type { JSX, ReactNode } from 'react';
import { Children, useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { ChevronIcon } from './mandai-shared.util';

/**
 * Horizontal, scroll-snapping card track with previous/next buttons.
 * Native scrolling keeps swipe, trackpad and keyboard scrolling working; the buttons scroll
 * by one card. In editing mode the track simply wraps so every card stays editable.
 */
export const MandaiCarousel = ({
  children,
  label,
  isEditing,
  arrows = 'sides',
  className,
  trackClassName,
  slideClassName,
}: {
  children: ReactNode;
  label: string;
  isEditing: boolean;
  /** 'sides' = yellow chevrons over the track edges; 'below' = outlined circle buttons under it. */
  arrows?: 'sides' | 'below';
  className?: string;
  trackClassName?: string;
  slideClassName?: string;
}): JSX.Element => {
  const track = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const slides = Children.toArray(children);

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const el = track.current;
    if (!el) return;
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [update, slides.length]);

  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const first = el.querySelector<HTMLElement>('li');
    const gap = parseFloat(getComputedStyle(el).columnGap || '0') || 0;
    const by = first ? first.offsetWidth + gap : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * by, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  if (isEditing) {
    return (
      <ul className={cn('m-0 flex list-none flex-wrap justify-center gap-6 p-0', className)}>
        {slides.map((s, i) => (
          <li key={i} className={slideClassName}>
            {s}
          </li>
        ))}
      </ul>
    );
  }

  const sideBtn =
    'absolute top-1/2 z-[2] hidden h-14 w-10 -translate-y-1/2 items-center justify-center text-[#fc0] transition-opacity disabled:pointer-events-none disabled:opacity-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#fc0] md:flex';
  const roundBtn =
    'flex h-10 w-10 items-center justify-center rounded-full border border-[#003400] text-[#003400] transition-colors hover:bg-[#003400] hover:text-[#fbebce] disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#003400] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003400]';

  return (
    <div
      className={cn('relative', className)}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
    >
      <ul
        ref={track}
        tabIndex={0}
        className={cn(
          'm-0 flex list-none snap-x snap-mandatory gap-6 overflow-x-auto overscroll-x-contain p-0 [scrollbar-width:none] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#fc0] [&::-webkit-scrollbar]:hidden',
          trackClassName
        )}
      >
        {slides.map((s, i) => (
          <li
            key={i}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${slides.length}`}
            className={cn('shrink-0 snap-start', slideClassName)}
          >
            {s}
          </li>
        ))}
      </ul>

      {arrows === 'sides' ? (
        <>
          <button
            type="button"
            aria-label="Previous"
            disabled={!canPrev}
            onClick={() => step(-1)}
            className={cn(sideBtn, 'left-2')}
          >
            <ChevronIcon direction="left" className="h-10 w-10" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            aria-label="Next"
            disabled={!canNext}
            onClick={() => step(1)}
            className={cn(sideBtn, 'right-2')}
          >
            <ChevronIcon className="h-10 w-10" strokeWidth={1.75} />
          </button>
        </>
      ) : (
        <div className="mt-5 flex justify-end gap-4">
          <button
            type="button"
            aria-label="Previous"
            disabled={!canPrev}
            onClick={() => step(-1)}
            className={roundBtn}
          >
            <ChevronIcon direction="left" className="h-5 w-5" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            aria-label="Next"
            disabled={!canNext}
            onClick={() => step(1)}
            className={roundBtn}
          >
            <ChevronIcon className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>
      )}
    </div>
  );
};
