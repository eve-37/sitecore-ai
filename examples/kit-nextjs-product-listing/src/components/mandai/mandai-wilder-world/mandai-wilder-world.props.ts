import type { Field, LinkField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';
import type { MandaiCardItem } from '../shared/mandai-shared.util';

/** Datasource: /sitecore/templates/Project/mandai/MandaiWilderWorld */
export interface MandaiWilderWorldFields {
  /** e.g. "A Wilder World Awaits" */
  heading?: Field<string>;
  intro?: Field<string>;
  /** MandaiCard items shown as full-bleed image panels (Explore / Play / Immerse / Unwind Wilder). */
  panels?: MandaiCardItem[];
  /** e.g. "Mandai-Exclusive Experiences" */
  experiencesHeading?: Field<string>;
  /** Dark-green lead card in front of the experiences carousel. */
  viewAllTitle?: Field<string>;
  viewAllText?: Field<string>;
  viewAllLink?: LinkField;
  /** MandaiCard items for the experiences carousel. */
  experiences?: MandaiCardItem[];
}

export interface MandaiWilderWorldProps extends ComponentProps {
  fields: MandaiWilderWorldFields;
}
