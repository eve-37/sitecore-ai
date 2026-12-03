import type { Field, ImageField, LinkField, RichTextField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';
import type { MandaiLinkItem, ReferencedItem } from '../shared/mandai-shared.util';

/**
 * /sitecore/templates/Project/mandai/MandaiNavItem - one main-menu entry and its mega menu.
 * Columns are Rich Text (a heading paragraph is optional; links as a list) so authors can
 * shape each column freely. Leave all columns empty for a plain link.
 */
export interface MandaiNavItemFields {
  title?: Field<string>;
  link?: LinkField;
  column1Heading?: Field<string>;
  column1Links?: RichTextField;
  column2Heading?: Field<string>;
  column2Links?: RichTextField;
  column3Heading?: Field<string>;
  column3Links?: RichTextField;
  column4Heading?: Field<string>;
  column4Links?: RichTextField;
  /** Promo card on the right of the mega menu, e.g. "Latest Highlights". */
  highlightHeading?: Field<string>;
  highlightImage?: ImageField;
  highlightTitle?: Field<string>;
  highlightText?: Field<string>;
  highlightLink?: LinkField;
}

export type MandaiNavItem = ReferencedItem<MandaiNavItemFields>;

/** Datasource: /sitecore/templates/Project/mandai/MandaiHeader */
export interface MandaiHeaderFields {
  /** Optional. Without an image the "Mandai / Wildlife Reserve" wordmark is drawn in text. */
  logo?: ImageField;
  logoLink?: LinkField;
  /** Small links top-left, e.g. Care for Planet, Venues for Hire, Learn with Us. */
  utilityLinks?: MandaiLinkItem[];
  languageLabel?: Field<string>;
  signInLink?: LinkField;
  searchLink?: LinkField;
  buyNowLink?: LinkField;
  navItems?: MandaiNavItem[];
}

export interface MandaiHeaderProps extends ComponentProps {
  fields: MandaiHeaderFields;
}
