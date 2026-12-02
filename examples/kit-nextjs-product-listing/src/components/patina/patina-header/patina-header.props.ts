import type { Field, ImageField, LinkField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';
import type { PatinaDestinationItem, PatinaNavLinkItem } from '../shared/patina-shared.util';
import type { PatinaImprintCardItem } from '../patina-imprints/patina-imprints.props';

/** Datasource: /sitecore/templates/Project/patinahotel/PatinaHeader */
export interface PatinaHeaderFields {
  logo?: ImageField;
  /** Pill button on the right, e.g. "Book". */
  bookLink?: LinkField;
  /** Shown in the open menu, e.g. "Contact Us". */
  contactLink?: LinkField;
  /** Label of the expandable destinations entry at the top of the menu. */
  destinationsLabel?: Field<string>;
  destinations?: PatinaDestinationItem[];
  /** Remaining menu entries (PatinaNavLink items), in order. */
  menuLinks?: PatinaNavLinkItem[];
  /** Promo at the bottom of the open menu (e.g. the Imprints wordmark + tagline). */
  promoWordmark?: Field<string>;
  promoTagline?: Field<string>;
  promoLink?: LinkField;
  /** Up to three story cards whose images are fanned out under the promo. */
  promoCards?: PatinaImprintCardItem[];

  /* --- Destination variant --- */
  /** Line under the PATINA lockup while the header is transparent, e.g. "Maldives · Fari Islands". */
  subtitle?: Field<string>;
  /** Where the logo links to (the destination's home page). Defaults to "/". */
  homeLink?: LinkField;
  /** Link back to the brand site, e.g. "patinahotels.com". */
  brandLink?: LinkField;
  /** Secondary call to action in the open menu, e.g. "Reserve your experience". */
  reserveLink?: LinkField;
}

export interface PatinaHeaderProps extends ComponentProps {
  fields: PatinaHeaderFields;
}
