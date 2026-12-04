import type { JSX } from 'react';
import { RichText, Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import {
  ArrowLinkContent,
  fontInherit,
  hasValue,
  linkHref,
  pillButton,
  serif,
  type MandaiTeaserItem,
} from '../shared/mandai-shared.util';
import type { MandaiItinerariesProps } from './mandai-itineraries.props';

/**
 * MandaiItineraries
 * mandai.com "Too Wild To Miss Itineraries" (sectiontitle + richtext + "mandaicffourcollisting"):
 * heading and intro on cream, then white rounded cards (4 across from 992px, stacked below),
 * each with a 3:2 photo, title, text and an "Explore More" arrow link, and a yellow "See More"
 * button. Only the arrow links react to hover.
 */

const ItineraryCard = ({
  item,
  isEditing,
}: {
  item: MandaiTeaserItem;
  isEditing: boolean;
}): JSX.Element => {
  const f = item.fields ?? {};
  const href = linkHref(f.link);
  return (
    <article className="overflow-hidden rounded-[20px] bg-white">
      <ImageWrapper
        image={f.image}
        wrapperClass="relative aspect-[3/2] w-full overflow-hidden rounded-t-[20px] bg-[#e8dcc0]"
        className="absolute inset-0 h-full w-full object-cover"
        sizes="(min-width: 992px) 270px, 90vw"
      />
      <div className="px-[17px] pb-[17px] pt-4">
        {f.title && (isEditing || hasValue(f.title)) && (
          <Text
            tag="h3"
            field={f.title}
            className={cn(serif, 'm-0 text-[26px] font-bold leading-[1.19] text-[#003400]')}
          />
        )}
        {f.body && (isEditing || hasValue(f.body)) && (
          <RichText
            field={f.body}
            className={cn(
              serif,
              'mt-5 text-base leading-[1.3] text-[#202721] [&_p]:m-0 [&_p+p]:mt-[14px]'
            )}
          />
        )}
        {isEditing
          ? f.link && (
              <div className="mt-4 text-xs">
                Link: <CompatibleLink field={f.link} />
              </div>
            )
          : href && (
              <a
                href={href}
                target={f.link?.value?.target || undefined}
                className="group/arrow mt-4 inline-block rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#003400]"
              >
                <ArrowLinkContent text={f.link?.value?.text || 'Explore More'} />
              </a>
            )}
      </div>
    </article>
  );
};

export const Default = (props: MandaiItinerariesProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiItineraries" />;

  const items = (fields.items ?? []).filter((i) => i?.fields);
  const moreHref = linkHref(fields.moreLink);

  return (
    <section
      data-component="MandaiItineraries"
      id={params?.RenderingIdentifier}
      className={cn(
        'component mandai-itineraries w-full bg-[#fbebce] pb-10 pt-5 min-[992px]:pb-[60px] min-[992px]:pt-[43px]',
        fontInherit,
        params?.styles
      )}
    >
      <div className="mx-auto w-[calc(100%-40px)] max-w-[980px] text-center">
        {fields.heading && (isEditing || hasValue(fields.heading)) && (
          <Text
            tag="h2"
            field={fields.heading}
            className={cn(
              serif,
              'm-0 text-[32px] font-bold leading-10 text-[#003400] min-[992px]:text-[50px] min-[992px]:leading-[60px]'
            )}
          />
        )}
        {fields.intro && (isEditing || hasValue(fields.intro)) && (
          <RichText
            field={fields.intro}
            className={cn(
              serif,
              'mt-10 text-[20px] leading-[26px] text-[#202721] [text-wrap:balance] min-[992px]:mt-[63px] [&_p]:m-0'
            )}
          />
        )}
      </div>

      {items.length > 0 ? (
        <div className="mx-auto mt-[35px] grid w-[calc(100%-40px)] max-w-[1164px] grid-cols-1 gap-5 md:w-[calc(100%-68px)] min-[992px]:w-[calc(100%-120px)] min-[992px]:grid-cols-4 min-[992px]:gap-9">
          {items.map((it, i) => (
            <ItineraryCard key={it.id ?? i} item={it} isEditing={isEditing} />
          ))}
        </div>
      ) : (
        isEditing && (
          <p className="is-empty-hint mt-8 text-center">
            MandaiItineraries: pick MandaiTeaser items in the &quot;items&quot; field.
          </p>
        )
      )}

      {fields.moreLink && (isEditing || moreHref) && (
        <div className="mt-10 text-center">
          {isEditing ? (
            <CompatibleLink field={fields.moreLink} className={pillButton} />
          ) : (
            <a
              href={moreHref}
              target={fields.moreLink.value?.target || undefined}
              className={cn(pillButton, 'min-w-[190px]')}
            >
              {fields.moreLink.value?.text || 'See More'}
            </a>
          )}
        </div>
      )}
    </section>
  );
};
