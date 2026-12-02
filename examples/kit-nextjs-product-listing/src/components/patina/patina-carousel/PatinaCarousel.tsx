'use client';

import type { CSSProperties, JSX, PointerEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { ArrowIcon, sans, serif } from '../shared/patina-shared.util';
import type { PatinaCarouselProps, PatinaCarouselSlideItem } from './patina-carousel.props';

/**
 * PatinaCarousel
 * Patina's "large carousel" (Our Brand -> The Patina Experience): centred heading, then a
 * looping carousel where the active slide sits in the middle and its neighbours peek in
 * from both sides. Arrows, swipe, dots and the active slide's caption below.
 *
 * In Page builder the slides are shown as a scrollable row so every image and caption
 * can be edited.
 */

const GAP = 32; // px between slides

/** Signed distance of slide k from the active slide on a loop of n slides. */
const loopOffset = (k: number, active: number, n: number): number => {
  let off = (((k - active) % n) + n) % n;
  if (off > n / 2) off -= n;
  return off;
};

const arrowCls =
  'absolute top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#3e3a36]/[85%] text-white transition-colors hover:bg-[#3e3a36] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#333]';

const Header = ({ props, isEditing }: { props: PatinaCarouselProps; isEditing: boolean }): JSX.Element | null => {
  const { label, heading, body } = props.fields;
  const show = (f?: { value?: string }) => Boolean(f) && (isEditing || Boolean(f?.value));
  if (!show(label) && !show(heading) && !show(body)) return null;
  return (
    <div className="mx-auto mb-16 flex max-w-[720px] flex-col items-center px-5 text-center sm:mb-20">
      {show(label) && label && <Text tag="p" field={label} className={cn(sans, 'mb-4 text-base leading-[1.3]')} />}
      {show(heading) && heading && (
        <Text
          tag="h2"
          field={heading}
          className={cn(serif, 'text-balance text-[2.4rem] font-normal leading-[1.15] tracking-[-0.03em] lg:text-[3.25rem]')}
        />
      )}
      {show(body) && body && (
        <Text tag="p" field={body} className={cn(serif, 'mt-8 max-w-[560px] text-[1.25rem] leading-[1.35] tracking-[-0.02em]')} />
      )}
    </div>
  );
};

const SlideImage = ({ slide, priority }: { slide: PatinaCarouselSlideItem; priority?: boolean }): JSX.Element => (
  <div className="relative h-full w-full overflow-hidden rounded-[10px] bg-neutral-200">
    <ImageWrapper
      image={slide.fields.image}
      wrapperClass="absolute inset-0"
      className="h-full w-full object-cover"
      sizes="(min-width: 1100px) 850px, 78vw"
      loading={priority ? 'eager' : 'lazy'}
    />
  </div>
);

export const Default = (props: PatinaCarouselProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  const slides = (fields?.slides ?? []).filter((s) => s?.fields?.image);
  const n = slides.length;
  const [active, setActive] = useState(0);
  const prevOffsets = useRef<number[]>([]);
  const swipeStart = useRef<number | null>(null);

  // Remember the committed offsets so a slide that wraps from one end of the loop to the
  // other can skip its transition (instead of sliding across the whole stage).
  useEffect(() => {
    prevOffsets.current = Array.from({ length: n }, (_, k) => loopOffset(k, Math.min(active, n - 1), n));
  }, [active, n]);

  if (!fields) {
    return <NoDataFallback componentName="PatinaCarousel" />;
  }

  const sectionCls = cn('component patina-carousel w-full bg-white py-20 text-[#333] sm:py-28', params?.styles);

  // Page builder: static, scrollable row with every caption visible and editable.
  if (isEditing || n === 0) {
    return (
      <section data-component="PatinaCarousel" data-mode="static" id={params?.RenderingIdentifier} className={sectionCls}>
        <Header props={props} isEditing={isEditing} />
        {n === 0 ? (
          isEditing && <p className="is-empty-hint text-center">PatinaCarousel: pick slides in the &quot;slides&quot; field.</p>
        ) : (
          <ul className="m-0 flex list-none gap-8 overflow-x-auto px-5 pb-4 sm:px-10">
            {slides.map((s) => (
              <li key={s.id} className="w-[min(560px,80vw)] shrink-0">
                <div className="aspect-[5/3]">
                  <SlideImage slide={s} />
                </div>
                {s.fields.caption && (
                  <Text tag="p" field={s.fields.caption} className={cn(serif, 'mt-5 text-[1.35rem] leading-[1.25]')} />
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    );
  }

  const current = Math.min(active, n - 1);
  const go = (to: number) => setActive(((to % n) + n) % n);
  const offsets = slides.map((_, k) => loopOffset(k, current, n));
  const prev = prevOffsets.current;
  const caption = slides[current]?.fields?.caption;

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') swipeStart.current = e.clientX;
  };
  const onPointerUp = (e: PointerEvent<HTMLElement>) => {
    if (swipeStart.current === null) return;
    const dx = e.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(dx) > 50) go(current + (dx < 0 ? 1 : -1));
  };

  return (
    <section
      data-component="PatinaCarousel"
      data-mode="carousel"
      id={params?.RenderingIdentifier}
      aria-roledescription="carousel"
      aria-label={fields.heading?.value || 'Gallery'}
      className={sectionCls}
    >
      <Header props={props} isEditing={false} />

      <div
        className="relative overflow-hidden touch-pan-y"
        style={{ '--slide-w': 'min(850px, 78vw)' } as CSSProperties}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        {/* Sizes the stage to one slide. */}
        <div aria-hidden="true" className="mx-auto aspect-[5/3] w-[var(--slide-w)]" />
        {slides.map((s, k) => {
          const off = offsets[k];
          const jumped = prev.length === n && Math.abs(off - prev[k]) > 1;
          const visible = Math.abs(off) <= 2;
          return (
            <div
              key={s.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${k + 1} of ${n}`}
              aria-hidden={off !== 0}
              onClick={off !== 0 ? () => go(k) : undefined}
              className={cn(
                'absolute left-1/2 top-0 aspect-[5/3] w-[var(--slide-w)]',
                !jumped && 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]',
                off !== 0 && 'cursor-pointer',
                !visible && 'invisible'
              )}
              style={{ transform: `translateX(calc(-50% + ${off} * (var(--slide-w) + ${GAP}px)))` }}
            >
              <SlideImage slide={s} priority={k === 0} />
            </div>
          );
        })}

        {n > 1 && (
          <>
            <button type="button" aria-label="Previous slide" onClick={() => go(current - 1)} className={cn(arrowCls, 'left-3 sm:left-5')}>
              <ArrowIcon direction="left" />
            </button>
            <button type="button" aria-label="Next slide" onClick={() => go(current + 1)} className={cn(arrowCls, 'right-3 sm:right-5')}>
              <ArrowIcon direction="right" />
            </button>
          </>
        )}
      </div>

      <div className="mx-auto mt-5 flex w-[min(850px,78vw)] items-start justify-between gap-8">
        <p aria-live="polite" className={cn(serif, 'max-w-[400px] text-[1.35rem] leading-[1.25] tracking-[-0.02em]')}>
          {caption?.value}
        </p>
        {n > 1 && (
          <div className="mt-2 flex shrink-0 items-center gap-1.5" role="group" aria-label="Choose slide">
            {slides.map((s, k) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Go to slide ${k + 1}`}
                aria-current={k === current}
                onClick={() => go(k)}
                className={cn(
                  'h-1 rounded-full transition-all duration-300',
                  k === current ? 'w-6 bg-[#333]' : 'w-1 bg-[#9a9a9a] hover:bg-[#333]'
                )}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
