import type { ComponentProps } from '@/lib/component-props';
import type { MandaiMastheadSlideItem } from '../mandai-masthead-carousel/mandai-masthead-carousel.props';

/**
 * Datasource: /sitecore/templates/Project/mandai/MandaiLandingBanner
 * Reuses the MandaiMastheadSlide items: only desktopImage, mobileImage and ctaLink (optional
 * link on the whole banner) are used here.
 */
export interface MandaiLandingBannerFields {
  slides?: MandaiMastheadSlideItem[];
}

export interface MandaiLandingBannerProps extends ComponentProps {
  fields: MandaiLandingBannerFields;
}
