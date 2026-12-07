import type { JSX } from 'react';
import { RichText, Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { fontInherit, hasValue, serif } from '../shared/mandai-shared.util';
import type { MandaiAccordionProps } from './mandai-accordion.props';

/**
 * MandaiAccordion
 * mandai.com "md-accordion-component" (e.g. "Visit Advisory"): one collapsible panel between two
 * sage rules, a bold green title and a green "Show"/"Hide" pill on the right. Native
 * <details>/<summary>, so it works without JavaScript and opens instantly as on mandai.com.
 * In Page builder it is always open so the body can be edited.
 */
export const Default = (props: MandaiAccordionProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiAccordion" />;

  const show = fields.showLabel?.value || 'Show';
  const hide = fields.hideLabel?.value || 'Hide';
  const pill =
    'absolute right-0 top-[14px] min-w-[72px] rounded-[30px] bg-[#003400] px-[14.5px] py-[5px] text-center text-base font-bold leading-7 text-[#fbebce]';

  return (
    <div
      data-component="MandaiAccordion"
      id={params?.RenderingIdentifier}
      className={cn(
        'component mandai-accordion w-full bg-[#faf5e9] py-10 min-[992px]:py-[60px]',
        fontInherit,
        params?.styles
      )}
    >
      <div className="mx-auto px-5 min-[992px]:max-w-[1200px] min-[992px]:px-[18px]">
        <details
          open={isEditing || undefined}
          className={cn(
            serif,
            'group relative before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:border-t-2 before:border-[#bac9a2] after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:border-b-2 after:border-[#bac9a2]'
          )}
        >
          <summary className="relative block cursor-pointer list-none py-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003400] [&::-webkit-details-marker]:hidden">
            {fields.title && (isEditing || hasValue(fields.title)) && (
              <Text
                tag="span"
                field={fields.title}
                className="block pr-[85px] text-[26px] font-bold leading-7 text-[#003400]"
              />
            )}
            <span aria-hidden="true" className={cn(pill, 'group-open:hidden')}>
              {isEditing ? <Text field={fields.showLabel} /> : show}
            </span>
            <span aria-hidden="true" className={cn(pill, 'hidden group-open:block')}>
              {isEditing ? <Text field={fields.hideLabel} /> : hide}
            </span>
          </summary>
          {fields.body && (isEditing || hasValue(fields.body)) && (
            <RichText
              field={fields.body}
              className={cn(
                'pb-10 text-[20px] leading-[26px] text-[#202721] min-[992px]:px-[100px] min-[992px]:pt-5',
                '[&_p]:mb-5 [&_p]:mt-0 [&_p:last-child]:mb-0 [&_a]:text-[#003400] [&_a]:underline'
              )}
            />
          )}
        </details>
      </div>
    </div>
  );
};
