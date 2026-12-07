import type { JSX } from 'react';
import { RichText, Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import {
  ArrowLinkContent,
  fontInherit,
  hasValue,
  linkHref,
  serif,
  type MandaiTeaserItem,
} from '../shared/mandai-shared.util';
import { MembershipFilter, type ListingLabels } from './membership-filter.util';
import type { MandaiMembershipListingProps } from './mandai-membership-listing.props';

/**
 * MandaiMembershipListing
 * mandai.com membership directory ("md-dining-outlet"): filter by a card value (e.g. number of
 * attractions), applied-filter chips, result count, 3-column white cards (image, title,
 * description, "Find Out More") and a 6-per-page pager.
 */
const Card = ({ card, isEditing }: { card: MandaiTeaserItem; isEditing: boolean }): JSX.Element => {
  const f = card.fields ?? {};
  const href = linkHref(f.link);
  return (
    <article className="flex w-full flex-col overflow-hidden rounded-[20px] bg-white">
      <ImageWrapper
        image={f.image}
        wrapperClass="w-full"
        className="block h-auto w-full rounded-t-[20px]"
        sizes="(min-width: 992px) 364px, (min-width: 768px) 50vw, 90vw"
      />
      <div className="flex flex-1 flex-col p-5">
        {f.title && (isEditing || hasValue(f.title)) && (
          <Text
            tag="h3"
            field={f.title}
            className={cn(serif, 'm-0 mb-4 text-[26px] font-bold leading-[1.3] text-[#003400]')}
          />
        )}
        {isEditing && f.label && (
          <p className="m-0 mb-2 text-xs text-[#202721]">
            Filter value: <Text field={f.label} />
          </p>
        )}
        {f.body && (isEditing || hasValue(f.body)) && (
          <RichText
            field={f.body}
            className={cn(
              serif,
              'text-[14px] leading-[17px] text-[#202721]',
              '[&_p]:mb-[5px] [&_p]:mt-0 [&_p]:text-base [&_p]:leading-[1.3] [&_ul]:m-0 [&_ul]:mt-4 [&_ul]:list-none [&_ul]:p-0 [&_li]:text-base [&_li]:leading-[1.3]'
            )}
          />
        )}
        {isEditing
          ? f.link && (
              <div className="mt-4 text-xs">
                Link: <CompatibleLink field={f.link} />
              </div>
            )
          : href && (
              <a
                href={href}
                target={f.link?.value?.target || undefined}
                rel={f.link?.value?.target === '_blank' ? 'noopener noreferrer' : undefined}
                className="group/arrow mt-4 inline-flex self-start rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#003400]"
              >
                <ArrowLinkContent text={f.link?.value?.text || 'Find Out More'} />
              </a>
            )}
      </div>
    </article>
  );
};

export const Default = (props: MandaiMembershipListingProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiMembershipListing" />;

  const cards = (fields.cards ?? []).filter((c) => c?.fields);
  const v = (f?: { value?: unknown }, d = ''): string => (f?.value ? String(f.value) : d);
  const labels: ListingLabels = {
    filterLabel: v(fields.filterLabel),
    filterTitle: v(fields.filterTitle),
    apply: v(fields.applyLabel, 'Apply'),
    clear: v(fields.clearLabel, 'Clear Selection'),
    allFilters: v(fields.allFiltersLabel, 'All Filters'),
    close: v(fields.closeLabel, 'Close'),
    results: v(fields.resultsLabel, 'Results'),
    pagination: v(fields.paginationLabel, 'Showing {s}–{e} of {t} results'),
    noResult: v(fields.noResultText),
    noResultButton: v(fields.noResultButton, 'Try Again'),
  };
  const pageSize = Math.max(1, parseInt(v(fields.pageSize, '6'), 10) || 6);

  return (
    <div
      data-component="MandaiMembershipListing"
      id={params?.RenderingIdentifier}
      className={cn(
        'component mandai-membership-listing w-full bg-[#faf5e9]',
        fontInherit,
        params?.styles
      )}
    >
      {isEditing ? (
        <div className="mx-auto max-w-[1180px] px-2 py-5">
          <div className="mb-5 grid gap-2 rounded bg-white p-4 text-sm text-[#202721] min-[768px]:grid-cols-2">
            {(
              [
                ['Filter label', fields.filterLabel],
                ['Filter title', fields.filterTitle],
                ['Apply', fields.applyLabel],
                ['Clear', fields.clearLabel],
                ['All filters (mobile)', fields.allFiltersLabel],
                ['Close (mobile)', fields.closeLabel],
                ['Results', fields.resultsLabel],
                ['Pagination', fields.paginationLabel],
                ['No results text', fields.noResultText],
                ['No results button', fields.noResultButton],
                ['Cards per page', fields.pageSize],
              ] as const
            ).map(([k, f]) => (
              <div key={k}>
                <span className="font-bold">{k}: </span>
                <Text field={f} />
              </div>
            ))}
          </div>
          <div className="grid gap-9 min-[768px]:grid-cols-2 min-[992px]:grid-cols-3">
            {cards.map((c, i) => (
              <Card key={c.id ?? i} card={c} isEditing />
            ))}
          </div>
          {cards.length === 0 && (
            <p className="is-empty-hint">
              MandaiMembershipListing: pick MandaiTeaser items in the &quot;cards&quot; field.
            </p>
          )}
        </div>
      ) : (
        <MembershipFilter
          labels={labels}
          pageSize={pageSize}
          noResultImage={
            fields.noResultImage?.value?.src ? (
              <ImageWrapper
                image={fields.noResultImage}
                wrapperClass="w-24"
                className="h-auto w-full"
              />
            ) : undefined
          }
          cards={cards.map((c, i) => ({
            key: c.id ?? String(i),
            tag: c.fields?.label?.value ? String(c.fields.label.value) : '',
            node: <Card card={c} isEditing={false} />,
          }))}
        />
      )}
    </div>
  );
};
