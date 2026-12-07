import type { Field, RichTextField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';

/** Datasource: /sitecore/templates/Project/mandai/MandaiRichText */
export interface MandaiRichTextFields {
  /** Optional section title above the text, e.g. "Explore Our Memberships". */
  heading?: Field<string>;
  body?: RichTextField;
}

export interface MandaiRichTextProps extends ComponentProps {
  fields: MandaiRichTextFields;
}
