'use client';

import type { CSSProperties, JSX, KeyboardEvent, PointerEvent } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import {
  Countdown,
  Mp4Video,
  ResponsiveImage,
  VimeoVideo,
  YouTubeVideo,
  intValue,
  isChecked,
  linkHref,
  mediaTypeOf,
  parseSitecoreDate,
} from './masthead-media.util';
import { serif } from '../shared/mandai-shared.util';
import type {
  MandaiMastheadCarouselProps,
  MandaiMastheadMediaType,
  MandaiMastheadSlideItem,
} from './mandai-masthead-carousel.props';

/**
 * MandaiMastheadCarousel
 * Port of the AEM component `wrs/components/mandai/mandaimastheadcarousel`.
 *
 * Full-bleed fading carousel of up to 5 slides. Each slide is an image (with heading,
 * sub heading, CTA and optional countdown), an MP4 video, a YouTube embed or a Vimeo
 * background video. Arrows, dots, swipe, arrow keys, optional autoplay.
 *
 * Variants (AEM "Viewport Height Scaling"):
 * - Default: full viewport height, less the header (`--header-height`, if the page sets it).
 * - ThreeQuarterHeight: 75% of the viewport height.
 *
 * In Page builder the slides are stacked so every field can be edited.
 */

type HeightMode = 'full' | 'threeQuarter';

const MAX_SLIDES = 5; // AEM dialog: eaem-max-items="5"
const DEFAULT_SPEED = 5000;

const heightVar = (mode: HeightMode): CSSProperties =>
  ({
    '--masthead-h': `calc(${mode === 'threeQuarter' ? '75svh' : '100svh'} - var(--header-height, 0px))`,
  }) as CSSProperties;

/* ----------------------------------------------------------------------------------------
 * Slide text: heading, countdown, sub heading, CTA (image slides only, as in AEM)
 * ------------------------------------------------------------------------------------- */

const SlideText = ({
  slide,
  isEditing,
  allowRedirect,
}: {
  slide: MandaiMastheadSlideItem;
  isEditing: boolean;
  allowRedirect: boolean;
}): JSX.Element | null => {
  const f = slide.fields ?? {};
  const centered = isChecked(f.textCenter);
  const glow = isChecked(f.textGradient);
  const bottomSpacing = intValue(f.ctaBottomSpacing, 0);
  const show = (field?: { value?: unknown }) =>
    Boolean(field) && (isEditing || Boolean(field?.value));
  const showCta =
    Boolean(f.ctaLink) && (isEditing || Boolean(linkHref(f.ctaLink) || f.ctaLink?.value?.text));
  const countdownEnd = isChecked(f.showCountdown) ? parseSitecoreDate(f.countdownEnd?.value) : null;
  // As in AEM, filled text always shows; the empty edit placeholder only when the countdown is on.
  const showCountdownDescription =
    Boolean(f.countdownDescription) &&
    (Boolean(f.countdownDescription?.value) || (isEditing && isChecked(f.showCountdown)));

  if (
    !show(f.heading) &&
    !show(f.subheading) &&
    !showCta &&
    countdownEnd === null &&
    !showCountdownDescription
  ) {
    return null;
  }

  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-0 z-[3] flex justify-center',
        bottomSpacing > 0 ? 'items-end' : 'items-center'
      )}
      style={bottomSpacing > 0 ? { paddingBottom: `${bottomSpacing}%` } : undefined}
    >
      <div
        className={cn(
          'relative isolate w-full max-w-[1200px] px-2.5 min-[1025px]:max-[1199px]:max-w-[960px] min-[1200px]:max-[1439px]:max-w-[1100px]',
          centered
            ? 'px-[15rem] text-center max-[1440px]:px-[12.5rem] max-[1200px]:px-[10rem]'
            : 'pr-[30rem] text-left max-[1440px]:pr-[25rem] max-[1200px]:pr-[20rem]',
          'max-[991px]:!px-[3.25rem] max-[991px]:!text-center'
        )}
      >
        {glow && (
          <div
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute top-[30%] -z-10 h-screen w-screen -translate-x-1/2 -translate-y-1/2',
              'bg-[radial-gradient(ellipse_20%_300px,#000_-50%,transparent_100%)]',
              'max-[992px]:top-1/2 max-[992px]:bg-[radial-gradient(ellipse_40%_200px,#000_-70%,transparent_100%)]',
              centered ? 'left-1/2' : 'left-[20%] max-[992px]:left-[40%]'
            )}
          />
        )}

        {show(f.heading) && f.heading && (
          <Text
            tag="h1"
            field={f.heading}
            className={cn(
              serif,
              'mb-[0.938rem] text-[4.375rem] font-bold leading-[4.625rem] text-[#fc0] max-[1440px]:text-[3.75rem] max-[1440px]:leading-[4.375rem] max-[992px]:text-[2.25rem] max-[992px]:leading-[2.5rem]'
            )}
          />
        )}

        {countdownEnd !== null && (
          <Countdown
            end={countdownEnd}
            redirectHref={linkHref(f.countdownRedirect)}
            allowRedirect={allowRedirect}
            centered={centered}
          />
        )}

        {showCountdownDescription && f.countdownDescription && (
          <Text
            tag="span"
            field={f.countdownDescription}
            className="mb-[1.875rem] block text-[2.375rem] font-bold leading-[2.625rem] text-[#fc0] max-[1440px]:mb-5 max-[1440px]:text-[1.875rem] max-[1440px]:leading-[2.125rem] max-[992px]:text-[1.313rem] max-[992px]:leading-[1.563rem]"
          />
        )}

        {show(f.subheading) && f.subheading && (
          <Text
            tag="span"
            field={f.subheading}
            className={cn(
              serif,
              'mb-5 block w-full text-[1.25rem] font-bold leading-[1.625rem] text-[#fbebce] max-[480px]:text-[1.125rem] max-[480px]:leading-[1.375rem]'
            )}
          />
        )}

        {showCta && f.ctaLink && (
          <CompatibleLink
            field={f.ctaLink}
            className={cn(
              serif,
              'pointer-events-auto relative z-[3] inline-block min-h-12 min-w-[190px] rounded-[30px] bg-[#fc0] px-6 py-[1.063rem] text-center text-base font-bold capitalize leading-6 text-[#003400] transition-colors hover:bg-[#ffe88e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
            )}
          />
        )}
      </div>
    </div>
  );
};

/* ----------------------------------------------------------------------------------------
 * One slide: media + overlay gradient + text
 * ------------------------------------------------------------------------------------- */

const ImageGradient = ({ centered }: { centered: boolean }): JSX.Element => (
  <div
    aria-hidden="true"
    className={cn(
      'pointer-events-none absolute inset-0 z-[2]',
      centered
        ? 'bg-[linear-gradient(0deg,rgba(0,0,0,.6)_0,rgba(0,0,0,.25)_40%,rgba(255,255,255,0)_60%)]'
        : 'bg-[linear-gradient(90deg,rgba(0,0,0,.6)_0,rgba(0,0,0,.25)_40%,rgba(255,255,255,0)_60%)]',
      'max-[992px]:top-auto max-[992px]:h-[60%] max-[992px]:bg-[linear-gradient(180deg,rgba(0,0,0,0)_0,rgba(0,0,0,.85)_100%)]'
    )}
  />
);

const SlideMedia = ({
  slide,
  type,
  isActive,
  priority,
}: {
  slide: MandaiMastheadSlideItem;
  type: MandaiMastheadMediaType;
  isActive: boolean;
  priority: boolean;
}): JSX.Element | null => {
  const f = slide.fields ?? {};
  switch (type) {
    case 'vimeo':
      return <VimeoVideo fields={f} isActive={isActive} />;
    case 'youtube':
      return <YouTubeVideo fields={f} />;
    case 'video':
      return <Mp4Video fields={f} isActive={isActive} />;
    default:
      return (
        <ResponsiveImage desktop={f.desktopImage} mobile={f.mobileImage} priority={priority} />
      );
  }
};

/**
 * AEM `MandaiMastheadCarouselModel`: the first image slide with "high fetch priority"
 * ticked loads eagerly with fetchpriority=high; every other slide loads lazily.
 */
const priorityIndex = (slides: MandaiMastheadSlideItem[]): number =>
  slides.findIndex(
    (s) => mediaTypeOf(s.fields ?? {}) === 'image' && isChecked(s.fields?.highFetchPriority)
  );

/* ----------------------------------------------------------------------------------------
 * Page builder view: slides stacked, every field editable
 * ------------------------------------------------------------------------------------- */

const EditingView = ({
  props,
  slides,
  height,
}: {
  props: MandaiMastheadCarouselProps;
  slides: MandaiMastheadSlideItem[];
  height: HeightMode;
}): JSX.Element => (
  <section
    data-component="MandaiMastheadCarousel"
    data-mode="static"
    id={props.params?.RenderingIdentifier}
    className={cn('component mandai-masthead-carousel w-full bg-[#003400]', props.params?.styles)}
    style={heightVar(height)}
  >
    {slides.length === 0 ? (
      <p className="is-empty-hint p-8 text-center text-white">
        MandaiMastheadCarousel: pick slides in the &quot;slides&quot; field.
      </p>
    ) : (
      slides.map((slide, i) => {
        const f = slide.fields ?? {};
        const type = mediaTypeOf(f);
        return (
          <div
            key={slide.id ?? i}
            className="relative h-[min(var(--masthead-h),720px)] overflow-hidden border-b-4 border-[#fc0]"
          >
            <span className="absolute left-3 top-3 z-[6] rounded bg-black/60 px-2 py-1 text-xs text-white">
              Slide {i + 1} of {slides.length} · {type}
              {i >= MAX_SLIDES ? ' · over the 5-slide limit, hidden on the live site' : ''}
            </span>
            {type === 'image' ? (
              <ResponsiveImage desktop={f.desktopImage} mobile={f.mobileImage} />
            ) : (
              <SlideMedia slide={slide} type={type} isActive={false} priority={false} />
            )}
            {type === 'image' && isChecked(f.imageGradient) && (
              <ImageGradient centered={isChecked(f.textCenter)} />
            )}
            {type === 'image' && <SlideText slide={slide} isEditing allowRedirect={false} />}
          </div>
        );
      })
    )}
  </section>
);

/* ----------------------------------------------------------------------------------------
 * Carousel
 * ------------------------------------------------------------------------------------- */

const arrowBtn =
  'pointer-events-auto absolute top-1/2 flex h-16 w-12 -translate-y-1/2 items-center justify-center text-[#fc0] opacity-90 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#fc0]';

const MandaiMastheadCarousel = ({
  props,
  height,
}: {
  props: MandaiMastheadCarouselProps;
  height: HeightMode;
}): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  const allowRedirect = !isEditing && !(page?.mode?.isPreview ?? false);

  const slides = (fields?.slides ?? []).filter((s) => Boolean(s?.fields));
  const liveSlides = slides.slice(0, MAX_SLIDES);
  const n = liveSlides.length;
  const autoplay = isChecked(fields?.autoplay) && n > 1;
  const speed = Math.max(1000, intValue(fields?.autoplaySpeed, DEFAULT_SPEED));
  const firstPriority = priorityIndex(liveSlides);

  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const swipeStart = useRef<number | null>(null);

  const go = useCallback((to: number) => setActive(n > 0 ? ((to % n) + n) % n : 0), [n]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Autoplay; stops while hovered or focused, and for reduced-motion users.
  useEffect(() => {
    if (!autoplay || paused || reducedMotion || isEditing) return;
    const id = window.setTimeout(() => go(active + 1), speed);
    return () => window.clearTimeout(id);
  }, [autoplay, paused, reducedMotion, isEditing, active, speed, go]);

  if (!fields) {
    return <NoDataFallback componentName="MandaiMastheadCarousel" />;
  }

  if (isEditing || n === 0) {
    return <EditingView props={props} slides={slides} height={height} />;
  }

  const current = Math.min(active, n - 1);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') go(current - 1);
    if (e.key === 'ArrowRight') go(current + 1);
  };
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
      data-component="MandaiMastheadCarousel"
      data-mode="carousel"
      id={params?.RenderingIdentifier}
      role="region"
      aria-roledescription="carousel"
      aria-label="Masthead"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false);
      }}
      className={cn(
        'component mandai-masthead-carousel relative w-full overflow-hidden bg-[#003400] focus:outline-none',
        params?.styles
      )}
      style={heightVar(height)}
    >
      <div
        className="relative h-[var(--masthead-h)] touch-pan-y min-[1200px]:min-h-[500px]"
        aria-live={autoplay && !paused ? 'off' : 'polite'}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        {liveSlides.map((slide, i) => {
          const f = slide.fields ?? {};
          const type = mediaTypeOf(f);
          const isActive = i === current;
          return (
            <div
              key={slide.id ?? i}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}`}
              aria-hidden={!isActive}
              inert={!isActive}
              className={cn(
                'absolute inset-0 overflow-hidden',
                !reducedMotion && 'transition-opacity duration-500 ease-linear',
                isActive ? 'z-[1] opacity-100' : 'z-0 opacity-0'
              )}
            >
              <SlideMedia
                slide={slide}
                type={type}
                isActive={isActive}
                priority={i === firstPriority}
              />
              {type === 'image' && isChecked(f.imageGradient) && (
                <ImageGradient centered={isChecked(f.textCenter)} />
              )}
              {type === 'image' && (
                <SlideText slide={slide} isEditing={false} allowRedirect={allowRedirect} />
              )}
            </div>
          );
        })}
      </div>

      {n > 1 && (
        <>
          <div className="pointer-events-none absolute inset-x-0 top-1/2 z-[4] -translate-y-1/2">
            <div className="relative mx-auto w-full min-[1440px]:max-w-[75rem]">
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() => go(current - 1)}
                className={cn(arrowBtn, 'left-5 min-[992px]:left-[15px] min-[1440px]:left-[-65px]')}
              >
                <ChevronLeft aria-hidden="true" className="h-12 w-12" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => go(current + 1)}
                className={cn(
                  arrowBtn,
                  'right-5 min-[992px]:right-[15px] min-[1440px]:right-[-65px]'
                )}
              >
                <ChevronRight aria-hidden="true" className="h-12 w-12" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <ul
            className="absolute inset-x-0 bottom-[52px] z-[4] m-0 flex list-none justify-center p-0 max-[992px]:bottom-[35px]"
            role="group"
            aria-label="Choose slide"
          >
            {liveSlides.map((slide, i) => (
              <li key={slide.id ?? i} className="mx-[8.5px] max-[768px]:mx-[5px]">
                <button
                  type="button"
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={i === current}
                  onClick={() => go(i)}
                  className={cn(
                    'block h-[15px] w-[15px] rounded-full max-[768px]:h-3 max-[768px]:w-3',
                    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
                    i === current ? 'bg-[#fc0]' : 'bg-[#fbebce]'
                  )}
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
};

/** Full viewport height (AEM "100%", also what AEM rendered for "OFF"). */
export const Default = (props: MandaiMastheadCarouselProps): JSX.Element => (
  <MandaiMastheadCarousel props={props} height="full" />
);

/** 75% of the viewport height (AEM "75%"). */
export const ThreeQuarterHeight = (props: MandaiMastheadCarouselProps): JSX.Element => (
  <MandaiMastheadCarousel props={props} height="threeQuarter" />
);
