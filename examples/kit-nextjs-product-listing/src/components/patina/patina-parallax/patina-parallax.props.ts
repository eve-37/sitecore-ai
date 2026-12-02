import type { Field, ImageField, LinkField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';
import type { ReferencedItem } from '../shared/patina-shared.util';

/**
 * One full-screen panel: /sitecore/templates/Project/patinahotel/PatinaParallaxPanel
 * Stored in Data/PatinaParallaxPanels and picked in the section's `panels` Treelist.
 */
export interface PatinaParallaxPanelFields {
  label?: Field<string>;
  heading: Field<string>;
  /** Optional paragraph under the heading (e.g. Our Brand's Conscious Luxury panels). */
  body?: Field<string>;
  ctaLink?: LinkField;
  image: ImageField;
}

export type PatinaParallaxPanelItem = ReferencedItem<PatinaParallaxPanelFields> & {
  id: string;
  fields: PatinaParallaxPanelFields;
};

/** Datasource: /sitecore/templates/Project/patinahotel/PatinaParallax */
export interface PatinaParallaxFields {
  panels?: PatinaParallaxPanelItem[];
}

export interface PatinaParallaxProps extends ComponentProps {
  fields: PatinaParallaxFields;
}
