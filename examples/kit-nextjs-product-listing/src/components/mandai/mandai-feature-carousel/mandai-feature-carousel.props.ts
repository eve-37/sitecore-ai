import type { Field, ImageField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';
import type { MandaiCardItem } from '../shared/mandai-shared.util';

/** Datasource: /sitecore/templates/Project/mandai/MandaiFeatureCarousel */
export interface MandaiFeatureCarouselFields {
  /** e.g. "A Wilder Way to Eat and Shop", "Meet our animal residents" */
  heading?: Field<string>;
  description?: Field<string>;
  /** Optional scenery behind the section, anchored to the bottom (the animals section). */
  backgroundImage?: ImageField;
  /** MandaiCard items: image, title, optional text revealed on hover, link. */
  cards?: MandaiCardItem[];
}

export interface MandaiFeatureCarouselProps extends ComponentProps {
  fields: MandaiFeatureCarouselFields;
}
