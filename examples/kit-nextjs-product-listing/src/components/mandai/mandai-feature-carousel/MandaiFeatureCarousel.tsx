import type { JSX } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { LoopCarousel } from '../shared/mandai-carousel.util';
import { MandaiRevealCard } from '../shared/mandai-card.util';
import { hasValue, serif } from '../shared/mandai-shared.util';
import type { MandaiFeatureCarouselProps } from './mandai-feature-carousel.props';

/**
 * MandaiFeatureCarousel
 * mandai.com "mandaifeaturecarousel" on cream, e.g. "A Wilder Way to Eat and Shop" and
 * "Meet our animal residents": green heading, optional description, then 2 cards (1 on mobile)
 * with faded neighbours and green arrows when there are more cards than fit. Card text slides
 * up on hover. An optional background image fills the section from the bottom, with extra
 * space under the carousel so the scenery shows.
 */
const FeatureCarousel = ({
  props,
  background,
}: {
  props: MandaiFeatureCarouselProps;
  background: string;
}): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiFeatureCarousel" />;

  const cards = (fields.cards ?? []).filter((c) => c?.fields);
  const hasBg = Boolean(fields.backgroundImage?.value?.src);
  const hasDescription = hasValue(fields.description);

  return (
    <section
      data-component="MandaiFeatureCarousel"
      id={params?.RenderingIdentifier}
      className={cn(
        'component mandai-feature-carousel relative w-full overflow-hidden pt-10 min-[992px]:pt-[60px]',
        background,
        hasBg ? 'pb-[150px] min-[992px]:pb-[250px]' : 'pb-10 min-[992px]:pb-[60px]',
        params?.styles
      )}
    >
      {(hasBg || (isEditing && fields.backgroundImage)) && (
        <ImageWrapper
          image={fields.backgroundImage}
          wrapperClass="absolute inset-0"
          className="h-full w-full object-cover object-bottom"
          sizes="100vw"
        />
      )}
      <div className="relative">
        {fields.heading && (isEditing || hasValue(fields.heading)) && (
          <Text
            tag="h2"
            field={fields.heading}
            className={cn(
              serif,
              'm-0 px-5 text-center text-[32px] font-bold leading-[1.3] text-[#003400] min-[992px]:text-[50px]'
            )}
          />
        )}
        {fields.description && (isEditing || hasDescription) && (
          <Text
            tag="p"
            field={fields.description}
            className={cn(
              serif,
              'mx-auto mb-0 mt-5 max-w-[1180px] px-5 text-center text-[20px] leading-6 text-[#202721]'
            )}
          />
        )}
        <div
          className={cn(
            'pb-5 md:pb-[50px]',
            hasDescription ? 'mt-8 min-[992px]:mt-10' : 'mt-3 min-[992px]:mt-5'
          )}
        >
          {cards.length === 0 ? (
            isEditing && (
              <p className="is-empty-hint text-center">
                MandaiFeatureCarousel: pick MandaiCard items in the &quot;cards&quot; field.
              </p>
            )
          ) : (
            <LoopCarousel
              label={fields.heading?.value || 'Carousel'}
              isEditing={isEditing}
              arrowClassName="text-[#003400] focus-visible:outline-[#003400]"
            >
              {cards.map((c, i) => (
                <MandaiRevealCard key={c.id ?? i} card={c} isEditing={isEditing} />
              ))}
            </LoopCarousel>
          )}
        </div>
      </div>
    </section>
  );
};

/** Paper background (#faf5e9), e.g. the homepage "A Wilder Way to Eat and Shop". */
export const Default = (props: MandaiFeatureCarouselProps): JSX.Element => (
  <FeatureCarousel props={props} background="bg-[#faf5e9]" />
);

/** Cream background (#fbebce), e.g. "What's Happening" on the Memberships page. */
export const Cream = (props: MandaiFeatureCarouselProps): JSX.Element => (
  <FeatureCarousel props={props} background="bg-[#fbebce]" />
);
