import type { JSX } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import {
  fontInherit,
  hasValue,
  linkHref,
  MaskIcon,
  serif,
  type MandaiCardItem,
} from '../shared/mandai-shared.util';
import type { MandaiSocialGridProps } from './mandai-social-grid.props';

/**
 * MandaiSocialGrid
 * mandai.com "Share your moments with us" ("mandaisocialcontentgrid"): square photo tiles with
 * the poster's handle at the bottom left, linking to the post in a new tab. From 992px a 4 x 2
 * grid with the dark title tile in the second row's first cell (7 photos); below, a 2 x 2 grid
 * with the title tile first and the first 3 photos. No hover effect.
 */

const Post = ({
  item,
  index,
  icon,
  isEditing,
}: {
  item: MandaiCardItem;
  index: number;
  icon?: string;
  isEditing: boolean;
}): JSX.Element => {
  const f = item.fields ?? {};
  const href = linkHref(f.link);
  const inner = (
    <>
      <ImageWrapper
        image={f.image}
        wrapperClass="absolute inset-0"
        className="h-full w-full object-cover"
        sizes="(min-width: 992px) 25vw, 50vw"
      />
      <span className="absolute bottom-[10px] left-[10px] right-[10px] flex items-center gap-2 text-white min-[992px]:bottom-6 min-[992px]:left-6 min-[992px]:right-6 min-[992px]:gap-[13px]">
        {icon && (
          <MaskIcon
            src={icon}
            className="h-4 w-4 shrink-0 min-[992px]:h-[35px] min-[992px]:w-[31px]"
          />
        )}
        {f.title && (isEditing || hasValue(f.title)) && (
          <Text
            tag="span"
            field={f.title}
            className={cn(
              serif,
              'truncate text-[14px] font-bold leading-[19px] [text-shadow:0_0_6px_rgba(0,0,0,0.35)] min-[992px]:text-[18px] min-[992px]:leading-[22px]'
            )}
          />
        )}
      </span>
      {isEditing && f.link && (
        <span className="absolute right-2 top-2 rounded bg-white/[85%] px-2 py-1 text-xs text-black">
          Link: <CompatibleLink field={f.link} />
        </span>
      )}
    </>
  );
  const shell = cn(
    'relative block aspect-square overflow-hidden bg-[#1d3d1d]',
    'focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-[#fc0]',
    // Mobile and tablet show only the first 3 photos.
    index >= 3 && !isEditing && 'hidden min-[992px]:block'
  );
  return href && !isEditing ? (
    <a
      href={href}
      target={f.link?.value?.target || '_blank'}
      rel="noopener noreferrer"
      className={shell}
    >
      {inner}
    </a>
  ) : (
    <div className={shell}>{inner}</div>
  );
};

export const Default = (props: MandaiSocialGridProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiSocialGrid" />;

  const posts = (fields.posts ?? []).filter((p) => p?.fields).slice(0, isEditing ? undefined : 7);
  const icon = fields.postIcon?.value?.src;

  return (
    <section
      data-component="MandaiSocialGrid"
      id={params?.RenderingIdentifier}
      className={cn(
        'component mandai-social-grid w-full bg-[#202721]',
        fontInherit,
        params?.styles
      )}
    >
      <div className="grid grid-cols-2 min-[992px]:grid-cols-4">
        <div className="flex aspect-square items-center p-5 min-[992px]:col-start-1 min-[992px]:row-start-2 min-[992px]:px-6 min-[1200px]:pl-12 min-[1200px]:pr-[60px]">
          {fields.heading && (isEditing || hasValue(fields.heading)) && (
            <Text
              tag="h2"
              field={fields.heading}
              className={cn(
                serif,
                'm-0 text-[20px] font-bold leading-[26px] text-[#fbebce] min-[1200px]:text-[30px] min-[1200px]:leading-[35px]'
              )}
            />
          )}
        </div>
        {posts.map((p, i) => (
          <Post key={p.id ?? i} item={p} index={i} icon={icon} isEditing={isEditing} />
        ))}
      </div>
      {isEditing && (
        <div className="flex items-center gap-3 bg-[#202721] p-3 text-xs text-[#fbebce]">
          Handle icon:
          <ImageWrapper
            image={fields.postIcon}
            wrapperClass="h-6 w-6"
            className="h-full w-full object-contain"
            sizes="24px"
          />
          {posts.length === 0 && 'Pick MandaiCard items in the "posts" field.'}
        </div>
      )}
    </section>
  );
};
