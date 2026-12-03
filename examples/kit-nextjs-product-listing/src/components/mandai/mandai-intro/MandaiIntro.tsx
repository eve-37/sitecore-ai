import type { JSX } from 'react';
import { RichText, Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import { MandaiCarousel } from '../shared/mandai-carousel.util';
import { MandaiImageCard } from '../shared/mandai-card.util';
import {
  CircleArrow,
  hasValue,
  linkHref,
  serif,
  type MandaiCardItem,
} from '../shared/mandai-shared.util';
import type { MandaiIntroProps } from './mandai-intro.props';

/**
 * MandaiIntro
 * mandai.com homepage block under the masthead: centred heading and intro copy on cream,
 * a dark-green "What's New" card carousel, then three ticket/membership links.
 */

const QuickLink = ({
  item,
  isEditing,
}: {
  item: MandaiCardItem;
  isEditing: boolean;
}): JSX.Element => {
  const f = item.fields ?? {};
  const href = linkHref(f.link);
  const title = f.title && (isEditing || hasValue(f.title)) && (
    <span className="flex items-start justify-between gap-4">
      <Text
        tag="span"
        field={f.title}
        className={cn(
          serif,
          'text-[1.5rem] font-bold leading-tight text-[#003400] underline-offset-4 group-hover:underline md:text-[1.625rem]'
        )}
      />
      <CircleArrow className="mt-1" />
    </span>
  );

  return (
    <div className="flex flex-col gap-3">
      {href && !isEditing ? (
        <a
          href={href}
          className="group block rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#003400]"
        >
          {title}
        </a>
      ) : (
        title
      )}
      {f.text && (isEditing || hasValue(f.text)) && (
        <Text
          tag="p"
          field={f.text}
          className={cn(
            serif,
            'm-0 text-[1.125rem] leading-[1.45] text-[#202721] md:text-[1.25rem]'
          )}
        />
      )}
      {isEditing && f.link && (
        <span className="text-xs text-[#202721]">
          Link: <CompatibleLink field={f.link} />
        </span>
      )}
    </div>
  );
};

export const Default = (props: MandaiIntroProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiIntro" />;

  const cards = (fields.cards ?? []).filter((c) => c?.fields);
  const quickLinks = (fields.quickLinks ?? []).filter((c) => c?.fields);

  return (
    <section
      data-component="MandaiIntro"
      id={params?.RenderingIdentifier}
      className={cn('component mandai-intro w-full', params?.styles)}
    >
      {/* Heading + intro copy */}
      <div className="bg-[#fbebce] px-4 py-14 text-center md:py-16">
        {fields.heading && (isEditing || hasValue(fields.heading)) && (
          <Text
            tag="h2"
            field={fields.heading}
            className={cn(
              serif,
              'm-0 mx-auto max-w-[900px] text-[2.25rem] font-bold leading-[1.15] text-[#003400] md:text-[3.125rem]'
            )}
          />
        )}
        {fields.body && (isEditing || hasValue(fields.body)) && (
          <RichText
            field={fields.body}
            className={cn(
              serif,
              'mx-auto mt-10 max-w-[560px] text-[1.125rem] leading-[1.35] text-[#202721] md:mt-14 md:text-[1.25rem]',
              '[&_p]:m-0 [&_p+p]:mt-4'
            )}
          />
        )}
      </div>

      {/* What's New */}
      {(isEditing || cards.length > 0 || hasValue(fields.carouselHeading)) && (
        <div className="bg-[#003400] pb-16 pt-14 md:pb-24 md:pt-16">
          {fields.carouselHeading && (isEditing || hasValue(fields.carouselHeading)) && (
            <Text
              tag="h2"
              field={fields.carouselHeading}
              className={cn(
                serif,
                'm-0 mb-8 px-4 text-center text-[2.25rem] font-bold leading-tight text-[#fc0] md:mb-10 md:text-[3.125rem]'
              )}
            />
          )}
          {cards.length === 0 ? (
            isEditing && (
              <p className="is-empty-hint text-center text-[#fbebce]">
                MandaiIntro: pick MandaiCard items in the &quot;cards&quot; field.
              </p>
            )
          ) : (
            <MandaiCarousel
              label={fields.carouselHeading?.value || "What's New"}
              isEditing={isEditing}
              className={isEditing ? 'px-4' : undefined}
              trackClassName="px-[max(1rem,calc((100%-958px)/2))] scroll-px-[max(1rem,calc((100%-958px)/2))] gap-[36px]"
              slideClassName={isEditing ? 'w-[min(85vw,460px)]' : 'w-[min(85vw,460px)]'}
            >
              {cards.map((c, i) => (
                <MandaiImageCard key={c.id ?? i} card={c} isEditing={isEditing} />
              ))}
            </MandaiCarousel>
          )}
        </div>
      )}

      {/* Ticket / membership links */}
      {(isEditing || quickLinks.length > 0) && (
        <div className="bg-[#fbebce] px-4 py-14 md:py-20">
          {quickLinks.length === 0 ? (
            <p className="is-empty-hint text-center text-[#202721]">
              MandaiIntro: pick MandaiCard items in the &quot;quickLinks&quot; field.
            </p>
          ) : (
            <div className="mx-auto grid max-w-[1080px] grid-cols-1 gap-10 md:grid-cols-3 md:gap-11">
              {quickLinks.map((q, i) => (
                <QuickLink key={q.id ?? i} item={q} isEditing={isEditing} />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
