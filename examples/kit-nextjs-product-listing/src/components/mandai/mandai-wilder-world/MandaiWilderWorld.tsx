import type { JSX } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import { FocusCarousel } from '../shared/mandai-carousel.util';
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
 * "A Wilder World Awaits" on mandai.com: heading + intro, square image tiles (4 across on
 * desktop, 2 x 2 with titles only on mobile; the photo zooms while the text is hovered), then
 * the "Mandai-Exclusive Experiences" looping carousel (current card full size, the next ones at
 * 69% and half opacity) led by a dark-green "View All" card.
 */

/*
 * As on mandai.com: the photo zooms to 125% (0.3s ease-in) only while the cursor is over the
 * title or text. Hovering the photo itself, keyboard focus and touch screens do not zoom.
 */
const zoomImage = cn(
  'h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[ease-in]',
  '[@media(hover:hover)]:[.mandai-wilder-panel:has(.mandai-wilder-text:hover)_&]:scale-[1.25]'
);

const Panel = ({ item, isEditing }: { item: MandaiCardItem; isEditing: boolean }): JSX.Element => {
  const f = item.fields ?? {};
  const href = linkHref(f.link);
  const inner = (
    <>
      <ImageWrapper
        image={f.image}
        wrapperClass="absolute inset-0"
        className={zoomImage}
        sizes="(min-width: 1024px) 25vw, 50vw"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_61%,rgba(0,0,0,1)_100%)]"
      />
      <div className="mandai-wilder-text absolute inset-x-0 bottom-0 px-[10px] pb-[14px] md:pb-5 md:pl-[23px] md:pr-[26px]">
        {f.title && (isEditing || hasValue(f.title)) && (
          <span className="flex items-center gap-1 text-white">
            <Text
              tag="h3"
              field={f.title}
              className={cn(serif, 'm-0 text-[16px] font-bold leading-tight md:text-[21px]')}
            />
            <ChevronIcon className="h-4 w-4 md:h-5 md:w-5" strokeWidth={2.5} />
          </span>
        )}
        {f.text && (isEditing || hasValue(f.text)) && (
          <Text
            tag="p"
            field={f.text}
            className={cn(
              serif,
              'mb-0 mt-2 text-[16px] leading-[1.3] text-white xl:text-[20px]',
              isEditing ? 'block' : 'hidden md:block'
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
    'mandai-wilder-panel relative block aspect-square overflow-hidden bg-[#1d3d1d] focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-[#fc0]';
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
              'm-0 text-[1.5rem] font-bold leading-tight text-[#fbebce] md:text-[26px]'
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
    'group relative z-10 block w-full rounded-[20px] bg-[#003400] p-5 pb-8 lg:w-[380px] lg:shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#003400]';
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
        <div className="grid grid-cols-2 bg-[#faf4e6] px-2 lg:grid-cols-4 lg:px-0">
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
        <div className="overflow-hidden bg-[#fbebce] pb-16 pt-14 md:pb-24 md:pt-20">
          {fields.experiencesHeading && (isEditing || hasValue(fields.experiencesHeading)) && (
            <Text
              tag="h2"
              field={fields.experiencesHeading}
              className={cn(
                serif,
                'm-0 mb-10 px-4 text-center text-[2.25rem] font-bold leading-[1.15] text-[#003400] md:mb-14 md:text-[3.125rem]'
              )}
            />
          )}
          <div className="mx-auto flex w-[calc(100%-40px)] max-w-[1180px] flex-col gap-5 md:w-[calc(100%-68px)] lg:w-[calc(100%-100px)] lg:flex-row lg:items-start">
            <ViewAllCard fields={fields} isEditing={isEditing} />
            <div className="min-w-0 flex-1">
              {experiences.length === 0 ? (
                isEditing && (
                  <p className="is-empty-hint text-center">
                    MandaiWilderWorld: pick MandaiCard items in the &quot;experiences&quot; field.
                  </p>
                )
              ) : (
                <FocusCarousel
                  label={fields.experiencesHeading?.value || 'Experiences'}
                  isEditing={isEditing}
                >
                  {experiences.map((c, i) => (
                    <MandaiImageCard
                      key={c.id ?? i}
                      card={c}
                      isEditing={isEditing}
                      sizes="(min-width: 1024px) 470px, 85vw"
                    />
                  ))}
                </FocusCarousel>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
