import type { JSX } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { serif } from '../shared/patina-shared.util';
import { BookingBar, VideoButton } from './destination-hero.util';
import type { PatinaDestinationHeroProps } from './patina-destination-hero.props';

/**
 * PatinaDestinationHero
 * Top of a Patina destination page (e.g. /maldives): full-screen image, large uppercase
 * heading, a "Discover what awaits" button that plays a video in a dialog, and a booking
 * bar (dates + guests -> "Check availability" opens the booking engine in a new tab).
 */
export const Default = (props: PatinaDestinationHeroProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) {
    return <NoDataFallback componentName="PatinaDestinationHero" />;
  }

  const { heading, backgroundImage, videoLabel, videoLink, bookingLink } = fields;
  const videoSrc = videoLink?.value?.href || '';
  const showVideo = Boolean(videoLabel) && (isEditing || (Boolean(videoSrc) && Boolean(videoLabel?.value)));
  const showBooking = Boolean(bookingLink) && (isEditing || Boolean(bookingLink?.value?.href));

  return (
    <section
      data-component="PatinaDestinationHero"
      id={params?.RenderingIdentifier}
      className={cn(
        'component patina-destination-hero relative isolate flex w-full items-center justify-center overflow-hidden bg-neutral-900 text-white',
        isEditing ? 'min-h-[680px]' : 'h-[100svh] min-h-[600px]',
        params?.styles
      )}
    >
      <ImageWrapper
        image={backgroundImage}
        wrapperClass="absolute inset-0 -z-20"
        className="h-full w-full object-cover"
        sizes="100vw"
        priority
        loading="eager"
        fetchPriority="high"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/[15%]" />
      {/* Darker top edge keeps the transparent destination header legible. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-black/[35%] to-transparent"
      />

      <div className="mx-auto flex max-w-[1100px] flex-col items-center px-6 text-center">
        <Text
          tag="h1"
          field={heading}
          className={cn(
            serif,
            'text-balance text-[3.25rem] font-normal uppercase leading-[0.95] tracking-[-0.03em] sm:text-[5rem] lg:text-[6.25rem]'
          )}
        />
        {showVideo && videoLabel && (
          <VideoButton label={<Text field={videoLabel} />} src={videoSrc} isEditing={isEditing} />
        )}
      </div>

      {showBooking && bookingLink && (
        <BookingBar
          href={bookingLink.value?.href || ''}
          label={bookingLink.value?.text || 'Check availability'}
          isEditing={isEditing}
        />
      )}
    </section>
  );
};
