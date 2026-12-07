'use client';

import type { JSX, PointerEvent, ReactNode } from 'react';
import { Children, useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { ChevronIcon } from './mandai-shared.util';

/*
 * Looping carousels that copy mandai.com's slick settings:
 * - LoopCarousel  ("What's New", "A Wilder Way to Eat and Shop", animals): 2 cards (1 below
 *   768px) in the middle 76% (1180px wide from 1440px), neighbours peeking in at 20% opacity,
 *   the track sits a little left of centre as on mandai.com (Bootstrap row offsets),
 *   chevrons at the edges (outside the cards from 1440px), 500ms ease, infinite.
 * - FocusCarousel ("Mandai-Exclusive Experiences"): one full-size current card and the next
 *   card shrunk to 69% at 50% opacity, clipped so nothing else shows; 20px after each card;
 *   round buttons bottom right on desktop, swipe only on mobile, infinite.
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
  arrowClassName = 'text-[#fc0] focus-visible:outline-[#fc0]',
}: {
  children: ReactNode;
  label: string;
  isEditing: boolean;
  /** Arrow colour: yellow on dark green ("What's New"), green on cream (default: yellow). */
  arrowClassName?: string;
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
  const arrow = cn(
    'absolute top-1/2 z-[2] flex h-8 w-[18px] -translate-y-1/2 items-center justify-center min-[992px]:h-10 min-[992px]:w-[23px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
    arrowClassName
  );

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className="relative ml-[3px] w-[calc(100%-26px)] min-[992px]:ml-[10px] min-[992px]:w-[calc(100%-40px)] min-[992px]:max-w-[1356px] min-[1200px]:ml-0 min-[1200px]:w-[calc(100%-20px)] min-[1440px]:ml-[calc((100%-1200px)/2)] min-[1440px]:w-[1180px] min-[1440px]:max-w-[1180px]"
    >
      {/* Below 1440px the cards take the middle 76% and the neighbours show in the 12% gutters. */}
      <div className="px-[12%] min-[1440px]:px-0">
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
                className="shrink-0 px-[5px] min-[992px]:px-[18px]"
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
      </div>
      {loop && (
        <>
          <button
            type="button"
            aria-label="Previous"
            onClick={() => go(-1)}
            className={cn(arrow, 'left-[10px] min-[1440px]:left-[-58px]')}
          >
            <ChevronIcon direction="left" className="h-full w-full" strokeWidth={2.5} />
          </button>
          <button
            type="button"
            aria-label="Next"
            onClick={() => go(1)}
            className={cn(arrow, 'right-[10px] min-[1440px]:right-[-58px]')}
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

/** Size of the cards after the current one, as on mandai.com. */
const FOCUS_SCALE = 0.69;
/** Space after every card, the same as between the "View All" card and the carousel. */
const FOCUS_GAP = 20;
/**
 * Desktop slide width: the current card plus one shrunk card fill the carousel exactly,
 * so only those two show: S + 0.69 * (S - gap) = 100%.
 */
const FOCUS_SLIDE = `((100% + ${FOCUS_GAP * FOCUS_SCALE}px) / ${1 + FOCUS_SCALE})`;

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
  // Mobile/tablet: the current card takes 85% and the next one peeks in.
  const slideWidth = isDesktop ? `calc${FOCUS_SLIDE}` : '85%';
  const offset = isDesktop ? `calc(${-index} * ${FOCUS_SLIDE})` : `${-index * 85}%`;
  const roundBtn =
    'flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#707070] bg-transparent text-[#003400] hover:border-[#01722f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003400]';

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label} className="relative">
      {/* Clip both sides so only the current card and the next (shrunk) card are visible. */}
      <div className="[clip-path:inset(-10px_0_-10px_-10px)]">
        <ul
          aria-live="polite"
          onTransitionEnd={(e) => e.target === e.currentTarget && onSettled()}
          {...swipe}
          className={cn(
            'm-0 flex list-none items-start touch-pan-y p-0',
            animate && !reduced && 'transition-transform duration-500 ease-[ease]'
          )}
          style={{ transform: `translateX(${offset})` }}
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
                style={{ width: slideWidth, paddingRight: FOCUS_GAP }}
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
        // Bottom right, in the space under the shrunk card (desktop only, as on mandai.com).
        <div className="absolute bottom-[10px] right-0 z-[2] hidden gap-6 lg:flex xl:bottom-[35px]">
          <button type="button" aria-label="Previous" onClick={() => go(-1)} className={roundBtn}>
            <ChevronIcon direction="left" className="h-5 w-5" strokeWidth={2} />
          </button>
          <button type="button" aria-label="Next" onClick={() => go(1)} className={roundBtn}>
            <ChevronIcon className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------------------------------
 * QuoteCarousel
 * --------------------------------------------------------------------------------------- */

/**
 * One slide at a time, infinite, 500ms ease, yellow chevrons ("md-quote-carousel" on mandai.com).
 * All slides share the height of the tallest one, so the section does not jump between quotes.
 * Arrows sit outside the 1180px track from 1440px and at the edges below.
 */
export const QuoteCarousel = ({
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
  const reduced = useMedia('(prefers-reduced-motion: reduce)', false);
  const loop = n > 1;
  const { index, animate, go, onSettled } = useLoop(n, loop);
  const swipe = useSwipe((d) => loop && go(d));

  if (isEditing) {
    return <EditingGrid slides={slides} className="flex-col" slideClassName="w-full" />;
  }

  const rendered = loop ? [...slides, ...slides, ...slides] : slides;
  const arrow =
    'absolute top-1/2 z-[2] flex h-8 w-[18px] -translate-y-1/2 items-center justify-center text-[#fc0] min-[992px]:h-10 min-[992px]:w-[23px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fc0]';

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className="relative ml-5 w-[calc(100%-60px)] max-w-[1180px] min-[992px]:mx-auto min-[992px]:w-[calc(100%-100px)]"
    >
      <div className="overflow-hidden">
        <ul
          aria-live="polite"
          onTransitionEnd={(e) => e.target === e.currentTarget && onSettled()}
          {...swipe}
          className={cn(
            'm-0 flex list-none touch-pan-y p-0',
            animate && !reduced && 'transition-transform duration-500 ease-[ease]'
          )}
          style={{ transform: `translateX(-${index * 100}%)` }}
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
                className="w-full shrink-0"
              >
                {s}
              </li>
            );
          })}
        </ul>
      </div>
      {loop && (
        <>
          <button
            type="button"
            aria-label="Previous"
            onClick={() => go(-1)}
            className={cn(arrow, 'left-0 min-[1440px]:left-[-58px]')}
          >
            <ChevronIcon direction="left" className="h-full w-full" strokeWidth={2.5} />
          </button>
          <button
            type="button"
            aria-label="Next"
            onClick={() => go(1)}
            className={cn(arrow, 'right-0 min-[1440px]:right-[-58px]')}
          >
            <ChevronIcon className="h-full w-full" strokeWidth={2.5} />
          </button>
        </>
      )}
    </div>
  );
};
