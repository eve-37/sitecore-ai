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
  serif,
  type MandaiCardItem,
} from '../shared/mandai-shared.util';
import type { MandaiAwardsProps } from './mandai-awards.props';

/**
 * MandaiAwards
 * The row of award logos under the Visitor Guide on mandai.com ("columncontrol" of images on
 * cream): 150px logos with a centred caption, 4 across from 992px, 2 across below. No hover.
 */

const Award = ({ item, isEditing }: { item: MandaiCardItem; isEditing: boolean }): JSX.Element => {
  const f = item.fields ?? {};
  const href = linkHref(f.link);
  const logo = (
    <ImageWrapper
      image={f.image}
      wrapperClass="mx-auto h-[150px] w-[150px]"
      className="h-full w-full object-contain"
      sizes="150px"
    />
  );
  return (
    <div className="px-[10px] pb-[50px] pt-[50px] text-center min-[992px]:px-[18px] min-[992px]:pb-[53px] min-[992px]:pt-[53px]">
      {href && !isEditing ? (
        <a href={href} target={f.link?.value?.target || undefined} className="block">
          {logo}
        </a>
      ) : (
        logo
      )}
      {f.title && (isEditing || hasValue(f.title)) && (
        <Text
          tag="p"
          field={f.title}
          className={cn(serif, 'mb-0 mt-[15px] text-base leading-6 text-[#333]')}
        />
      )}
      {isEditing && f.link && (
        <span className="mt-1 block text-xs">
          Link: <CompatibleLink field={f.link} />
        </span>
      )}
    </div>
  );
};

export const Default = (props: MandaiAwardsProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiAwards" />;

  const items = (fields.items ?? []).filter((i) => i?.fields);

  return (
    <section
      data-component="MandaiAwards"
      id={params?.RenderingIdentifier}
      className={cn(
        'component mandai-awards w-full bg-[#fbebce] pb-[15px]',
        fontInherit,
        params?.styles
      )}
    >
      {items.length > 0 ? (
        <div className="mx-auto grid w-[calc(100%-20px)] max-w-[1200px] grid-cols-2 gap-y-[15px] md:w-[calc(100%-48px)] min-[992px]:w-[calc(100%-64px)] min-[992px]:grid-cols-4 min-[992px]:gap-y-0">
          {items.map((it, i) => (
            <Award key={it.id ?? i} item={it} isEditing={isEditing} />
          ))}
        </div>
      ) : (
        isEditing && (
          <p className="is-empty-hint py-10 text-center">
            MandaiAwards: pick MandaiCard items in the &quot;items&quot; field.
          </p>
        )
      )}
    </section>
  );
};
