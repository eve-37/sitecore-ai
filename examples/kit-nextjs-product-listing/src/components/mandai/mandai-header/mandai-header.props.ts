import type { Field, ImageField, LinkField, RichTextField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';
import type { MandaiLinkItem, ReferencedItem } from '../shared/mandai-shared.util';

/**
 * /sitecore/templates/Project/mandai/MandaiNavItem - one menu entry and its dropdown.
 * Used for the main menu (Discover Mandai, Tickets & Passes, ...) and the small top-left
 * menus (Care for Planet, Venues for Hire, Learn with Us).
 *
 * Dropdown layout (as on mandai.com):
 * - Left: columns 1-3 (heading with an "i" tooltip from the description, then links) and
 *   an optional bottom row (bottomText + bottomLinks).
 * - Right, after a divider: column 4 (e.g. "What's On", links in bold) and the highlight card.
 * Link lists are Rich Text: use a bulleted list of links; an <img> inside a link becomes a
 * 32px icon, and links wrapped in <strong> are shown bold and underlined.
 * Leave every column empty for a plain link with no dropdown.
 */
export interface MandaiNavItemFields {
  title?: Field<string>;
  link?: LinkField;
  column1Heading?: Field<string>;
  column1Description?: Field<string>;
  column1Links?: RichTextField;
  column2Heading?: Field<string>;
  column2Description?: Field<string>;
  column2Links?: RichTextField;
  column3Heading?: Field<string>;
  column3Description?: Field<string>;
  column3Links?: RichTextField;
  column4Heading?: Field<string>;
  column4Description?: Field<string>;
  column4Links?: RichTextField;
  /** Row under the left columns, e.g. "Your destination guide to must-do experiences". */
  bottomText?: Field<string>;
  bottomLinks?: RichTextField;
  /** Promo card on the right, e.g. "Latest Highlights". */
  highlightHeading?: Field<string>;
  highlightImage?: ImageField;
  highlightTitle?: Field<string>;
  highlightText?: Field<string>;
  highlightLink?: LinkField;
}

export type MandaiNavItem = ReferencedItem<MandaiNavItemFields>;

/** Top-left items may be MandaiNavItem (with a dropdown) or plain MandaiLink items. */
export type MandaiUtilityItem = MandaiNavItem | MandaiLinkItem;

/** Datasource: /sitecore/templates/Project/mandai/MandaiHeader */
export interface MandaiHeaderFields {
  /** Optional. Without an image the "Mandai / Wildlife Reserve" wordmark is drawn in text. */
  logo?: ImageField;
  logoLink?: LinkField;
  /** Small menus top-left, e.g. Care for Planet, Venues for Hire, Learn with Us. */
  utilityLinks?: MandaiUtilityItem[];
  /** Label of the current language, e.g. "English". */
  languageLabel?: Field<string>;
  /** MandaiLink items listed in the language dropdown (link text = language name). */
  languageLinks?: MandaiLinkItem[];
  /** Sign in page; also the round account button on mobile. */
  signInLink?: LinkField;
  /** Search results page. The query is sent as ?search=... */
  searchLink?: LinkField;
  searchPlaceholder?: Field<string>;
  buyNowLink?: LinkField;
  navItems?: MandaiNavItem[];
}

export interface MandaiHeaderProps extends ComponentProps {
  fields: MandaiHeaderFields;
}
