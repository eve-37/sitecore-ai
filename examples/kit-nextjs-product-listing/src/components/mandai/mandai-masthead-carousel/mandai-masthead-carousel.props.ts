import type { Field, ImageField, LinkField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';

/*
 * Ported from AEM: /apps/wrs/components/mandai/mandaimastheadcarousel
 * (dialog `bannerItems` multifield -> one child item per slide).
 */

/** A Sitecore item referenced from a Treelist field. */
export interface ReferencedItem<TFields> {
  id?: string;
  name?: string;
  displayName?: string;
  fields?: TFields;
}

/**
 * One slide: /sitecore/templates/Project/<Collection>/MandaiMastheadSlide
 * Stored in Data/MandaiMastheadSlides and picked in the carousel's `slides` Treelist.
 *
 * Media type is worked out from which fields are filled, in this order:
 * Vimeo ID -> YouTube URL -> desktop video -> images.
 */
export interface MandaiMastheadSlideFields {
  // Text and CTA (shown on image slides only, as in AEM)
  heading?: Field<string>;
  subheading?: Field<string>;
  ctaLink?: LinkField;
  /** Centre the text and CTA on desktop. Unchecked = left. Mobile is always centred. */
  textCenter?: Field<boolean>;
  /** Dark radial glow behind the text (AEM gradient option "On the text"). */
  textGradient?: Field<boolean>;
  /** Dark gradient over the media (AEM gradient option "On the image"). */
  imageGradient?: Field<boolean>;
  /** Integer, 0-100. Pins the text block this % from the bottom. For mastheads without text. */
  ctaBottomSpacing?: Field<string | number>;

  // Image
  desktopImage?: ImageField;
  /** Mobile image. Also the mobile fallback for video and Vimeo slides with no mobile video. */
  mobileImage?: ImageField;
  /** Load this image first (fetchpriority=high). Only honoured on the first image slide. */
  highFetchPriority?: Field<boolean>;

  // MP4 video (General Link to an .mp4 in the Media Library)
  desktopVideo?: LinkField;
  mobileVideo?: LinkField;

  // YouTube
  /** Embed URL without parameters, e.g. https://www.youtube.com/embed/rHpIus4qGg4 */
  youtubeUrl?: Field<string>;

  // Vimeo
  vimeoVideoId?: Field<string>;
  vimeoMobileVideoId?: Field<string>;
  vimeoLoop?: Field<boolean>;

  // Video controls (MP4, Vimeo; sound button also applies to YouTube)
  showSoundButton?: Field<boolean>;
  showPlayButton?: Field<boolean>;

  // Countdown timer
  showCountdown?: Field<boolean>;
  /** Sitecore Datetime (stored in UTC, so AEM's separate GMT field is not needed). */
  countdownEnd?: Field<string>;
  /** Where the page goes when the countdown reaches zero (live site only). */
  countdownRedirect?: LinkField;
  countdownDescription?: Field<string>;
}

export type MandaiMastheadSlideItem = ReferencedItem<MandaiMastheadSlideFields>;

export type MandaiMastheadMediaType = 'image' | 'video' | 'youtube' | 'vimeo';

/** Datasource: /sitecore/templates/Project/<Collection>/MandaiMastheadCarousel */
export interface MandaiMastheadCarouselFields {
  slides?: MandaiMastheadSlideItem[];
  autoplay?: Field<boolean>;
  /** Integer, milliseconds between slides when autoplay is on. Default 5000. */
  autoplaySpeed?: Field<string | number>;
}

export interface MandaiMastheadCarouselProps extends ComponentProps {
  fields: MandaiMastheadCarouselFields;
}
