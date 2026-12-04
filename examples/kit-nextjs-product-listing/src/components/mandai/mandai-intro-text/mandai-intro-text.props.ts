import type { Field, RichTextField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';

/** Datasource: /sitecore/templates/Project/mandai/MandaiIntroText */
export interface MandaiIntroTextFields {
  /** e.g. "Imagine Singapore but Wilder" */
  heading?: Field<string>;
  body?: RichTextField;
}

export interface MandaiIntroTextProps extends ComponentProps {
  fields: MandaiIntroTextFields;
}
