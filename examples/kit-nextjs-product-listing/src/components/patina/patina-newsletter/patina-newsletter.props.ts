import type { Field, ImageField, RichTextField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';

/** Datasource: /sitecore/templates/Project/patinahotel/PatinaNewsletter */
export interface PatinaNewsletterFields {
  backgroundImage: ImageField;
  /** Light (white) brand logo shown on the frosted card. */
  logo?: ImageField;
  text?: Field<string>;
  /** Button that opens the sign-up dialog, e.g. "Be the first to know". */
  buttonLabel?: Field<string>;
  formHeading?: Field<string>;
  /** Consent / privacy note under the form (rich text, may contain a link). */
  consentText?: RichTextField;
  successHeading?: Field<string>;
  successText?: Field<string>;
}

export interface PatinaNewsletterProps extends ComponentProps {
  fields: PatinaNewsletterFields;
}
