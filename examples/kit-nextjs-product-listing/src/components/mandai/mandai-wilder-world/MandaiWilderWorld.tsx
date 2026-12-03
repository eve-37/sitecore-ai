import type { JSX } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import { MandaiCarousel } from '../shared/mandai-carousel.util';
import { MandaiImageCard } from '../shared/mandai-card.util';
import {
  ChevronIcon,
  CircleArrow,
  hasValue,
  linkHref,
  serif,
  type MandaiCardItem,
} from '../shared/mandai-shared.util';
import type { MandaiWilderWorldProps } from './mandai-wilder-world.props';

/**
 * MandaiWilderWorld
 * "A Wilder World Awaits" on mandai.com: heading + intro, a row of full-bleed image panels
 * (title, chevron and blurb over a dark gradient; the text lifts on hover), then the
 * "Mandai-Exclusive Experiences" carousel led by a dark-green "View All" card.
 */

const Panel = ({ item, isEditing }: { item: MandaiCardItem; isEditing: boolean }): JSX.Element => {
  const f = item.fields ?? {};
  const href = linkHref(f.link);
  const inner = (
    <>
      <ImageWrapper
        image={f.image}
        wrapperClass="absolute inset-0"
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_35%,rgba(0,0,0,0.8)_100%)]"
      />
      <div className="absolute inset-x-0 bottom-0 p-5 pb-8 transition-transform duration-300 group-hover:-translate-y-6 group-focus-visible:-translate-y-6 motion-reduce:transition-none">
        {f.title && (isEditing || hasValue(f.title)) && (
          <span className="flex items-center gap-1.5 text-white">
            <Text
              tag="h3"
              field={f.title}
              className={cn(serif, 'm-0 text-[1.375rem] font-bold leading-tight')}
            />
            <ChevronIcon className="h-5 w-5" strokeWidth={2.5} />
          </span>
        )}
        {f.text && (isEditing || hasValue(f.text)) && (
          <Text
            tag="p"
            field={f.text}
            className={cn(
              serif,
              'mb-0 mt-2 text-base leading-[1.55] text-white md:text-[1.0625rem]'
            )}
          />
        )}
        {isEditing && f.link && (
          <span className="mt-2 inline-block rounded bg-white/[85%] px-2 py-1 text-xs text-black">
            Link: <CompatibleLink field={f.link} />
          </span>
        )}
      </div>
    </>
  );
  const shell =
    'group relative block h-[300px] overflow-hidden bg-[#1d3d1d] sm:h-[330px] focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-[#fc0]';
  return href && !isEditing ? (
    <a href={href} className={shell}>
      {inner}
    </a>
  ) : (
    <div className={shell}>{inner}</div>
  );
};

const ViewAllCard = ({
  fields,
  isEditing,
}: {
  fields: MandaiWilderWorldProps['fields'];
  isEditing: boolean;
}): JSX.Element | null => {
  const show = isEditing || hasValue(fields.viewAllTitle) || hasValue(fields.viewAllText);
  if (!show) return null;
  const href = linkHref(fields.viewAllLink);
  const content = (
    <>
      {fields.viewAllTitle && (
        <span className="flex items-start justify-between gap-4">
          <Text
            tag="h3"
            field={fields.viewAllTitle}
            className={cn(
              serif,
              'm-0 text-[1.5rem] font-bold leading-tight text-[#fbebce] group-hover:underline md:text-[1.625rem]'
            )}
          />
          <CircleArrow tone="yellow" className="mt-0.5" />
        </span>
      )}
      {fields.viewAllText && (
        <Text
          tag="p"
          field={fields.viewAllText}
          className={cn(
            serif,
            'mb-0 mt-3 text-base leading-[1.5] text-[#fbebce] md:text-[1.0625rem]'
          )}
        />
      )}
      {isEditing && fields.viewAllLink && (
        <span className="mt-3 inline-block rounded bg-white/[85%] px-2 py-1 text-xs text-black">
          Link: <CompatibleLink field={fields.viewAllLink} />
        </span>
      )}
    </>
  );
  const shell =
    'group block w-full rounded-[20px] bg-[#003400] p-6 pb-9 lg:w-[370px] lg:shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#003400]';
  return href && !isEditing ? (
    <a href={href} className={shell}>
      {content}
    </a>
  ) : (
    <div className={shell}>{content}</div>
  );
};

export const Default = (props: MandaiWilderWorldProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiWilderWorld" />;

  const panels = (fields.panels ?? []).filter((p) => p?.fields);
  const experiences = (fields.experiences ?? []).filter((p) => p?.fields);
  const showExperiences =
    isEditing ||
    experiences.length > 0 ||
    hasValue(fields.experiencesHeading) ||
    hasValue(fields.viewAllTitle);

  return (
    <section
      data-component="MandaiWilderWorld"
      id={params?.RenderingIdentifier}
      className={cn('component mandai-wilder-world w-full', params?.styles)}
    >
      <div className="bg-[#faf4e6] px-4 pb-11 pt-14 text-center md:pt-16">
        {fields.heading && (isEditing || hasValue(fields.heading)) && (
          <Text
            tag="h2"
            field={fields.heading}
            className={cn(
              serif,
              'm-0 text-[2.25rem] font-bold leading-[1.15] text-[#003400] md:text-[3.125rem]'
            )}
          />
        )}
        {fields.intro && (isEditing || hasValue(fields.intro)) && (
          <Text
            tag="p"
            field={fields.intro}
            className={cn(
              serif,
              'mx-auto mb-0 mt-8 max-w-[760px] text-[1.125rem] leading-snug text-[#202721] md:mt-14 md:text-[1.25rem]'
            )}
          />
        )}
      </div>

      {panels.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {panels.map((p, i) => (
            <Panel key={p.id ?? i} item={p} isEditing={isEditing} />
          ))}
        </div>
      ) : (
        isEditing && (
          <p className="is-empty-hint bg-[#faf4e6] pb-8 text-center">
            MandaiWilderWorld: pick MandaiCard items in the &quot;panels&quot; field.
          </p>
        )
      )}

      {showExperiences && (
        <div className="bg-[#fbebce] px-4 pb-16 pt-14 md:pb-24 md:pt-20">
          {fields.experiencesHeading && (isEditing || hasValue(fields.experiencesHeading)) && (
            <Text
              tag="h2"
              field={fields.experiencesHeading}
              className={cn(
                serif,
                'm-0 mb-10 text-center text-[2.25rem] font-bold leading-[1.15] text-[#003400] md:mb-14 md:text-[3.125rem]'
              )}
            />
          )}
          <div className="mx-auto flex max-w-[1150px] flex-col gap-6 lg:flex-row lg:items-start">
            <ViewAllCard fields={fields} isEditing={isEditing} />
            <div className="min-w-0 flex-1">
              {experiences.length === 0 ? (
                isEditing && (
                  <p className="is-empty-hint text-center">
                    MandaiWilderWorld: pick MandaiCard items in the &quot;experiences&quot; field.
                  </p>
                )
              ) : (
                <MandaiCarousel
                  label={fields.experiencesHeading?.value || 'Experiences'}
                  isEditing={isEditing}
                  arrows="below"
                  trackClassName="gap-5"
                  slideClassName="w-[min(80vw,420px)]"
                >
                  {experiences.map((c, i) => (
                    <MandaiImageCard
                      key={c.id ?? i}
                      card={c}
                      isEditing={isEditing}
                      sizes="(min-width: 768px) 420px, 80vw"
                    />
                  ))}
                </MandaiCarousel>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
