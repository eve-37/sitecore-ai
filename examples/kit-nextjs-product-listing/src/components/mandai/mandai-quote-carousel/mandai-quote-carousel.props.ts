import type { ComponentProps } from '@/lib/component-props';
import type { MandaiCardItem } from '../shared/mandai-shared.util';

/** Datasource: /sitecore/templates/Project/mandai/MandaiQuoteCarousel */
export interface MandaiQuoteCarouselFields {
  /** MandaiCard items: title = the quote, text = who said it (e.g. "Coco O (Google Review)"). */
  quotes?: MandaiCardItem[];
}

export interface MandaiQuoteCarouselProps extends ComponentProps {
  fields: MandaiQuoteCarouselFields;
}
