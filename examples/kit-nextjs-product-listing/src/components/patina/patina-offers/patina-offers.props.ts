import type { Field, ImageField, LinkField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';

/** Droplink target as returned by the layout service (a PatinaDestination item). */
export interface PatinaOfferDestination {
  id?: string;
  name?: string;
  displayName?: string;
  url?: string;
  fields?: { tabLabel?: Field<string> };
}

/**
 * Reusable "content fragment" item:
 * /sitecore/templates/Project/patinahotel/PatinaOffer
 * Stored once in /sitecore/content/patinahotel/patina-demo/Data/Offers and
 * referenced by any number of PatinaOffers components.
 */
export interface PatinaOfferFields {
  eyebrow?: Field<string>;
  title: Field<string>;
  summary?: Field<string>;
  image: ImageField;
  /** Sitecore Date field (ISO string, or Sitecore's raw yyyyMMddTHHmmssZ). */
  endDate?: Field<string>;
  link?: LinkField;
  /** Droplink to a PatinaDestination item; drives the "All Destinations" filter. */
  destination?: PatinaOfferDestination | null;
  /** Droplist (item name from Data/Offer Types), e.g. "Stay Offers"; drives the "All Offers" filter. */
  offerType?: Field<string>;
}

export interface PatinaOfferItem {
  id: string;
  name?: string;
  displayName?: string;
  url?: string;
  fields: PatinaOfferFields;
}

/**
 * Datasource of the curated rendering (PatinaOffers):
 * /sitecore/templates/Project/patinahotel/PatinaOffers
 *
 * The "all offers" rendering (PatinaOffers All) uses the Folder Filter Resolver on the
 * Offers folder instead, which returns `{ items: PatinaOfferItem[] }` and no heading/link.
 */
export interface PatinaOffersFields {
  /** Optional small label above the heading, e.g. "Exclusive Offers". */
  label?: Field<string>;
  heading?: Field<string>;
  ctaLink?: LinkField;
  offers?: PatinaOfferItem[];
  /** Present when a children resolver (e.g. Folder Filter Resolver) is used. */
  items?: PatinaOfferItem[];
}

export interface PatinaOffersProps extends ComponentProps {
  fields: PatinaOffersFields;
}
