'use client';

import type { JSX, PointerEvent, ReactNode } from 'react';
import { Children, useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { ChevronIcon } from './mandai-shared.util';

/*
 * Looping carousels that copy mandai.com's slick settings:
 * - LoopCarousel  ("What's New"): 2 cards (1 below 768px) in the middle, neighbours peeking
 *   in at 20% opacity, yellow chevrons outside the cards, 500ms ease, infinite.
 * - FocusCarousel ("Mandai-Exclusive Experiences"): one full-size current card, the following
 *   cards shrunk to 69% at 50% opacity, round buttons under the track on desktop, swipe only
 *   on mobile, infinite.
 * Both swipe on touch, respect prefers-reduced-motion, and in Page builder simply wrap so
 * every card stays editable.
 */

const useMedia = (query: string, initial: boolean): boolean => {
  const [match, setMatch] = useState(initial);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatch(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [query]);
  return match;
};

/**
 * Infinite index over three copies of the slides. `index` stays in the middle copy; after an
 * animated step into a neighbouring copy it jumps back without animation.
 */
const useLoop = (n: number, enabled: boolean) => {
  const [index, setIndex] = useState(enabled ? n : 0);
  const [animate, setAnimate] = useState(true);

  useEffect(() => {
    setAnimate(false);
    setIndex(enabled ? n : 0);
  }, [n, enabled]);

  useEffect(() => {
    if (animate) return;
    const id = window.requestAnimationFrame(() =>
      window.requestAnimationFrame(() => setAnimate(true))
    );
    return () => window.cancelAnimationFrame(id);
  }, [animate]);

  const go = useCallback((dir: 1 | -1) => {
    setAnimate(true);
    setIndex((i) => i + dir);
  }, []);

  const onSettled = useCallback(() => {
    if (!enabled) return;
    if (index >= 2 * n || index < n) {
      setAnimate(false);
      setIndex(index >= 2 * n ? index - n : index + n);
    }
  }, [enabled, index, n]);

  return { index, animate, go, onSettled };
};

const useSwipe = (onSwipe: (dir: 1 | -1) => void) => {
  const start = useRef<number | null>(null);
  return {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.pointerType !== 'mouse') start.current = e.clientX;
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => {
      if (start.current === null) return;
      const dx = e.clientX - start.current;
      start.current = null;
      if (Math.abs(dx) > 40) onSwipe(dx < 0 ? 1 : -1);
    },
  };
};

const EditingGrid = ({
  slides,
  className,
  slideClassName,
}: {
  slides: ReactNode[];
  className?: string;
  slideClassName?: string;
}): JSX.Element => (
  <ul className={cn('m-0 flex list-none flex-wrap justify-center gap-6 p-0', className)}>
    {slides.map((s, i) => (
      <li key={i} className={slideClassName}>
        {s}
      </li>
    ))}
  </ul>
);

/* ------------------------------------------------------------------------------------------
 * LoopCarousel
 * --------------------------------------------------------------------------------------- */

export const LoopCarousel = ({
  children,
  label,
  isEditing,
}: {
  children: ReactNode;
  label: string;
  isEditing: boolean;
}): JSX.Element => {
  const slides = Children.toArray(children);
  const n = slides.length;
  const isDesktop = useMedia('(min-width: 768px)', true);
  const reduced = useMedia('(prefers-reduced-motion: reduce)', false);
  const visible = isDesktop ? 2 : 1;
  const loop = n > visible;
  const { index, animate, go, onSettled } = useLoop(n, loop);
  const swipe = useSwipe((d) => loop && go(d));

  if (isEditing) {
    return <EditingGrid slides={slides} className="px-4" slideClassName="w-[min(85vw,460px)]" />;
  }

  const rendered = loop ? [...slides, ...slides, ...slides] : slides;
  const step = 100 / visible;
  const arrow =
    'absolute top-1/2 z-[2] flex h-8 w-[18px] -translate-y-1/2 items-center justify-center text-[#fc0] md:h-10 md:w-[23px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fc0]';

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className="relative mx-auto w-[calc(100%-90px)] max-w-[1180px] md:w-[calc(100%-220px)]"
    >
      <ul
        aria-live="polite"
        onTransitionEnd={(e) => e.target === e.currentTarget && onSettled()}
        {...swipe}
        className={cn(
          'm-0 flex list-none touch-pan-y p-0',
          animate && !reduced && 'transition-transform duration-500 ease-[ease]'
        )}
        style={{ transform: `translateX(-${index * step}%)` }}
      >
        {rendered.map((s, i) => {
          const active = i >= index && i < index + visible;
          const isClone = loop && (i < n || i >= 2 * n);
          return (
            <li
              key={i}
              aria-hidden={!active || undefined}
              inert={!active}
              aria-roledescription={isClone ? undefined : 'slide'}
              className="shrink-0 px-[5px] md:px-[18px]"
              style={{ width: `${step}%` }}
            >
              <div
                className={cn(
                  'transition-opacity duration-500',
                  active ? 'opacity-100' : 'opacity-[0.2]'
                )}
              >
                {s}
              </div>
            </li>
          );
        })}
      </ul>
      {loop && (
        <>
          <button
            type="button"
            aria-label="Previous"
            onClick={() => go(-1)}
            className={cn(arrow, 'left-[-32px] md:left-[-58px]')}
          >
            <ChevronIcon direction="left" className="h-full w-full" strokeWidth={2.5} />
          </button>
          <button
            type="button"
            aria-label="Next"
            onClick={() => go(1)}
            className={cn(arrow, 'right-[-32px] md:right-[-58px]')}
          >
            <ChevronIcon className="h-full w-full" strokeWidth={2.5} />
          </button>
        </>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------------------------------
 * FocusCarousel
 * --------------------------------------------------------------------------------------- */

export const FocusCarousel = ({
  children,
  label,
  isEditing,
}: {
  children: ReactNode;
  label: string;
  isEditing: boolean;
}): JSX.Element => {
  const slides = Children.toArray(children);
  const n = slides.length;
  const isDesktop = useMedia('(min-width: 1024px)', true);
  const reduced = useMedia('(prefers-reduced-motion: reduce)', false);
  const loop = n > 1;
  const { index, animate, go, onSettled } = useLoop(n, loop);
  const swipe = useSwipe((d) => loop && go(d));

  if (isEditing) {
    return <EditingGrid slides={slides} slideClassName="w-[min(80vw,420px)]" />;
  }

  const rendered = loop ? [...slides, ...slides, ...slides] : slides;
  const width = isDesktop ? 60 : 85;
  const roundBtn =
    'flex h-10 w-10 items-center justify-center rounded-full border border-[#003400] text-[#003400] transition-colors hover:bg-[#003400] hover:text-[#fbebce] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003400]';

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label} className="relative">
      {/* Hide earlier slides on the left; let the next ones run off to the right. */}
      <div className="[clip-path:inset(-10px_-100vw_-10px_0)]">
        <ul
          aria-live="polite"
          onTransitionEnd={(e) => e.target === e.currentTarget && onSettled()}
          {...swipe}
          className={cn(
            'm-0 flex list-none items-start touch-pan-y p-0',
            animate && !reduced && 'transition-transform duration-500 ease-[ease]'
          )}
          style={{ transform: `translateX(-${index * width}%)` }}
        >
          {rendered.map((s, i) => {
            const active = i === index;
            const isClone = loop && (i < n || i >= 2 * n);
            return (
              <li
                key={i}
                aria-hidden={!active || undefined}
                inert={!active}
                aria-roledescription={isClone ? undefined : 'slide'}
                className="shrink-0"
                style={{ width: `${width}%` }}
              >
                <div
                  className={cn(
                    'origin-top-left',
                    !reduced && 'transition-[transform,opacity] duration-200 ease-in-out',
                    active ? 'scale-100 opacity-100' : 'scale-[0.69] opacity-50'
                  )}
                >
                  {s}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      {loop && (
        <div className="mt-5 hidden justify-end gap-6 lg:flex">
          <button type="button" aria-label="Previous" onClick={() => go(-1)} className={roundBtn}>
            <ChevronIcon direction="left" className="h-5 w-5" strokeWidth={1.5} />
          </button>
          <button type="button" aria-label="Next" onClick={() => go(1)} className={roundBtn}>
            <ChevronIcon className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>
      )}
    </div>
  );
};
