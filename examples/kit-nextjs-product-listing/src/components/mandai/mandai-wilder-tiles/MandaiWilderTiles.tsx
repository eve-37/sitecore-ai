import type { JSX } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import {
  ChevronIcon,
  hasValue,
  linkHref,
  serif,
  type MandaiCardItem,
} from '../shared/mandai-shared.util';
import type { MandaiWilderTilesProps } from './mandai-wilder-tiles.props';

/**
 * MandaiWilderTiles
 * mandai.com "A Wilder World Awaits": section title + intro, then square image tiles
 * ("featuredlistingv2"): 4 across on desktop, 2 x 2 with titles only on mobile; the photo
 * zooms while the text is hovered.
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

export const Default = (props: MandaiWilderTilesProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiWilderTiles" />;

  const tiles = (fields.tiles ?? []).filter((p) => p?.fields);

  return (
    <section
      data-component="MandaiWilderTiles"
      id={params?.RenderingIdentifier}
      className={cn('component mandai-wilder-tiles w-full bg-[#faf4e6]', params?.styles)}
    >
      <div className="px-4 pb-11 pt-14 text-center md:pt-16">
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

      {tiles.length > 0 ? (
        <div className="grid grid-cols-2 px-2 lg:grid-cols-4 lg:px-0">
          {tiles.map((p, i) => (
            <Panel key={p.id ?? i} item={p} isEditing={isEditing} />
          ))}
        </div>
      ) : (
        isEditing && (
          <p className="is-empty-hint pb-8 text-center">
            MandaiWilderTiles: pick MandaiCard items in the &quot;tiles&quot; field.
          </p>
        )
      )}
    </section>
  );
};
