import type { Field, LinkField, RichTextField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';
import type { MandaiTeaserItem } from '../shared/mandai-shared.util';

/** Datasource: /sitecore/templates/Project/mandai/MandaiItineraries */
export interface MandaiItinerariesFields {
  /** e.g. "Too Wild To Miss Itineraries" */
  heading?: Field<string>;
  intro?: RichTextField;
  /** MandaiTeaser items: image, title, body, link ("Explore More"). */
  items?: MandaiTeaserItem[];
  /** Yellow button under the cards, e.g. "See More". */
  moreLink?: LinkField;
}

export interface MandaiItinerariesProps extends ComponentProps {
  fields: MandaiItinerariesFields;
}
