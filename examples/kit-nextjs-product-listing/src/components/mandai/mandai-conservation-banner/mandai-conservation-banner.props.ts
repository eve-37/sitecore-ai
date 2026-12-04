import type { Field, ImageField, LinkField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';

/** Datasource: /sitecore/templates/Project/mandai/MandaiConservationBanner */
export interface MandaiConservationBannerFields {
  /** e.g. "Every visit to our destination contributes to conservation" */
  heading?: Field<string>;
  /** Badge under the heading, e.g. the "Conservation Included" logo. */
  badge?: ImageField;
  text?: Field<string>;
  /** Yellow button, e.g. "Learn More". */
  link?: LinkField;
  /** Background from 992px (wide). */
  image?: ImageField;
  /** Background below 992px (tall). Falls back to `image`. */
  mobileImage?: ImageField;
}

export interface MandaiConservationBannerProps extends ComponentProps {
  fields: MandaiConservationBannerFields;
}
