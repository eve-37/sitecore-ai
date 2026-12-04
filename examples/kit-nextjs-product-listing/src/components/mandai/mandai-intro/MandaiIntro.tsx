import type { JSX } from 'react';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as MandaiIntroText } from '../mandai-intro-text/MandaiIntroText';
import { Default as MandaiWhatsNew } from '../mandai-whats-new/MandaiWhatsNew';
import { Default as MandaiQuickLinks } from '../mandai-quick-links/MandaiQuickLinks';
import type { MandaiIntroProps } from './mandai-intro.props';

/**
 * MandaiIntro (superseded)
 * Kept so pages that still use it keep rendering. Use the separate components instead, in
 * mandai.com order: MandaiIntroText, MandaiWhatsNew, MandaiQuickLinks.
 */
export const Default = (props: MandaiIntroProps): JSX.Element => {
  const { fields, params, page, rendering } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiIntro" />;

  const cards = (fields.cards ?? []).filter((c) => c?.fields);
  const quickLinks = (fields.quickLinks ?? []).filter((c) => c?.fields);
  const child = { rendering, page, params: {} };

  return (
    <div
      data-component="MandaiIntro"
      id={params?.RenderingIdentifier}
      className={cn('component mandai-intro w-full', params?.styles)}
    >
      <MandaiIntroText {...child} fields={{ heading: fields.heading, body: fields.body }} />
      {(isEditing || cards.length > 0 || Boolean(fields.carouselHeading?.value)) && (
        <MandaiWhatsNew {...child} fields={{ heading: fields.carouselHeading, cards }} />
      )}
      {(isEditing || quickLinks.length > 0) && (
        <MandaiQuickLinks {...child} fields={{ links: quickLinks }} />
      )}
    </div>
  );
};
