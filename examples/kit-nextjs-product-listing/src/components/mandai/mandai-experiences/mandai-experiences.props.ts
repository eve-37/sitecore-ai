import type { Field, LinkField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';
import type { MandaiCardItem } from '../shared/mandai-shared.util';

/** Datasource: /sitecore/templates/Project/mandai/MandaiExperiences */
export interface MandaiExperiencesFields {
  /** e.g. "Mandai-Exclusive Experiences" */
  heading?: Field<string>;
  /** Dark-green lead card in front of the carousel. */
  viewAllTitle?: Field<string>;
  viewAllText?: Field<string>;
  viewAllLink?: LinkField;
  /** MandaiCard items for the carousel. */
  experiences?: MandaiCardItem[];
}

export interface MandaiExperiencesProps extends ComponentProps {
  fields: MandaiExperiencesFields;
}
