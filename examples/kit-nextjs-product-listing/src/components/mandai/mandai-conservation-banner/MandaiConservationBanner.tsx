import type { JSX } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import { fontInherit, hasValue, linkHref, pillButton, serif } from '../shared/mandai-shared.util';
import type { MandaiConservationBannerProps } from './mandai-conservation-banner.props';

/**
 * MandaiConservationBanner
 * The illustrated jungle banner above mandai.com's footer ("short masthead" in the footer
 * fragment): a full-width background (wide image from 992px, tall image below), with a centred
 * yellow heading, a badge, cream text and a yellow "Learn More" button. No hover except the
 * button's lighter yellow.
 */
export const Default = (props: MandaiConservationBannerProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiConservationBanner" />;

  const href = linkHref(fields.link);
  const hasMobile = Boolean(fields.mobileImage?.value?.src);

  return (
    <section
      data-component="MandaiConservationBanner"
      id={params?.RenderingIdentifier}
      className={cn(
        'component mandai-conservation-banner relative w-full overflow-hidden bg-[#1d3d1d]',
        'h-[667px] md:h-[700px]',
        fontInherit,
        params?.styles
      )}
    >
      <ImageWrapper
        image={fields.image}
        wrapperClass={cn('absolute inset-0', hasMobile && 'hidden min-[992px]:block')}
        className="h-full w-full object-cover"
        sizes="100vw"
      />
      {(hasMobile || isEditing) && (
        <ImageWrapper
          image={fields.mobileImage}
          wrapperClass="absolute inset-0 min-[992px]:hidden"
          className="h-full w-full object-cover object-top"
          sizes="100vw"
        />
      )}
      <div className="relative mx-auto flex w-[calc(100%-52px)] max-w-[550px] flex-col items-center pt-[53px] text-center min-[992px]:pt-[105px]">
        {fields.heading && (isEditing || hasValue(fields.heading)) && (
          <Text
            tag="h2"
            field={fields.heading}
            className={cn(
              serif,
              'm-0 text-[32px] font-bold leading-10 text-[#fc0] min-[992px]:text-[50px] min-[992px]:leading-[60px]'
            )}
          />
        )}
        {(isEditing || fields.badge?.value?.src) && (
          <ImageWrapper
            image={fields.badge}
            wrapperClass="mt-[10px] w-[250px]"
            className="h-auto w-full"
            sizes="250px"
          />
        )}
        {fields.text && (isEditing || hasValue(fields.text)) && (
          <Text
            tag="p"
            field={fields.text}
            className={cn(serif, 'mb-0 mt-5 text-[20px] font-bold leading-6 text-[#fbebce]')}
          />
        )}
        {fields.link && (isEditing || href) && (
          <div className="mt-5">
            {isEditing ? (
              <CompatibleLink field={fields.link} className={pillButton} />
            ) : (
              <a
                href={href}
                target={fields.link.value?.target || undefined}
                className={cn(pillButton, 'min-w-[190px]')}
              >
                {fields.link.value?.text || 'Learn More'}
              </a>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
