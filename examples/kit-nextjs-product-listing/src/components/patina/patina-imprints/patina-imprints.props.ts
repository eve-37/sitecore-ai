import type { Field, ImageField, LinkField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';
import type { ReferencedItem } from '../shared/patina-shared.util';

/**
 * One tastemaker story: /sitecore/templates/Project/patinahotel/PatinaImprintCard
 * Stored in Data/PatinaImprintCards; reused by PatinaImprints and the PatinaHeader menu promo.
 */
export interface PatinaImprintCardFields {
  label?: Field<string>;
  title: Field<string>;
  image: ImageField;
  /** Link text is used as the call to action (e.g. "Discover"). */
  link?: LinkField;
}

export type PatinaImprintCardItem = ReferencedItem<PatinaImprintCardFields> & {
  id: string;
  fields: PatinaImprintCardFields;
};

/** Datasource: /sitecore/templates/Project/patinahotel/PatinaImprints */
export interface PatinaImprintsFields {
  heading?: Field<string>;
  ctaLink?: LinkField;
  /** Large wordmark above the cards, e.g. "Imprints". */
  wordmark?: Field<string>;
  cards?: PatinaImprintCardItem[];
}

export interface PatinaImprintsProps extends ComponentProps {
  fields: PatinaImprintsFields;
}
