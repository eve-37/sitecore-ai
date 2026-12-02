import type { Field, ImageField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';
import type { ReferencedItem } from '../shared/patina-shared.util';

/**
 * One slide: /sitecore/templates/Project/patinahotel/PatinaCarouselSlide
 * Stored in Data/PatinaCarouselSlides and picked in the carousel's `slides` Treelist.
 */
export interface PatinaCarouselSlideFields {
  image: ImageField;
  caption?: Field<string>;
}

export type PatinaCarouselSlideItem = ReferencedItem<PatinaCarouselSlideFields> & {
  id: string;
  fields: PatinaCarouselSlideFields;
};

/** Datasource: /sitecore/templates/Project/patinahotel/PatinaCarousel */
export interface PatinaCarouselFields {
  label?: Field<string>;
  heading?: Field<string>;
  body?: Field<string>;
  slides?: PatinaCarouselSlideItem[];
}

export interface PatinaCarouselProps extends ComponentProps {
  fields: PatinaCarouselFields;
}
