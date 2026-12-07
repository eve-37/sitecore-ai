import type { JSX } from 'react';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import { fontInherit } from '../shared/mandai-shared.util';
import { AnchorNavBar, type AnchorNavLink } from './anchor-nav-bar.util';
import type { MandaiAnchorNavProps } from './mandai-anchor-nav.props';

/**
 * MandaiAnchorNav
 * mandai.com "anchorlinks": a yellow bar of in-page links (e.g. What's Happening / Explore Our
 * Memberships / For Existing Members). It sticks to the top once scrolled past, underlines the
 * section in view and smooth-scrolls on click. Each link is an anchor to another component's
 * Component ID (RenderingIdentifier).
 */
export const Default = (props: MandaiAnchorNavProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiAnchorNav" />;

  const items = (fields.links ?? []).filter((l) => l?.fields?.link);
  const links: AnchorNavLink[] = items
    .map((l) => {
      const v = l.fields?.link?.value;
      const target = (v?.anchor || v?.href?.split('#')[1] || '').replace(/^#/, '');
      return { text: v?.text || target, target };
    })
    .filter((l) => l.target);

  return (
    <div
      data-component="MandaiAnchorNav"
      id={params?.RenderingIdentifier}
      className={cn('component mandai-anchor-nav w-full', fontInherit, params?.styles)}
    >
      {isEditing ? (
        <ul className="m-0 flex list-none flex-wrap justify-center gap-8 bg-[#fc0] p-6 font-bold text-[#003400]">
          {items.map((l, i) => (
            <li key={l.id ?? i}>{l.fields?.link && <CompatibleLink field={l.fields.link} />}</li>
          ))}
          {items.length === 0 && (
            <li className="is-empty-hint">
              MandaiAnchorNav: pick MandaiLinkItem items (anchor links such as #happening) in the
              &quot;links&quot; field.
            </li>
          )}
        </ul>
      ) : (
        links.length > 0 && <AnchorNavBar links={links} label="On this page" />
      )}
    </div>
  );
};
