'use client';

import type { CSSProperties, JSX } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import { caps, sans, serif } from '../shared/patina-shared.util';
import type { PatinaImprintCardItem, PatinaImprintsProps } from './patina-imprints.props';

/**
 * PatinaImprints
 * Grey "tastemakers" section from patinahotels.com: centred heading + link, a large
 * wordmark, then a deck of story cards. While the section scrolls past, the deck stays
 * pinned and each card lifts away to reveal the next one.
 *
 * The deck is a plain list in Page builder, for visitors who prefer reduced motion,
 * and before hydration.
 */

const underline =
  'relative inline-block after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4';

const ImprintCard = ({
  card,
  isEditing,
  style,
  className,
  inert,
}: {
  card: PatinaImprintCardItem;
  isEditing: boolean;
  style?: CSSProperties;
  className?: string;
  inert?: boolean;
}): JSX.Element => {
  const { label, title, image, link } = card.fields;
  const hasLink = Boolean(link) && (isEditing || Boolean(link?.value?.href));
  return (
    <article
      style={style}
      aria-hidden={inert || undefined}
      className={cn(
        'relative isolate flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-[10px] bg-neutral-700 text-center text-white shadow-[0_10px_40px_rgba(0,0,0,0.25)] sm:aspect-[672/492]',
        className
      )}
    >
      <ImageWrapper
        image={image}
        wrapperClass="absolute inset-0 -z-20"
        className="h-full w-full object-cover"
        sizes="(min-width: 768px) 672px, 90vw"
        loading="lazy"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/[20%]" />
      <div className="px-6">
        {label && (label.value || isEditing) && (
          <Text tag="p" field={label} className={cn(sans, 'mb-3 text-base leading-[1.3]')} />
        )}
        <Text
          tag="h3"
          field={title}
          className={cn(serif, 'text-balance text-[1.6rem] font-normal leading-[1.15] tracking-[-0.03em] sm:text-[1.8rem]')}
        />
        {hasLink && link && (
          <CompatibleLink
            field={link}
            tabIndex={inert ? -1 : undefined}
            className={cn(sans, caps, underline, 'mt-10 text-white')}
          />
        )}
      </div>
    </article>
  );
};

/** Scroll progress through the pinned deck: 0 (first card) .. cards-1 (last card). */
const useDeckProgress = (count: number, enabled: boolean) => {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!enabled || count < 2) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const t = travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 0;
      setProgress(t * (count - 1));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [count, enabled]);

  return { ref, progress };
};

const usePrefersReducedMotion = (): boolean | null => {
  const [reduced, setReduced] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  return reduced;
};

export const Default = (props: PatinaImprintsProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  const cards = (fields?.cards ?? []).filter((c) => c?.fields?.title);
  const reduced = usePrefersReducedMotion();
  // `reduced === null` until mounted: render the static list first, then upgrade.
  const animate = !isEditing && reduced === false && cards.length > 1;
  const { ref, progress } = useDeckProgress(cards.length, animate);

  if (!fields) {
    return <NoDataFallback componentName="PatinaImprints" />;
  }

  const { heading, ctaLink, wordmark } = fields;
  const showHeading = Boolean(heading) && (isEditing || Boolean(heading?.value));
  const showCta = Boolean(ctaLink) && (isEditing || Boolean(ctaLink?.value?.href));
  const showWordmark = Boolean(wordmark) && (isEditing || Boolean(wordmark?.value));

  const wordmarkEl = showWordmark && wordmark && (
    <Text
      tag="p"
      field={wordmark}
      className={cn(
        serif,
        'text-center text-[3.75rem] font-normal uppercase leading-none tracking-[-0.04em] sm:text-[6.5rem]'
      )}
    />
  );

  return (
    <section
      data-component="PatinaImprints"
      id={params?.RenderingIdentifier}
      className={cn('component patina-imprints w-full bg-[#6e6e6e] text-white', params?.styles)}
    >
      {(showHeading || showCta) && (
        <div className="mx-auto flex max-w-[900px] flex-col items-center px-4 pt-24 text-center sm:px-8 sm:pt-36">
          {showHeading && heading && (
            <Text
              tag="h2"
              field={heading}
              className={cn(
                serif,
                'text-balance text-[2.2rem] font-normal leading-[1.2] tracking-[-0.03em] sm:text-[2.4rem]'
              )}
            />
          )}
          {showCta && ctaLink && (
            <CompatibleLink field={ctaLink} className={cn(sans, caps, underline, 'mt-12 text-white')} />
          )}
        </div>
      )}

      {cards.length === 0 && isEditing && (
        <p className="is-empty-hint py-16 text-center">PatinaImprints: pick cards in the &quot;cards&quot; field.</p>
      )}

      {animate ? (
        // The wordmark scrolls past, then the deck pins below the 72px site header.
        // The outer block provides most of a screen of scroll per card.
        <div className="mt-16 flex flex-col items-center">
          {wordmarkEl}
          <div ref={ref} style={{ height: `${cards.length * 85 + 15}vh` }} className="relative w-full">
            <div className="sticky top-[72px] flex h-[calc(100svh-72px)] items-center justify-center overflow-hidden">
              <div className="relative aspect-[4/5] w-[min(672px,88vw)] sm:aspect-[672/492]">
                {cards.map((card, i) => {
                  const d = i - progress; // < 0: lifted away, 0: front, > 0: waiting behind
                  const passed = d < 0;
                  const transform = passed
                    ? `translateY(${d * 115}vh)`
                    : `translateY(${Math.min(d, 3) * 26}px) scale(${1 - Math.min(d, 3) * 0.04})`;
                  return (
                    <ImprintCard
                      key={card.id}
                      card={card}
                      isEditing={false}
                      inert={Math.abs(d) > 0.5}
                      style={{ transform, zIndex: cards.length - i, transformOrigin: 'center bottom' }}
                      className="absolute left-0 top-0 will-change-transform"
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mx-auto mt-16 flex w-[min(672px,88vw)] flex-col items-center gap-10 pb-24 sm:pb-36">
          {wordmarkEl}
          {cards.map((card) => (
            <ImprintCard key={card.id} card={card} isEditing={isEditing} />
          ))}
        </div>
      )}
    </section>
  );
};
