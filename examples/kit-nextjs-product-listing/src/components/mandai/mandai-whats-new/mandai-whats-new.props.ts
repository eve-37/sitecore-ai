import type { Field } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';
import type { MandaiCardItem } from '../shared/mandai-shared.util';

/** Datasource: /sitecore/templates/Project/mandai/MandaiWhatsNew */
export interface MandaiWhatsNewFields {
  /** e.g. "What's New" */
  heading?: Field<string>;
  /** MandaiCard items (image, optional title, link). */
  cards?: MandaiCardItem[];
}

export interface MandaiWhatsNewProps extends ComponentProps {
  fields: MandaiWhatsNewFields;
}
