import type { TextField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';

/**
 * Cloned from PageContent: by default the title comes from the context page (route field
 * `Title`, then `pageTitle`). An optional datasource with a `Title` field overrides it.
 */
export interface MandaiPageTitleFields {
  Title?: TextField;
}

export interface MandaiPageTitleProps extends ComponentProps {
  fields?: MandaiPageTitleFields;
}
