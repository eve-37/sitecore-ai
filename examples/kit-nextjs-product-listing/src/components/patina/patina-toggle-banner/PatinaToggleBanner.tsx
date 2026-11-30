'use client';

import type { JSX, PointerEvent } from 'react';
import { useCallback, useRef, useState } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import { ArrowIcon, caps, sans, serif } from '../shared/patina-shared.util';
import type { PatinaToggleBannerProps, PatinaToggleSlideItem } from './patina-toggle-banner.props';

/**
 * PatinaToggleBanner
 * Full-screen slider modelled on Patina's "Artistry & Spaces" banner:
 * prev/next arrows, and a pill toggle that swaps each slide between its day image and
 * a night (or seasonal) image. The toggle resets to day whenever the slide changes.
 */

const SunIcon = (): JSX.Element => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5">
    <circle cx="12" cy="12" r="4" fill="currentColor" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
      <path key={a} d="M12 2.5v2.5" strokeLinecap="round" transform={`rotate(${a} 12 12)`} />
    ))}
  </svg>
);

const MoonIcon = (): JSX.Element => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor">
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
  </svg>
);

const BlossomIcon = (): JSX.Element => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor">
    <path d="M12 21c-3.9 0-7-3-7-7V6.5l3.5 2.5L12 4l3.5 5L19 6.5V14c0 4-3.1 7-7 7z" />
  </svg>
);

const Slide = ({
  slide,
  active,
  alt,
  isEditing,
  priority,
}: {
  slide: PatinaToggleSlideItem;
  active: boolean;
  alt: boolean;
  isEditing: boolean;
  priority: boolean;
}): JSX.Element => {
  const { label, heading, ctaLink, dayImage, altImage } = slide.fields;
  const hasAltImage = Boolean(altImage?.value?.src);
  const hasCta = Boolean(ctaLink) && (isEditing || Boolean(ctaLink?.value?.href));

  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-hidden={!active}
      className={cn(
        'absolute inset-0 flex items-center justify-center transition-opacity duration-700 ease-out',
        active ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
      )}
    >
      {/* Day image (graded towards dusk when there is no separate night image). */}
      <ImageWrapper
        image={dayImage}
        wrapperClass="absolute inset-0 -z-20"
        className={cn(
          'h-full w-full object-cover transition-[filter] duration-700',
          alt && !hasAltImage && 'brightness-[0.55] saturate-[1.25] hue-rotate-[-12deg]'
        )}
        sizes="100vw"
        loading={priority ? 'eager' : 'lazy'}
      />
      {!hasAltImage && (
        <div
          aria-hidden="true"
          className={cn(
            'absolute inset-0 -z-10 bg-gradient-to-b from-[#1b2344]/[60%] via-[#3a2a4a]/[30%] to-[#d07a2c]/[30%] mix-blend-multiply transition-opacity duration-700',
            alt ? 'opacity-100' : 'opacity-0'
          )}
        />
      )}
      {(hasAltImage || isEditing) && altImage && (
        <ImageWrapper
          image={altImage}
          wrapperClass={cn(
            'absolute inset-0 -z-10 transition-opacity duration-700',
            // In Page builder, toggling to night reveals this field (or its empty placeholder) for editing.
            alt ? 'opacity-100' : 'pointer-events-none opacity-0'
          )}
          className="h-full w-full object-cover"
          sizes="100vw"
          loading="lazy"
        />
      )}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/[15%]" />

      <div className="relative mx-auto flex max-w-[820px] flex-col items-center px-20 text-center text-white sm:px-24">
        {label && (label.value || isEditing) && (
          <Text tag="p" field={label} className={cn(sans, 'mb-3 text-base leading-[1.3]')} />
        )}
        <Text
          tag="h2"
          field={heading}
          className={cn(
            serif,
            'text-balance text-[1.9rem] font-normal leading-[1.15] tracking-[-0.03em] sm:text-[2.25rem]'
          )}
        />
        {hasCta && ctaLink && (
          <CompatibleLink
            field={ctaLink}
            tabIndex={active ? undefined : -1}
            className={cn(
              sans,
              caps,
              'relative mt-12 inline-block text-white',
              'after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100',
              'focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4'
            )}
          />
        )}
      </div>
    </div>
  );
};

const ViewToggle = ({
  alt,
  seasonal,
  onChange,
}: {
  alt: boolean;
  seasonal: boolean;
  onChange: (alt: boolean) => void;
}): JSX.Element => {
  const btn = (active: boolean) =>
    cn(
      'flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-300',
      'focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white',
      active ? 'bg-white text-[#333]' : 'text-white hover:bg-white/[15%]'
    );
  return (
    <div
      role="group"
      aria-label="Change view"
      className="absolute bottom-[19%] left-1/2 z-20 flex -translate-x-1/2 gap-4 rounded-full bg-[#3e3a36]/[80%] p-2 backdrop-blur-sm"
    >
      <button type="button" aria-label="Show day view" aria-pressed={!alt} onClick={() => onChange(false)} className={btn(!alt)}>
        <SunIcon />
      </button>
      <button
        type="button"
        aria-label={seasonal ? 'Show seasonal view' : 'Show night view'}
        aria-pressed={alt}
        onClick={() => onChange(true)}
        className={btn(alt)}
      >
        {seasonal ? <BlossomIcon /> : <MoonIcon />}
      </button>
    </div>
  );
};

export const Default = (props: PatinaToggleBannerProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  const slides = (fields?.slides ?? []).filter((s) => s?.fields?.heading);
  const [index, setIndex] = useState(0);
  const [alt, setAlt] = useState(false);
  const swipeStart = useRef<number | null>(null);

  const go = useCallback(
    (delta: number) => {
      if (slides.length < 2) return;
      setIndex((i) => (i + delta + slides.length) % slides.length);
      setAlt(false);
    },
    [slides.length]
  );

  if (!fields) {
    return <NoDataFallback componentName="PatinaToggleBanner" />;
  }

  if (slides.length === 0) {
    return isEditing ? (
      <section className="component patina-toggle-banner flex min-h-[320px] items-center justify-center bg-neutral-100">
        <p className="is-empty-hint">PatinaToggleBanner: pick slides in the &quot;slides&quot; field.</p>
      </section>
    ) : (
      <></>
    );
  }

  const current = Math.min(index, slides.length - 1);
  const seasonal = Boolean(slides[current]?.fields?.seasonal?.value);

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') swipeStart.current = e.clientX;
  };
  const onPointerUp = (e: PointerEvent<HTMLElement>) => {
    if (swipeStart.current === null) return;
    const dx = e.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  };

  const arrow =
    'absolute top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#3e3a36]/[80%] text-white backdrop-blur-sm transition-colors hover:bg-[#3e3a36] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white';

  return (
    <section
      data-component="PatinaToggleBanner"
      id={params?.RenderingIdentifier}
      aria-roledescription="carousel"
      aria-label={slides[current]?.fields?.label?.value || 'Featured spaces'}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      className={cn(
        'component patina-toggle-banner relative isolate w-full touch-pan-y overflow-hidden bg-neutral-900',
        isEditing ? 'h-[680px]' : 'h-[100svh] min-h-[560px]',
        params?.styles
      )}
    >
      {slides.map((slide, i) => (
        <Slide
          key={slide.id}
          slide={slide}
          active={i === current}
          alt={i === current && alt}
          isEditing={isEditing}
          priority={i === 0}
        />
      ))}

      {slides.length > 1 && (
        <>
          <button type="button" aria-label="Previous slide" onClick={() => go(-1)} className={cn(arrow, 'left-4 sm:left-8')}>
            <ArrowIcon direction="left" />
          </button>
          <button type="button" aria-label="Next slide" onClick={() => go(1)} className={cn(arrow, 'right-4 sm:right-8')}>
            <ArrowIcon direction="right" />
          </button>
        </>
      )}

      <ViewToggle alt={alt} seasonal={seasonal} onChange={setAlt} />

      <p className="sr-only" aria-live="polite">
        {`Slide ${current + 1} of ${slides.length}, ${alt ? (seasonal ? 'seasonal' : 'night') : 'day'} view`}
      </p>
    </section>
  );
};
