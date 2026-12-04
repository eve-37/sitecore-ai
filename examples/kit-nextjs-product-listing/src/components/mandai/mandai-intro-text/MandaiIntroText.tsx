import type { JSX } from 'react';
import { RichText, Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { fontInherit, hasValue, serif } from '../shared/mandai-shared.util';
import type { MandaiIntroTextProps } from './mandai-intro-text.props';

/**
 * MandaiIntroText
 * mandai.com "Imagine Singapore but Wilder": centred section title and intro copy on cream
 * (the "sectiontitle" + "richtext" pair under the masthead).
 */
export const Default = (props: MandaiIntroTextProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiIntroText" />;

  return (
    <section
      data-component="MandaiIntroText"
      id={params?.RenderingIdentifier}
      className={cn(
        'component mandai-intro-text w-full bg-[#fbebce] px-4 py-14 text-center md:py-16',
        fontInherit,
        params?.styles
      )}
    >
      {fields.heading && (isEditing || hasValue(fields.heading)) && (
        <Text
          tag="h2"
          field={fields.heading}
          className={cn(
            serif,
            'm-0 mx-auto max-w-[900px] text-[2.25rem] font-bold leading-[1.15] text-[#003400] md:text-[3.125rem]'
          )}
        />
      )}
      {fields.body && (isEditing || hasValue(fields.body)) && (
        <RichText
          field={fields.body}
          className={cn(
            serif,
            'mx-auto mt-10 max-w-[560px] text-[1.125rem] leading-[1.35] text-[#202721] md:mt-14 md:text-[1.25rem]',
            '[&_p]:m-0 [&_p+p]:mt-4'
          )}
        />
      )}
    </section>
  );
};
