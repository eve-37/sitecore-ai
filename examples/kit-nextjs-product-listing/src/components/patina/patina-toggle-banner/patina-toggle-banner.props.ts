import type { Field, ImageField, LinkField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';
import type { ReferencedItem } from '../shared/patina-shared.util';

/**
 * One slide: /sitecore/templates/Project/patinahotel/PatinaToggleSlide
 * Stored in Data/PatinaToggleSlides and picked in the banner's `slides` Treelist.
 */
export interface PatinaToggleSlideFields {
  label?: Field<string>;
  heading: Field<string>;
  ctaLink?: LinkField;
  /** Default ("day") image. */
  dayImage: ImageField;
  /**
   * Second image shown by the toggle ("night", or "seasonal" when `seasonal` is ticked).
   * Optional: without it the night view is a colour-graded version of the day image.
   */
  altImage?: ImageField;
  /** Checkbox: use a blossom icon and "seasonal" wording instead of the moon / "night". */
  seasonal?: Field<boolean>;
}

export type PatinaToggleSlideItem = ReferencedItem<PatinaToggleSlideFields> & {
  id: string;
  fields: PatinaToggleSlideFields;
};

/** Datasource: /sitecore/templates/Project/patinahotel/PatinaToggleBanner */
export interface PatinaToggleBannerFields {
  slides?: PatinaToggleSlideItem[];
}

export interface PatinaToggleBannerProps extends ComponentProps {
  fields: PatinaToggleBannerFields;
}
