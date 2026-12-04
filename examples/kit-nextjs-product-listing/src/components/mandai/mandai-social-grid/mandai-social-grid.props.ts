import type { Field, ImageField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';
import type { MandaiCardItem } from '../shared/mandai-shared.util';

/** Datasource: /sitecore/templates/Project/mandai/MandaiSocialGrid */
export interface MandaiSocialGridFields {
  /** e.g. "Share your moments with us" */
  heading?: Field<string>;
  /** Single-colour icon shown before each handle (e.g. the Instagram glyph). */
  postIcon?: ImageField;
  /** MandaiCard items: image = photo, title = handle (e.g. "@jasminechoi33"), link = post. */
  posts?: MandaiCardItem[];
}

export interface MandaiSocialGridProps extends ComponentProps {
  fields: MandaiSocialGridFields;
}
