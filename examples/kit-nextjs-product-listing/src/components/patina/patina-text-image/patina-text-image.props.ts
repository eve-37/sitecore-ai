import type { Field, ImageField, LinkField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';

/** Datasource: /sitecore/templates/Project/patinahotel/PatinaTextImage */
export interface PatinaTextImageFields {
  /** Optional centred section heading above the block, e.g. "Patina Signature Programme". */
  sectionHeading?: Field<string>;
  title: Field<string>;
  body?: Field<string>;
  ctaLink?: LinkField;
  image: ImageField;
  /** Optional light logo laid over the centre of the image. */
  overlayLogo?: ImageField;
}

export interface PatinaTextImageProps extends ComponentProps {
  fields: PatinaTextImageFields;
}
