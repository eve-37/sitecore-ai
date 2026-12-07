import type { Field, ImageField, LinkField, RichTextField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';

/** Datasource: /sitecore/templates/Project/mandai/MandaiImageTextSplit */
export interface MandaiImageTextSplitFields {
  image?: ImageField;
  /** e.g. "Membership Gift Voucher" */
  heading?: Field<string>;
  text?: RichTextField;
  /** Yellow button, e.g. "Gift Now". */
  link?: LinkField;
}

export interface MandaiImageTextSplitProps extends ComponentProps {
  fields: MandaiImageTextSplitFields;
}
