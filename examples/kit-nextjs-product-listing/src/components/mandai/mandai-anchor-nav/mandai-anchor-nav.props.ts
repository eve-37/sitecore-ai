import type { ComponentProps } from '@/lib/component-props';
import type { MandaiLinkItem } from '../shared/mandai-shared.util';

/**
 * Datasource: /sitecore/templates/Project/mandai/MandaiAnchorNav
 * `links`: MandaiLinkItem items whose General Link is an anchor (e.g. "#happening") pointing at
 * another component's RenderingIdentifier (the "Component ID" rendering parameter).
 */
export interface MandaiAnchorNavFields {
  links?: MandaiLinkItem[];
}

export interface MandaiAnchorNavProps extends ComponentProps {
  fields: MandaiAnchorNavFields;
}
