import type { JSX } from 'react';
import { RichText, Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { fontInherit, hasValue, serif } from '../shared/mandai-shared.util';
import type { MandaiRichTextProps } from './mandai-rich-text.props';

/**
 * MandaiRichText
 * mandai.com "richtext" block (optionally led by a "sectiontitle"): left-aligned 20px serif copy
 * in a 1000px column, bold and underlined green links as authored.
 */
export const Default = (props: MandaiRichTextProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiRichText" />;

  const showHeading = fields.heading && (isEditing || hasValue(fields.heading));

  return (
    <div
      data-component="MandaiRichText"
      id={params?.RenderingIdentifier}
      className={cn('component mandai-rich-text w-full bg-[#faf5e9]', fontInherit, params?.styles)}
    >
      {showHeading && (
        <div className="px-5 py-5 min-[992px]:mx-auto min-[992px]:py-[43px] min-[992px]:max-w-[1000px] min-[992px]:px-[10px]">
          <Text
            tag="h2"
            field={fields.heading}
            className={cn(
              serif,
              'm-0 text-center text-[32px] font-bold leading-10 text-[#003400] min-[992px]:text-[50px] min-[992px]:leading-[60px]'
            )}
          />
        </div>
      )}
      {fields.body && (isEditing || hasValue(fields.body)) && (
        <div className="py-5">
          <RichText
            field={fields.body}
            className={cn(
              serif,
              'mb-[15px] px-5 text-[20px] leading-[26px] text-[#202721] min-[992px]:mx-auto min-[992px]:max-w-[1000px] min-[992px]:px-[10px]',
              '[&_p]:mb-[15px] [&_p]:mt-0 [&_b]:font-bold [&_strong]:font-bold [&_a]:text-[#003400] [&_a]:underline'
            )}
          />
        </div>
      )}
    </div>
  );
};
