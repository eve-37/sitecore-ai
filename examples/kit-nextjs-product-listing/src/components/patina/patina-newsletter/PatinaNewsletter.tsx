import type { JSX } from 'react';
import { RichText, Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { sans, serif } from '../shared/patina-shared.util';
import { NewsletterDialog } from './newsletter-dialog.util';
import type { PatinaNewsletterProps } from './patina-newsletter.props';

/**
 * PatinaNewsletter
 * Full-screen image with a frosted card (logo, line of text, pill button). The button
 * opens a sign-up dialog modelled on Patina's newsletter form.
 *
 * Demo note: the form validates and shows a thank-you message, but does not send the
 * details anywhere. Connect it to Sitecore Forms or a mailing-list API before go-live.
 */
export const Default = (props: PatinaNewsletterProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) {
    return <NoDataFallback componentName="PatinaNewsletter" />;
  }

  const { backgroundImage, logo, text, buttonLabel, formHeading, consentText, successHeading, successText } =
    fields;
  const showLogo = Boolean(logo) && (isEditing || Boolean(logo?.value?.src));

  return (
    <section
      data-component="PatinaNewsletter"
      id={params?.RenderingIdentifier}
      className={cn(
        'component patina-newsletter relative isolate flex w-full items-center justify-center overflow-hidden bg-neutral-900 px-4 text-white',
        isEditing ? 'min-h-[680px] py-16' : 'h-[100svh] min-h-[600px]',
        params?.styles
      )}
    >
      <ImageWrapper
        image={backgroundImage}
        wrapperClass="absolute inset-0 -z-20"
        className="h-full w-full object-cover"
        sizes="100vw"
        loading="lazy"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/[10%]" />

      <div className="flex w-full max-w-[448px] flex-col items-center rounded-[20px] border border-white/[15%] bg-white/[10%] px-8 py-16 text-center shadow-[0_20px_60px_rgba(0,0,0,0.25)] backdrop-blur-xl sm:aspect-square sm:justify-center sm:py-10">
        {showLogo && logo && (
          <ImageWrapper
            image={logo}
            wrapperClass="mb-10 w-[264px] max-w-full"
            className="h-auto w-full object-contain"
            sizes="264px"
            loading="lazy"
          />
        )}
        {text && (text.value || isEditing) && (
          <Text
            tag="p"
            field={text}
            className={cn(serif, 'text-balance text-[1.6rem] leading-[1.1] tracking-[-0.03em]')}
          />
        )}
        <NewsletterDialog
          isEditing={isEditing}
          buttonLabel={buttonLabel ? <Text field={buttonLabel} /> : 'Be the first to know'}
          heading={formHeading ? <Text field={formHeading} /> : 'Subscribe to our newsletter'}
          consent={
            consentText && (consentText.value || isEditing) ? (
              <RichText field={consentText} className={cn(sans, 'text-[0.95rem] leading-[1.4] text-[#333] [&_a]:underline')} />
            ) : null
          }
          successHeading={successHeading ? <Text field={successHeading} /> : 'Thank you'}
          successText={
            successText ? <Text field={successText} /> : 'You are now on the list for news and offers from Patina.'
          }
        />
      </div>
    </section>
  );
};
