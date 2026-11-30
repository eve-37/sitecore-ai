import type { Field, ImageField, LinkField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';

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
  /** Droplink to a PatinaDestination item (resolved to an item object by the layout service). */
  destination?: { id?: string; name?: string; displayName?: string } | null;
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
  heading?: Field<string>;
  ctaLink?: LinkField;
  offers?: PatinaOfferItem[];
  /** Present when a children resolver (e.g. Folder Filter Resolver) is used. */
  items?: PatinaOfferItem[];
}

export interface PatinaOffersProps extends ComponentProps {
  fields: PatinaOffersFields;
}
