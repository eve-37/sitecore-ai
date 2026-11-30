import type { JSX } from 'react';
import type { Field, ImageField, LinkField } from '@sitecore-content-sdk/nextjs';

/*
 * Shared Patina typography, icons and item types for the homepage components.
 * `.util.tsx` keeps this file out of the Sitecore component map.
 */

// `family-name:` hint keeps these through cn()/tailwind-merge.
export const serif =
  "font-[family-name:'Cormorant_Garamond','Cormorant',Georgia,'Times_New_Roman',serif]";
export const sans = "font-[family-name:'Gill_Sans','Gill_Sans_MT','Cabin',Calibri,sans-serif]";

/** Small uppercase, letter-spaced UI text (CTAs, MENU, BOOK). */
export const caps = 'text-[0.9rem] uppercase leading-none tracking-[0.15em]';

/** A Sitecore item referenced from a Treelist/Droplink field. */
export interface ReferencedItem<TFields> {
  id?: string;
  name?: string;
  displayName?: string;
  url?: string;
  fields?: TFields;
}

/** /sitecore/templates/Project/patinahotel/PatinaNavLink — one link in a menu or footer list. */
export type PatinaNavLinkItem = ReferencedItem<{ link?: LinkField }>;

/** PatinaDestination item (shared with PatinaDestinations), as used by the header and footer. */
export type PatinaDestinationItem = ReferencedItem<{
  tabLabel?: Field<string>;
  /** e.g. "(2026)" for destinations that have not opened yet. */
  openingNote?: Field<string>;
  backgroundImage?: ImageField;
  ctaLink?: LinkField;
}>;

export const destinationName = (d: PatinaDestinationItem): string =>
  [d.fields?.tabLabel?.value || d.displayName || d.name || '', d.fields?.openingNote?.value || '']
    .filter(Boolean)
    .join(' ');

export const ArrowIcon = ({
  direction,
  className,
}: {
  direction: 'left' | 'right' | 'up';
  className?: string;
}): JSX.Element => {
  const rotate = direction === 'left' ? 'rotate(180 12 12)' : direction === 'up' ? 'rotate(-90 12 12)' : undefined;
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      className={className ?? 'h-4 w-4'}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <g transform={rotate}>
        <path d="M4 12h15M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
};

export const ChevronIcon = ({ className }: { className?: string }): JSX.Element => (
  <svg
    aria-hidden="true"
    focusable="false"
    viewBox="0 0 12 8"
    className={className ?? 'h-2 w-3'}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.25"
  >
    <path d="M1 1.5l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
