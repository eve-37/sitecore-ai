import type { JSX } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { LoopCarousel } from '../shared/mandai-carousel.util';
import { MandaiImageCard } from '../shared/mandai-card.util';
import { hasValue, serif } from '../shared/mandai-shared.util';
import type { MandaiWhatsNewProps } from './mandai-whats-new.props';

/**
 * MandaiWhatsNew
 * mandai.com "What's New" ("mandaifeaturecarousel"): yellow heading on dark green, a looping
 * carousel with 2 cards (1 on mobile) and faded neighbours.
 */
export const Default = (props: MandaiWhatsNewProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiWhatsNew" />;

  const cards = (fields.cards ?? []).filter((c) => c?.fields);

  return (
    <section
      data-component="MandaiWhatsNew"
      id={params?.RenderingIdentifier}
      className={cn(
        'component mandai-whats-new w-full overflow-hidden bg-[#003400] pb-16 pt-14 md:pb-24 md:pt-16',
        params?.styles
      )}
    >
      {fields.heading && (isEditing || hasValue(fields.heading)) && (
        <Text
          tag="h2"
          field={fields.heading}
          className={cn(
            serif,
            'm-0 mb-8 px-4 text-center text-[2.25rem] font-bold leading-tight text-[#fc0] md:mb-[36px] md:text-[3.125rem]'
          )}
        />
      )}
      {cards.length === 0 ? (
        isEditing && (
          <p className="is-empty-hint text-center text-[#fbebce]">
            MandaiWhatsNew: pick MandaiCard items in the &quot;cards&quot; field.
          </p>
        )
      ) : (
        <LoopCarousel label={fields.heading?.value || "What's New"} isEditing={isEditing}>
          {cards.map((c, i) => (
            <MandaiImageCard
              key={c.id ?? i}
              card={c}
              isEditing={isEditing}
              sizes="(min-width: 768px) 560px, 80vw"
            />
          ))}
        </LoopCarousel>
      )}
    </section>
  );
};
