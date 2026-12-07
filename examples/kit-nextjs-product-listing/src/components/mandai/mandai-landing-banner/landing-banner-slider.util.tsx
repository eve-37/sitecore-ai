'use client';

import { useCallback, useRef, useState, type JSX, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { ChevronIcon } from '../shared/mandai-shared.util';

/**
 * Slide-in carousel used only when a banner has more than one slide (mandai.com slick:
 * 1 slide shown, arrows, no dots, no autoplay, 500ms slide, loops).
 */
export const LandingBannerSlider = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode[];
}): JSX.Element => {
  const count = children.length;
  const [index, setIndex] = useState(0);
  const regionRef = useRef<HTMLDivElement>(null);
  const go = useCallback((dir: 1 | -1) => setIndex((i) => (i + dir + count) % count), [count]);

  return (
    <div
      ref={regionRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className="relative overflow-hidden"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') go(-1);
        if (e.key === 'ArrowRight') go(1);
      }}
    >
      <div
        className="flex motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[ease]"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {children.map((child, i) => (
          <div
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            aria-hidden={i !== index}
            inert={i !== index}
            className="w-full shrink-0"
          >
            {child}
          </div>
        ))}
      </div>
      {(['prev', 'next'] as const).map((dir) => (
        <button
          key={dir}
          type="button"
          aria-label={dir === 'prev' ? 'Previous slide' : 'Next slide'}
          onClick={() => go(dir === 'prev' ? -1 : 1)}
          className={cn(
            'absolute top-1/2 z-[2] flex h-10 w-10 -translate-y-1/2 items-center justify-center text-white drop-shadow focus-visible:outline focus-visible:outline-2 focus-visible:outline-white',
            dir === 'prev' ? 'left-[10px]' : 'right-[10px]'
          )}
        >
          <ChevronIcon
            direction={dir === 'prev' ? 'left' : 'right'}
            className="h-8 w-8"
            strokeWidth={2}
          />
        </button>
      ))}
    </div>
  );
};
