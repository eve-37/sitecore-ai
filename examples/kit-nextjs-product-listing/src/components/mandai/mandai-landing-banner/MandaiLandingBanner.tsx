import type { JSX } from 'react';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import { linkHref } from '../shared/mandai-shared.util';
import type { MandaiMastheadSlideItem } from '../mandai-masthead-carousel/mandai-masthead-carousel.props';
import { LandingBannerSlider } from './landing-banner-slider.util';
import type { MandaiLandingBannerProps } from './mandai-landing-banner.props';

/**
 * MandaiLandingBanner
 * mandai.com "slider-landing" banner at the top of section pages (e.g. Memberships): a full-width
 * promotional image whose height follows the image (2880x900 wide image from 992px, 750x1000
 * tall image below). More than one slide turns it into a carousel with arrows.
 */
const Slide = ({
  slide,
  isEditing,
  first,
}: {
  slide: MandaiMastheadSlideItem;
  isEditing: boolean;
  first: boolean;
}): JSX.Element => {
  const f = slide.fields ?? {};
  const mobile = f.mobileImage?.value?.src ? f.mobileImage : f.desktopImage;
  const images = (
    <>
      <ImageWrapper
        image={f.desktopImage}
        wrapperClass={cn('w-full', !isEditing && 'max-[991px]:hidden')}
        className="block h-auto w-full"
        sizes="100vw"
        priority={first}
      />
      {!isEditing && (
        <ImageWrapper
          image={mobile}
          wrapperClass="w-full min-[992px]:hidden"
          className="block h-auto w-full"
          sizes="100vw"
          priority={first}
        />
      )}
      {isEditing && (
        <div className="bg-[#faf5e9] p-2 text-xs text-[#202721]">
          <span>Mobile image (below 992px): </span>
          <ImageWrapper
            image={f.mobileImage}
            wrapperClass="inline-block w-24 align-middle"
            className="h-auto w-full"
          />
          {f.ctaLink && (
            <span className="ml-4">
              Link: <CompatibleLink field={f.ctaLink} />
            </span>
          )}
        </div>
      )}
    </>
  );
  const href = linkHref(f.ctaLink);
  return href && !isEditing ? (
    <a
      href={href}
      target={f.ctaLink?.value?.target || undefined}
      className="block focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-[#fc0]"
    >
      {images}
    </a>
  ) : (
    <div>{images}</div>
  );
};

export const Default = (props: MandaiLandingBannerProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiLandingBanner" />;

  const slides = (fields.slides ?? []).filter((s) => s?.fields);

  return (
    <section
      data-component="MandaiLandingBanner"
      id={params?.RenderingIdentifier}
      className={cn(
        'component mandai-landing-banner w-full min-[992px]:mb-[-15px]',
        params?.styles
      )}
    >
      {slides.length === 0 ? (
        isEditing && (
          <p className="is-empty-hint p-8 text-center">
            MandaiLandingBanner: pick MandaiMastheadSlide items in the &quot;slides&quot; field.
          </p>
        )
      ) : slides.length === 1 || isEditing ? (
        <div className={cn(isEditing && 'flex flex-col gap-4')}>
          {slides.map((s, i) => (
            <Slide key={s.id ?? i} slide={s} isEditing={isEditing} first={i === 0} />
          ))}
        </div>
      ) : (
        <LandingBannerSlider label="Banner">
          {slides.map((s, i) => (
            <Slide key={s.id ?? i} slide={s} isEditing={false} first={i === 0} />
          ))}
        </LandingBannerSlider>
      )}
    </section>
  );
};
