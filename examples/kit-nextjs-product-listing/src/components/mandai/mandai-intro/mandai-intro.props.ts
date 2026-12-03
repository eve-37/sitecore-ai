import type { Field, RichTextField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';
import type { MandaiCardItem } from '../shared/mandai-shared.util';

/** Datasource: /sitecore/templates/Project/mandai/MandaiIntro */
export interface MandaiIntroFields {
  /** e.g. "Imagine Singapore but Wilder" */
  heading?: Field<string>;
  body?: RichTextField;
  /** e.g. "What's New" */
  carouselHeading?: Field<string>;
  /** MandaiCard items for the "What's New" carousel (title + image + link). */
  cards?: MandaiCardItem[];
  /** MandaiCard items for the three link columns under the carousel (title + text + link). */
  quickLinks?: MandaiCardItem[];
}

export interface MandaiIntroProps extends ComponentProps {
  fields: MandaiIntroFields;
}
