import type { JSX } from 'react';
import { Text, type TextField } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { fontInherit, hasValue, serif } from '../shared/mandai-shared.util';
import type { MandaiPageTitleProps } from './mandai-page-title.props';

/**
 * MandaiPageTitle
 * mandai.com "md-page-title" (pages without a masthead): the page's name as a large centred
 * green H1 in a 250px band on paper, closed by a thin taupe rule.
 */
export const Default = (props: MandaiPageTitleProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  const routeFields = (page?.layout?.sitecore?.route?.fields ?? {}) as Record<
    string,
    TextField | undefined
  >;
  const field: TextField | undefined = hasValue(fields?.Title)
    ? fields?.Title
    : (routeFields.Title ?? routeFields.pageTitle);

  return (
    <div
      data-component="MandaiPageTitle"
      id={params?.RenderingIdentifier}
      className={cn(
        'component mandai-page-title w-full bg-[#faf5e9] pb-[30px]',
        fontInherit,
        params?.styles
      )}
    >
      <div className="mx-[18.75px] flex h-[250px] items-center justify-center border-b border-[#968b73] px-5 min-[992px]:mx-auto min-[992px]:max-w-[1200px] min-[992px]:px-[10px]">
        {field && (isEditing || hasValue(field)) ? (
          <Text
            tag="h1"
            field={field}
            className={cn(
              serif,
              'm-0 w-full text-center text-[32px] font-bold leading-[1.2] text-[#003400] min-[992px]:text-[70px]'
            )}
          />
        ) : (
          isEditing && (
            <p className="is-empty-hint">MandaiPageTitle: fill in the page&apos;s Title field.</p>
          )
        )}
      </div>
    </div>
  );
};
