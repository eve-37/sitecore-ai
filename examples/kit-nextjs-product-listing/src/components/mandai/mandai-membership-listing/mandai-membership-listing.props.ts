import type { Field, ImageField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';
import type { MandaiTeaserItem } from '../shared/mandai-shared.util';

/**
 * Datasource: /sitecore/templates/Project/mandai/MandaiMembershipListing
 * `cards`: MandaiTeaser items (image, title, body, link). The teaser `label` is the card's
 * filter value (e.g. "7 Attraction Access"); the filter options are the distinct labels.
 */
export interface MandaiMembershipListingFields {
  /** e.g. "Find Memberships By" */
  filterLabel?: Field<string>;
  /** Filter group button, e.g. "Number of Attractions" */
  filterTitle?: Field<string>;
  applyLabel?: Field<string>;
  clearLabel?: Field<string>;
  /** Mobile button that opens the filter panel, e.g. "All Filters" */
  allFiltersLabel?: Field<string>;
  closeLabel?: Field<string>;
  /** After the count, e.g. "Results" */
  resultsLabel?: Field<string>;
  /** e.g. "Showing {s}–{e} of {t} results" */
  paginationLabel?: Field<string>;
  noResultText?: Field<string>;
  noResultButton?: Field<string>;
  noResultImage?: ImageField;
  /** Cards per page (mandai.com: 6). */
  pageSize?: Field<string>;
  cards?: MandaiTeaserItem[];
}

export interface MandaiMembershipListingProps extends ComponentProps {
  fields: MandaiMembershipListingFields;
}
