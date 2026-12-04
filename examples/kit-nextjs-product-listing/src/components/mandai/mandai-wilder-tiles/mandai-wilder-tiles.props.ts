import type { Field } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';
import type { MandaiCardItem } from '../shared/mandai-shared.util';

/** Datasource: /sitecore/templates/Project/mandai/MandaiWilderTiles */
export interface MandaiWilderTilesFields {
  /** e.g. "A Wilder World Awaits" */
  heading?: Field<string>;
  intro?: Field<string>;
  /** MandaiCard items shown as square image tiles (Explore / Play / Immerse / Unwind Wilder). */
  tiles?: MandaiCardItem[];
}

export interface MandaiWilderTilesProps extends ComponentProps {
  fields: MandaiWilderTilesFields;
}
