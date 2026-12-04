import type { JSX } from 'react';
import type { Field, ImageField, LinkField, RichTextField } from '@sitecore-content-sdk/nextjs';

/*
 * Shared Mandai typography, colours, icons and item types for the homepage components.
 * `.util.tsx` keeps this file out of the Sitecore component map.
 *
 * mandai.com uses the licensed "Value Serif" and "Poppins" fonts. They are listed first so
 * they are used when installed/loaded; Georgia and Arial are the fallbacks.
 * The `family-name:` hint keeps these through cn()/tailwind-merge.
 */
export const serif =
  "font-[family-name:'Value_Serif','Value-Serif-Regular','Fraunces',Georgia,'Times_New_Roman',serif]";
export const sans = "font-[family-name:'Poppins','Poppins-Regular',Arial,sans-serif]";

/**
 * The kit's global CSS sets `* { font-family: var(--font-body) }`, so text without its own font
 * class (rich text paragraphs, link text, field spans) shows the kit font instead of the one
 * set on its parent. Put this on a component root so such text inherits (zero specificity, so
 * explicit font classes still win).
 */
export const fontInherit = '[:where(&_*)]:[font-family:inherit]';

/** mandai.com palette. */
export const mandai = {
  green: '#003400',
  cream: '#fbebce',
  paper: '#faf5e9',
  yellow: '#fc0',
  ink: '#202721',
} as const;

/** A Sitecore item referenced from a Treelist/Droplink field. */
export interface ReferencedItem<TFields> {
  id?: string;
  name?: string;
  displayName?: string;
  url?: string;
  fields?: TFields;
}

/** /sitecore/templates/Project/mandai/MandaiLink - one link in a list. */
export type MandaiLinkItem = ReferencedItem<{ link?: LinkField }>;

/**
 * /sitecore/templates/Project/mandai/MandaiCard - image card with title, short text and link.
 * Used by "What's New", the ticket quick links, the "Wilder" panels and the experiences carousel.
 */
export type MandaiCardItem = ReferencedItem<{
  title?: Field<string>;
  text?: Field<string>;
  image?: ImageField;
  link?: LinkField;
}>;

/**
 * /sitecore/templates/Project/mandai/MandaiTeaser - image + heading + rich text + link.
 * Used by the itinerary cards and the Visitor Guide tabs (`label` = the tab button text).
 */
export type MandaiTeaserItem = ReferencedItem<{
  label?: Field<string>;
  title?: Field<string>;
  body?: RichTextField;
  image?: ImageField;
  link?: LinkField;
}>;

/**
 * /sitecore/templates/Project/mandai/MandaiSocialLink - one round social icon in the footer.
 * `icon` is a single-colour image used as a mask, so it takes the text colour (cream, green on
 * hover); `qrImage` (WeChat, Xiaohongshu, TikTok, Douyin) pops up above the icon on hover/focus.
 */
export type MandaiSocialLinkItem = ReferencedItem<{
  title?: Field<string>;
  link?: LinkField;
  icon?: ImageField;
  qrImage?: ImageField;
}>;

/**
 * /sitecore/templates/Project/mandai/MandaiFooterColumn - footer heading with a list of links
 * (Rich Text bulleted list of links; links opening in a new tab get an external-link icon).
 */
export type MandaiFooterColumnItem = ReferencedItem<{
  title?: Field<string>;
  links?: RichTextField;
}>;

export const hasValue = (f?: { value?: unknown }): boolean => Boolean(f?.value);

export const linkHref = (l?: LinkField): string => l?.value?.href ?? '';

export const ChevronIcon = ({
  direction = 'right',
  className,
  strokeWidth = 2,
}: {
  direction?: 'left' | 'right' | 'down';
  className?: string;
  strokeWidth?: number;
}): JSX.Element => {
  const d =
    direction === 'left'
      ? 'M15 5l-7 7 7 7'
      : direction === 'down'
        ? 'M5 9l7 7 7-7'
        : 'M9 5l7 7-7 7';
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      className={className ?? 'h-4 w-4'}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    >
      <path d={d} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** Filled circle with a chevron, as next to mandai.com link headings. */
export const CircleArrow = ({
  className,
  tone = 'green',
}: {
  className?: string;
  tone?: 'green' | 'yellow';
}): JSX.Element => (
  <span
    aria-hidden="true"
    className={[
      'inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full',
      tone === 'green' ? 'bg-[#003400] text-[#fbebce]' : 'bg-[#fc0] text-[#003400]',
      className ?? '',
    ].join(' ')}
  >
    <ChevronIcon className="h-4 w-4" strokeWidth={2.5} />
  </span>
);

/**
 * "Explore More" style link: bold green text and a green circle arrow; on hover the text and
 * the circle turn lighter green (mandai.com "md-link-with-arrow").
 */
export const ArrowLinkContent = ({ text }: { text?: string }): JSX.Element => (
  <span
    className={[
      serif,
      'inline-flex items-center gap-[10px] text-base font-bold leading-[1.3] text-[#003400] transition-colors group-hover/arrow:text-[#01722f]',
    ].join(' ')}
  >
    {text}
    <CircleArrow className="transition-colors group-hover/arrow:bg-[#009b4d]" />
  </span>
);

/** Yellow pill button (mandai.com "md-button-big"); lighter yellow on hover. */
export const pillButton = [
  serif,
  'inline-flex min-h-12 items-center justify-center rounded-[30px] bg-[#fc0] px-4 py-3 text-base font-bold leading-6 text-[#003400] no-underline transition-colors hover:bg-[#ffe88e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003400]',
].join(' ');

/**
 * Single-colour icon drawn from an image (PNG/SVG) as a CSS mask, so it takes the current text
 * colour and can change colour on hover.
 */
export const MaskIcon = ({ src, className }: { src: string; className?: string }): JSX.Element => (
  <span
    aria-hidden="true"
    className={['inline-block bg-current', className ?? ''].join(' ')}
    style={{
      maskImage: `url("${src}")`,
      WebkitMaskImage: `url("${src}")`,
      maskSize: 'contain',
      WebkitMaskSize: 'contain',
      maskRepeat: 'no-repeat',
      WebkitMaskRepeat: 'no-repeat',
      maskPosition: 'center',
      WebkitMaskPosition: 'center',
    }}
  />
);
