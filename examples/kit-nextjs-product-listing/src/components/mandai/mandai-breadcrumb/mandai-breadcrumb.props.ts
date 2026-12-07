import type { Field } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';

/** A page in the GraphQL Component Query result (see the rendering's ComponentQuery). */
export interface MandaiBreadcrumbPage {
  name?: string;
  title?: { jsonValue?: Field<string> };
  navigationTitle?: { jsonValue?: Field<string> };
  url?: { href?: string };
}

/**
 * No datasource item: the rendering's Component Query reads the context page and its
 * ancestors with a layout (cloned from PageContent, query from the kit's Breadcrumbs).
 */
export interface MandaiBreadcrumbFields {
  data?: {
    datasource?: MandaiBreadcrumbPage & { ancestors?: MandaiBreadcrumbPage[] };
  };
}

export interface MandaiBreadcrumbProps extends ComponentProps {
  fields: MandaiBreadcrumbFields;
}
