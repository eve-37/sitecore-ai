import type { Field, RichTextField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';
import type {
  MandaiCardItem,
  MandaiFooterColumnItem,
  MandaiSocialLinkItem,
} from '../shared/mandai-shared.util';

/** Datasource: /sitecore/templates/Project/mandai/MandaiFooter */
export interface MandaiFooterFields {
  /** e.g. "Awards & Accolades" */
  awardsTitle?: Field<string>;
  /** MandaiCard items: image = 80px logo (alt text = its name), link optional. */
  awards?: MandaiCardItem[];
  /** e.g. "Connect With Us" */
  socialTitle?: Field<string>;
  socialLinks?: MandaiSocialLinkItem[];
  /** First column sits on the left half, the others share the right half. */
  columns?: MandaiFooterColumnItem[];
  /** Copyright and legal notice (paragraphs). */
  copyright?: RichTextField;
  /** Bulleted list of legal links shown in one row with dividers. */
  legalLinks?: RichTextField;
}

export interface MandaiFooterProps extends ComponentProps {
  fields: MandaiFooterFields;
}
