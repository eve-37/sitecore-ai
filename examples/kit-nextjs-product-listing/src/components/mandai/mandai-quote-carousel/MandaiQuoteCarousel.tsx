import type { JSX } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { QuoteCarousel } from '../shared/mandai-carousel.util';
import { fontInherit, hasValue, serif, type MandaiCardItem } from '../shared/mandai-shared.util';
import type { MandaiQuoteCarouselProps } from './mandai-quote-carousel.props';

/**
 * MandaiQuoteCarousel
 * mandai.com visitor quotes ("md-quote-carousel") on cream: one quote at a time in bold green
 * serif with the reviewer underneath, yellow arrows, looping. Centred in a 720px column from
 * 992px; left-aligned below, with the quote kept clear of the arrows.
 */

const Quote = ({ item, isEditing }: { item: MandaiCardItem; isEditing: boolean }): JSX.Element => {
  const f = item.fields ?? {};
  return (
    <figure className="m-0 min-[992px]:mx-auto min-[992px]:max-w-[720px] min-[992px]:text-center">
      {f.title && (isEditing || hasValue(f.title)) && (
        <Text
          tag="blockquote"
          field={f.title}
          className={cn(
            serif,
            'm-0 px-10 text-[26px] font-bold leading-[1.19] text-[#003400] min-[992px]:px-0'
          )}
        />
      )}
      {f.text && (isEditing || hasValue(f.text)) && (
        <Text
          tag="figcaption"
          field={f.text}
          className={cn(serif, 'mt-5 text-[18px] leading-[22px] text-[#202721]')}
        />
      )}
    </figure>
  );
};

export const Default = (props: MandaiQuoteCarouselProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiQuoteCarousel" />;

  const quotes = (fields.quotes ?? []).filter((q) => q?.fields);

  return (
    <section
      data-component="MandaiQuoteCarousel"
      id={params?.RenderingIdentifier}
      className={cn(
        'component mandai-quote-carousel w-full bg-[#faf5e9] py-10 min-[992px]:py-[60px]',
        fontInherit,
        params?.styles
      )}
    >
      {quotes.length > 0 ? (
        <QuoteCarousel label="Visitor reviews" isEditing={isEditing}>
          {quotes.map((q, i) => (
            <Quote key={q.id ?? i} item={q} isEditing={isEditing} />
          ))}
        </QuoteCarousel>
      ) : (
        isEditing && (
          <p className="is-empty-hint text-center">
            MandaiQuoteCarousel: pick MandaiCard items in the &quot;quotes&quot; field.
          </p>
        )
      )}
    </section>
  );
};
