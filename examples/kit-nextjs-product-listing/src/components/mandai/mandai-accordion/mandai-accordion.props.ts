import type { Field, RichTextField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';

/** Datasource: /sitecore/templates/Project/mandai/MandaiAccordion */
export interface MandaiAccordionFields {
  /** e.g. "Visit Advisory" */
  title?: Field<string>;
  body?: RichTextField;
  /** Pill text while closed (standard value "Show"). */
  showLabel?: Field<string>;
  /** Pill text while open (standard value "Hide"). */
  hideLabel?: Field<string>;
}

export interface MandaiAccordionProps extends ComponentProps {
  fields: MandaiAccordionFields;
}
