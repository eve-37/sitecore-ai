'use client';

import type { JSX } from 'react';
import { ArrowIcon } from '../shared/patina-shared.util';

/** Round "back to top" button that sits on the footer divider. */
export const BackToTop = (): JSX.Element => (
  <button
    type="button"
    aria-label="Back to top"
    onClick={() => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    }}
    className="absolute left-1/2 top-0 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#d9d9d9] text-white transition-colors hover:bg-[#bdbdbd] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#333]"
  >
    <ArrowIcon direction="up" className="h-3.5 w-3.5" />
  </button>
);
