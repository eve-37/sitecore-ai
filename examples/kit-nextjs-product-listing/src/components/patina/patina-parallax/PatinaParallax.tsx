'use client';

import type { JSX } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import { caps, sans, serif } from '../shared/patina-shared.util';
import type { PatinaParallaxPanelItem, PatinaParallaxProps } from './patina-parallax.props';

/**
 * PatinaParallax
 * Patina's scroll story (destination pages): full-screen panels of centred text scroll up
 * over a pinned background, which crossfades to each panel's image as it reaches the
 * middle of the screen.
 *
 * In Page builder and for visitors who prefer reduced motion, each panel simply gets its
 * own background image (no pinning), so every image stays editable.
 */

const underline =
  'relative inline-block after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4';

const PanelText = ({ panel, isEditing }: { panel: PatinaParallaxPanelItem; isEditing: boolean }): JSX.Element => {
  const { label, heading, body, ctaLink } = panel.fields;
  const showCta = Boolean(ctaLink) && (isEditing || Boolean(ctaLink?.value?.href));
  return (
    <div className="relative mx-auto flex max-w-[760px] flex-col items-center px-6 text-center text-white">
      {label && (label.value || isEditing) && (
        <Text tag="p" field={label} className={cn(sans, 'mb-3 text-base leading-[1.3]')} />
      )}
      <Text
        tag="h2"
        field={heading}
        className={cn(serif, 'text-balance text-[2rem] font-normal leading-[1.15] tracking-[-0.03em] sm:text-[2.5rem]')}
      />
      {body && (body.value || isEditing) && (
        <Text tag="p" field={body} className={cn(serif, 'mt-8 max-w-[640px] text-[1.15rem] leading-[1.35] tracking-[-0.01em]')} />
      )}
      {showCta && ctaLink && <CompatibleLink field={ctaLink} className={cn(sans, caps, underline, 'mt-10 text-white')} />}
    </div>
  );
};

const Scrim = (): JSX.Element => <div aria-hidden="true" className="absolute inset-0 bg-black/[20%]" />;

/** Index of the panel whose top edge has passed the middle of the viewport. */
const useActivePanel = (count: number, enabled: boolean) => {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (!enabled || count < 2) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const vh = window.innerHeight;
      const i = Math.floor((-el.getBoundingClientRect().top + vh * 0.5) / vh);
      setActive(Math.min(count - 1, Math.max(0, i)));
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
  return { ref, active };
};

const useReducedMotion = (): boolean => {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  return reduced;
};

export const Default = (props: PatinaParallaxProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  const panels = (fields?.panels ?? []).filter((p) => p?.fields?.heading);
  const reduced = useReducedMotion();
  const pinned = !isEditing && !reduced;
  const { ref, active } = useActivePanel(panels.length, pinned);

  if (!fields) {
    return <NoDataFallback componentName="PatinaParallax" />;
  }

  if (panels.length === 0) {
    return isEditing ? (
      <section className="component patina-parallax flex min-h-[320px] items-center justify-center bg-neutral-100">
        <p className="is-empty-hint">PatinaParallax: pick panels in the &quot;panels&quot; field.</p>
      </section>
    ) : (
      <></>
    );
  }

  const sectionClass = cn('component patina-parallax relative w-full bg-neutral-900', params?.styles);

  if (!pinned) {
    return (
      <section data-component="PatinaParallax" data-mode="static" id={params?.RenderingIdentifier} className={sectionClass}>
        {panels.map((panel) => (
          <div
            key={panel.id}
            className={cn('relative isolate flex items-center justify-center overflow-hidden', isEditing ? 'min-h-[600px] py-24' : 'h-[100svh]')}
          >
            <ImageWrapper
              image={panel.fields.image}
              wrapperClass="absolute inset-0 -z-10"
              className="h-full w-full object-cover"
              sizes="100vw"
              loading="lazy"
            />
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/[20%]" />
            <PanelText panel={panel} isEditing={isEditing} />
          </div>
        ))}
      </section>
    );
  }

  return (
    <section
      ref={ref}
      data-component="PatinaParallax"
      data-mode="pinned"
      id={params?.RenderingIdentifier}
      className={sectionClass}
    >
      {/* Pinned background: one image per panel, crossfading on the active index. */}
      <div aria-hidden="true" className="sticky top-0 h-[100svh] overflow-hidden">
        {panels.map((panel, i) => (
          <div
            key={panel.id}
            className={cn(
              'absolute inset-0 transition-opacity duration-700 ease-out',
              i === active ? 'opacity-100' : 'opacity-0'
            )}
          >
            <ImageWrapper
              image={panel.fields.image}
              wrapperClass="absolute inset-0"
              className="h-full w-full object-cover"
              sizes="100vw"
              loading={i === 0 ? 'eager' : 'lazy'}
            />
          </div>
        ))}
        <Scrim />
      </div>

      {/* Text panels scroll over the pinned background. */}
      <div className="relative -mt-[100svh]">
        {panels.map((panel) => (
          <div key={panel.id} className="flex h-[100svh] items-center justify-center">
            <PanelText panel={panel} isEditing={false} />
          </div>
        ))}
      </div>
    </section>
  );
};
