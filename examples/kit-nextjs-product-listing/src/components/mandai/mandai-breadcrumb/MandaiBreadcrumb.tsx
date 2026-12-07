import type { JSX } from 'react';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { fontInherit, sans } from '../shared/mandai-shared.util';
import type { MandaiBreadcrumbPage, MandaiBreadcrumbProps } from './mandai-breadcrumb.props';

/**
 * MandaiBreadcrumb
 * mandai.com breadcrumb bar under the header: cream strip, Poppins 12px, underlined ancestor
 * links, a thin slanted divider, and the current page as plain text. The trail comes from the
 * page tree (GraphQL Component Query), so nothing is typed in by authors.
 */
const label = (p?: MandaiBreadcrumbPage): string =>
  p?.navigationTitle?.jsonValue?.value || p?.title?.jsonValue?.value || p?.name || '';

export const Default = (props: MandaiBreadcrumbProps): JSX.Element => {
  const { fields, params } = props;
  const current = fields?.data?.datasource;

  if (!current) return <NoDataFallback componentName="MandaiBreadcrumb" />;

  // Root first, whatever order the query returns.
  const ancestors = [...(current.ancestors ?? [])].sort(
    (a, b) => (a.url?.href ?? '').length - (b.url?.href ?? '').length
  );

  return (
    <nav
      aria-label="Breadcrumb"
      data-component="MandaiBreadcrumb"
      id={params?.RenderingIdentifier}
      className={cn(
        'component mandai-breadcrumb w-full bg-[#fbebce] px-5 py-4',
        fontInherit,
        params?.styles
      )}
    >
      <ol
        className={cn(
          sans,
          'm-0 mx-auto flex min-h-[23px] max-w-[1180px] list-none flex-wrap items-center p-0 text-xs leading-[17px] text-[#202721]'
        )}
      >
        {ancestors.map((a, i) => (
          <li key={a.url?.href ?? i} className="flex items-center">
            <a
              href={a.url?.href || '/'}
              className="text-[#202721] underline hover:text-[#003400] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003400]"
            >
              {label(a)}
            </a>
            <span
              aria-hidden="true"
              className="mx-5 inline-block h-[15px] w-px rotate-[20deg] bg-[#202721]"
            />
          </li>
        ))}
        <li aria-current="page">{label(current)}</li>
      </ol>
    </nav>
  );
};
