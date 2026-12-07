import type { JSX } from 'react';
import { RichText, Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import { fontInherit, hasValue, linkHref, pillButton, serif } from '../shared/mandai-shared.util';
import type { MandaiImageTextSplitProps } from './mandai-image-text-split.props';

/**
 * MandaiImageTextSplit
 * mandai.com "onecolunmcontent" block on cream (e.g. "Membership Gift Voucher"): a rounded image
 * on the left, title, copy and a yellow button on the right; stacked on mobile.
 */
export const Default = (props: MandaiImageTextSplitProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiImageTextSplit" />;

  const href = linkHref(fields.link);

  return (
    <div
      data-component="MandaiImageTextSplit"
      id={params?.RenderingIdentifier}
      className={cn(
        'component mandai-image-text-split w-full bg-[#faf5e9] pb-14',
        fontInherit,
        params?.styles
      )}
    >
      <div className="bg-[#fbebce] pb-8 pt-10 min-[992px]:pt-8">
        <div className="mx-auto flex flex-col gap-10 min-[992px]:max-w-[1000px] min-[992px]:flex-row min-[992px]:gap-0">
          <div className="px-[10px] min-[992px]:w-1/2 min-[992px]:px-[18px]">
            <ImageWrapper
              image={fields.image}
              wrapperClass="w-full min-[992px]:ml-[30px] min-[992px]:mt-[11px] min-[992px]:w-[395px]"
              className="block h-auto w-full rounded-[20px]"
              sizes="(min-width: 992px) 395px, 95vw"
            />
          </div>
          <div className="px-5 min-[992px]:mt-[11px] min-[992px]:w-1/2 min-[992px]:px-[18px]">
            {fields.heading && (isEditing || hasValue(fields.heading)) && (
              <Text
                tag="h3"
                field={fields.heading}
                className={cn(
                  serif,
                  'm-0 mb-[10px] pb-[14px] text-[26px] font-bold leading-[30px] text-[#003400]'
                )}
              />
            )}
            {fields.text && (isEditing || hasValue(fields.text)) && (
              <RichText
                field={fields.text}
                className={cn(
                  serif,
                  'text-[18px] leading-[26px] text-[#202721] min-[992px]:text-[20px]',
                  '[&_p]:mb-[25px] [&_p]:mt-0 [&_a]:text-[#003400] [&_a]:underline'
                )}
              />
            )}
            {isEditing
              ? fields.link && (
                  <div className="mt-4 text-xs">
                    Button: <CompatibleLink field={fields.link} />
                  </div>
                )
              : href && (
                  <a
                    href={href}
                    target={fields.link?.value?.target || undefined}
                    rel={
                      fields.link?.value?.target === '_blank' ? 'noopener noreferrer' : undefined
                    }
                    className={cn(
                      pillButton,
                      'mb-5 min-h-[46px] w-full min-w-[143px] px-5 py-[12.5px] leading-[21px] min-[992px]:w-auto'
                    )}
                  >
                    {fields.link?.value?.text}
                  </a>
                )}
          </div>
        </div>
      </div>
    </div>
  );
};
