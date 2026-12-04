import type { ComponentProps } from '@/lib/component-props';
import type { MandaiCardItem } from '../shared/mandai-shared.util';

/** Datasource: /sitecore/templates/Project/mandai/MandaiQuickLinks */
export interface MandaiQuickLinksFields {
  /** MandaiCard items (title, text, link), e.g. Park Tickets / Park Hopper / Friends of Mandai. */
  links?: MandaiCardItem[];
}

export interface MandaiQuickLinksProps extends ComponentProps {
  fields: MandaiQuickLinksFields;
}
