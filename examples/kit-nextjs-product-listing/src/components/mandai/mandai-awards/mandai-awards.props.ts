import type { ComponentProps } from '@/lib/component-props';
import type { MandaiCardItem } from '../shared/mandai-shared.util';

/** Datasource: /sitecore/templates/Project/mandai/MandaiAwards */
export interface MandaiAwardsFields {
  /** MandaiCard items: image = award logo, title = caption under it, link optional. */
  items?: MandaiCardItem[];
}

export interface MandaiAwardsProps extends ComponentProps {
  fields: MandaiAwardsFields;
}
