import type { JSX } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import { caps, sans, serif } from '../shared/patina-shared.util';
import type { PatinaTextImageProps } from './patina-text-image.props';

/**
 * PatinaTextImage
 * Square image beside a title, short text and a "›" link (Our Brand: Art Residency,
 * Patina Hotels & Resorts). Optional centred section heading above, optional logo
 * laid over the image.
 *
 * Variants:
 * - Default    -> image left, text right
 * - ImageRight -> text left, image right
 */

const ChevronRight = (): JSX.Element => (
  <svg aria-hidden="true" viewBox="0 0 8 12" className="h-2.5 w-2 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="1.25">
    <path d="M1.5 1l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PatinaTextImageBase = ({ props, imageRight }: { props: PatinaTextImageProps; imageRight: boolean }): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) {
    return <NoDataFallback componentName="PatinaTextImage" />;
  }

  const { sectionHeading, title, body, ctaLink, image, overlayLogo } = fields;
  const show = (f?: { value?: unknown }) => Boolean(f) && (isEditing || Boolean(f?.value));
  const showCta = Boolean(ctaLink) && (isEditing || Boolean(ctaLink?.value?.href));
  const showLogo = Boolean(overlayLogo) && (isEditing || Boolean(overlayLogo?.value?.src));

  return (
    <section
      data-component="PatinaTextImage"
      data-variant={imageRight ? 'image-right' : 'default'}
      id={params?.RenderingIdentifier}
      className={cn('component patina-text-image w-full bg-white py-16 text-[#333] sm:py-20', params?.styles)}
    >
      {show(sectionHeading) && sectionHeading && (
        <Text
          tag="h2"
          field={sectionHeading}
          className={cn(serif, 'mb-14 px-5 text-center text-[2.4rem] font-normal leading-[1.15] tracking-[-0.03em] sm:mb-20 lg:text-[3.25rem]')}
        />
      )}
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 px-5 sm:px-[78px] md:grid-cols-2 md:gap-20">
        <div className={cn('relative aspect-square w-full overflow-hidden rounded-[10px] bg-neutral-200', imageRight && 'md:order-2')}>
          <ImageWrapper
            image={image}
            wrapperClass="absolute inset-0"
            className="h-full w-full object-cover"
            sizes="(min-width: 768px) 45vw, 100vw"
            loading="lazy"
          />
          {showLogo && overlayLogo && (
            <ImageWrapper
              image={overlayLogo}
              wrapperClass="absolute left-1/2 top-1/2 w-[46%] -translate-x-1/2 -translate-y-1/2"
              className="h-auto w-full object-contain drop-shadow-[0_2px_12px_rgba(0,0,0,0.25)]"
              sizes="260px"
              loading="lazy"
            />
          )}
        </div>
        <div className="max-w-[520px]">
          <Text tag="h3" field={title} className={cn(serif, 'text-[2rem] font-normal leading-[1.15] tracking-[-0.03em]')} />
          {show(body) && body && (
            <Text tag="p" field={body} className={cn(serif, 'mt-6 text-[1.2rem] leading-[1.35] tracking-[-0.01em]')} />
          )}
          {showCta && ctaLink && (
            <CompatibleLink
              field={ctaLink}
              showLinkTextWithChildrenPresent
              className={cn(sans, caps, 'group mt-8 inline-flex items-center gap-3 text-[#333] underline-offset-[6px] hover:underline')}
            >
              <ChevronRight />
            </CompatibleLink>
          )}
        </div>
      </div>
    </section>
  );
};

export const Default = (props: PatinaTextImageProps): JSX.Element => (
  <PatinaTextImageBase props={props} imageRight={false} />
);

export const ImageRight = (props: PatinaTextImageProps): JSX.Element => (
  <PatinaTextImageBase props={props} imageRight={true} />
);
