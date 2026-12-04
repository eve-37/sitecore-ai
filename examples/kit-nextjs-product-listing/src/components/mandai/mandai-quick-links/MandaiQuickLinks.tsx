import type { JSX } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import {
  CircleArrow,
  hasValue,
  linkHref,
  serif,
  type MandaiCardItem,
} from '../shared/mandai-shared.util';
import type { MandaiQuickLinksProps } from './mandai-quick-links.props';

/**
 * MandaiQuickLinks
 * mandai.com ticket/membership links ("admissiontypeswidget") on cream: three columns with a
 * title + green circle arrow and a short text. The title and arrow turn a lighter green on
 * hover; on mobile only the titles show.
 */

const QuickLink = ({
  item,
  isEditing,
}: {
  item: MandaiCardItem;
  isEditing: boolean;
}): JSX.Element => {
  const f = item.fields ?? {};
  const href = linkHref(f.link);
  const title = f.title && (isEditing || hasValue(f.title)) && (
    <span className="flex items-start justify-between gap-4">
      <Text
        tag="span"
        field={f.title}
        className={cn(
          serif,
          'text-[18px] font-bold leading-[1.2] text-[#003400] transition-colors group-hover:text-[#01722f] md:text-[26px]'
        )}
      />
      <CircleArrow className="transition-colors group-hover:bg-[#009b4d] md:mt-0.5" />
    </span>
  );

  return (
    <div className="flex flex-col md:gap-3">
      {href && !isEditing ? (
        <a
          href={href}
          className="group block rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#003400]"
        >
          {title}
        </a>
      ) : (
        title
      )}
      {f.text && (isEditing || hasValue(f.text)) && (
        <Text
          tag="p"
          field={f.text}
          className={cn(
            serif,
            'm-0 text-[20px] leading-[1.3] text-[#202721]',
            isEditing ? 'mt-2 block' : 'hidden md:block'
          )}
        />
      )}
      {isEditing && f.link && (
        <span className="text-xs text-[#202721]">
          Link: <CompatibleLink field={f.link} />
        </span>
      )}
    </div>
  );
};

export const Default = (props: MandaiQuickLinksProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiQuickLinks" />;

  const links = (fields.links ?? []).filter((c) => c?.fields);

  return (
    <section
      data-component="MandaiQuickLinks"
      id={params?.RenderingIdentifier}
      className={cn(
        'component mandai-quick-links w-full bg-[#fbebce] px-5 py-10 md:px-4 md:py-20',
        params?.styles
      )}
    >
      {links.length === 0 ? (
        isEditing && (
          <p className="is-empty-hint text-center text-[#202721]">
            MandaiQuickLinks: pick MandaiCard items in the &quot;links&quot; field.
          </p>
        )
      ) : (
        <div className="mx-auto grid max-w-[1100px] grid-cols-1 gap-5 md:grid-cols-3 md:gap-11">
          {links.map((q, i) => (
            <QuickLink key={q.id ?? i} item={q} isEditing={isEditing} />
          ))}
        </div>
      )}
    </section>
  );
};
