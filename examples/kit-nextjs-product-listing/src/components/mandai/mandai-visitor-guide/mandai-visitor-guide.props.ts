import type { Field } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';
import type { MandaiTeaserItem } from '../shared/mandai-shared.util';

/** Datasource: /sitecore/templates/Project/mandai/MandaiVisitorGuide */
export interface MandaiVisitorGuideFields {
  /** e.g. "Visitor Guide" */
  heading?: Field<string>;
  /** MandaiTeaser items: label (tab button), title, body, image, link. */
  tabs?: MandaiTeaserItem[];
}

export interface MandaiVisitorGuideProps extends ComponentProps {
  fields: MandaiVisitorGuideFields;
}
