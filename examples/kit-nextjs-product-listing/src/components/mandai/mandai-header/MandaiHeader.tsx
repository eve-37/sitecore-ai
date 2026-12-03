'use client';

import type { JSX } from 'react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { RichText, Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import { ChevronIcon, hasValue, linkHref, sans, serif } from '../shared/mandai-shared.util';
import type { MandaiHeaderFields, MandaiHeaderProps, MandaiNavItem } from './mandai-header.props';

/**
 * MandaiHeader
 * mandai.com site header: utility links, centred logo, language / sign in / search on the
 * first row; the main menu and a yellow "Buy Now" pill on the second. Each main-menu entry can
 * open a mega menu (up to four Rich Text link columns plus a highlight card) on hover, click or
 * keyboard. Below 1024px it collapses to a menu button with an accordion drawer.
 * Sticky; place it in a header partial design (headless-header placeholder).
 */

const COLUMN_KEYS = [1, 2, 3, 4] as const;

/*
 * The kit's Layout wraps `headless-header` in a `lg:fixed` <header> with a negative bottom
 * margin on mobile (made for headers that overlay the hero). Mandai's header sits above the
 * content instead, so while this component is on the page the wrapper becomes a plain
 * sticky bar, and --header-height is set for the masthead's height calculation.
 */
const LAYOUT_FIX = `
header:has([data-component="MandaiHeader"]) { position: sticky !important; top: 0; margin-bottom: 0 !important; }
:root:has([data-component="MandaiHeader"]) { --header-height: 64px; }
@media (min-width: 1024px) { :root:has([data-component="MandaiHeader"]) { --header-height: 150px; } }
`;

const hasMegaMenu = (item: MandaiNavItem, isEditing: boolean): boolean => {
  const f = item.fields ?? {};
  if (isEditing) return true;
  return (
    COLUMN_KEYS.some(
      (n) => hasValue(f[`column${n}Links` as const]) || hasValue(f[`column${n}Heading` as const])
    ) || hasValue(f.highlightTitle)
  );
};

const richLinks = cn(
  serif,
  'text-[0.95rem] leading-snug text-[#003400]',
  '[&_ul]:m-0 [&_ul]:list-none [&_ul]:p-0 [&_li]:mb-3',
  '[&_p]:m-0 [&_p]:mb-3',
  '[&_a]:font-bold [&_a]:text-[#003400] [&_a]:no-underline [&_a:hover]:underline [&_a]:underline-offset-4',
  '[&_img]:mr-2 [&_img]:inline-block [&_img]:h-6 [&_img]:w-6 [&_img]:align-middle'
);

const columnHeading = cn(sans, 'm-0 mb-4 text-[0.8rem] text-[#5b5f5b]');

const Wordmark = (): JSX.Element => (
  <span className={cn(serif, 'flex flex-col items-center leading-none text-[#003400]')}>
    <span className="text-[1.9rem] font-bold tracking-tight">Mandai</span>
    <span className="mt-0.5 text-[0.6rem] font-bold uppercase tracking-[0.06em]">
      Wildlife Reserve
    </span>
  </span>
);

const Logo = ({
  fields,
  isEditing,
}: {
  fields: MandaiHeaderFields;
  isEditing: boolean;
}): JSX.Element => {
  const hasImage = Boolean(fields.logo?.value?.src);
  const mark = hasImage ? (
    <span className="relative block h-[44px] w-[112px]">
      <ImageWrapper
        image={fields.logo}
        wrapperClass="h-full w-full"
        className="h-full w-full object-contain"
        sizes="112px"
        priority
      />
    </span>
  ) : (
    <span className="flex items-center gap-2">
      <Wordmark />
      {/* Empty logo field stays selectable in Page builder; the wordmark is the fallback. */}
      {isEditing && (
        <span className="block h-8 w-8 overflow-hidden" title="Logo (optional)">
          <ImageWrapper
            image={fields.logo}
            wrapperClass="h-full w-full"
            className="h-full w-full object-contain"
          />
        </span>
      )}
    </span>
  );
  const href = linkHref(fields.logoLink) || '/';
  return isEditing ? (
    <span className="flex items-center">{mark}</span>
  ) : (
    <a
      href={href}
      aria-label={fields.logoLink?.value?.text || 'Mandai Wildlife Reserve home'}
      className="flex items-center rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#003400]"
    >
      {mark}
    </a>
  );
};

const GlobeIcon = (): JSX.Element => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
    <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm6.9 6h-2.95a15.7 15.7 0 00-1.38-3.56A8.03 8.03 0 0118.9 8zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14a8.2 8.2 0 010-4h3.38a16.5 16.5 0 000 4H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56A8 8 0 015.08 16zm2.95-8H5.08a8 8 0 014.33-3.56A15.7 15.7 0 008.03 8zM12 19.96A14.1 14.1 0 0110.09 16h3.82A14.1 14.1 0 0112 19.96zM14.34 14H9.66a14.7 14.7 0 010-4h4.68a14.7 14.7 0 010 4zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 01-4.33 3.56zM16.36 14a16.5 16.5 0 000-4h3.38a8.2 8.2 0 010 4h-3.38z" />
  </svg>
);
const UserIcon = (): JSX.Element => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
    <path d="M12 12a5 5 0 100-10 5 5 0 000 10zm0 2c-4.42 0-8 2.24-8 5v3h16v-3c0-2.76-3.58-5-8-5z" />
  </svg>
);
const SearchIcon = (): JSX.Element => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.25"
  >
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
  </svg>
);
const MenuIcon = ({ open }: { open: boolean }): JSX.Element => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    className="h-6 w-6"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    {open ? (
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
    ) : (
      <path d="M3 6h18M3 12h18M3 18h18" strokeLinecap="round" />
    )}
  </svg>
);

const utilityLink = cn(
  sans,
  'text-[0.875rem] text-[#202721] no-underline hover:underline underline-offset-4'
);

const IconLink = ({
  field,
  icon,
  isEditing,
}: {
  field?: MandaiHeaderFields['signInLink'];
  icon: JSX.Element;
  isEditing: boolean;
}): JSX.Element | null => {
  if (!field || (!isEditing && !linkHref(field) && !field.value?.text)) return null;
  return (
    <span className={cn(utilityLink, 'inline-flex items-center gap-1.5')}>
      {icon}
      <CompatibleLink
        field={field}
        className="text-inherit no-underline hover:underline underline-offset-4"
      />
    </span>
  );
};

const BuyNow = ({
  fields,
  isEditing,
  className,
}: {
  fields: MandaiHeaderFields;
  isEditing: boolean;
  className?: string;
}): JSX.Element | null =>
  fields.buyNowLink && (isEditing || linkHref(fields.buyNowLink)) ? (
    <CompatibleLink
      field={fields.buyNowLink}
      className={cn(
        serif,
        'inline-flex items-center justify-center rounded-full bg-[#fc0] font-bold text-[#003400] no-underline transition-colors hover:bg-[#ffe88e]',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003400]',
        className
      )}
    />
  ) : null;

/** Mega-menu body; shared by the desktop panel and the mobile accordion. */
const MegaMenuBody = ({
  item,
  isEditing,
  compact,
}: {
  item: MandaiNavItem;
  isEditing: boolean;
  compact: boolean;
}): JSX.Element => {
  const f = item.fields ?? {};
  const columns = COLUMN_KEYS.map((n) => ({
    n,
    heading: f[`column${n}Heading` as const],
    links: f[`column${n}Links` as const],
  })).filter((c) => isEditing || hasValue(c.heading) || hasValue(c.links));
  const showHighlight = isEditing || hasValue(f.highlightTitle) || hasValue(f.highlightText);

  return (
    <div className={cn('flex gap-8', compact ? 'flex-col' : 'flex-row')}>
      <div className={cn('grid flex-1 gap-8', compact ? 'grid-cols-1' : 'grid-cols-4')}>
        {columns.map((c) => (
          <div key={c.n}>
            {c.heading && (isEditing || hasValue(c.heading)) && (
              <Text tag="p" field={c.heading} className={columnHeading} />
            )}
            {c.links && <RichText field={c.links} className={richLinks} />}
          </div>
        ))}
        {isEditing && f.link && (
          <div className="text-xs text-[#5b5f5b]">
            Main link: <CompatibleLink field={f.link} />
          </div>
        )}
      </div>
      {showHighlight && (
        <div
          className={cn(
            'flex flex-col',
            compact ? '' : 'w-[260px] shrink-0 border-l border-[#d9d2c3] pl-8'
          )}
        >
          {f.highlightHeading && (isEditing || hasValue(f.highlightHeading)) && (
            <Text tag="p" field={f.highlightHeading} className={columnHeading} />
          )}
          <div className="rounded-[14px] bg-[#fbebce] p-3">
            {f.highlightImage && (isEditing || f.highlightImage.value?.src) && (
              <div className="relative mb-3 aspect-[3/2] overflow-hidden rounded-[10px]">
                <ImageWrapper
                  image={f.highlightImage}
                  wrapperClass="absolute inset-0"
                  className="h-full w-full object-cover"
                  sizes="240px"
                />
              </div>
            )}
            <span className="flex items-start justify-between gap-2">
              {f.highlightTitle && (
                <Text
                  tag="p"
                  field={f.highlightTitle}
                  className={cn(serif, 'm-0 text-[0.95rem] font-bold leading-snug text-[#003400]')}
                />
              )}
              <span
                aria-hidden="true"
                className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#003400] text-[#fbebce]"
              >
                <ChevronIcon className="h-3 w-3" strokeWidth={3} />
              </span>
            </span>
            {f.highlightText && (
              <Text
                tag="p"
                field={f.highlightText}
                className={cn(serif, 'mb-0 mt-2 text-[0.85rem] leading-snug text-[#202721]')}
              />
            )}
            {f.highlightLink && (isEditing || linkHref(f.highlightLink)) && (
              <CompatibleLink
                field={f.highlightLink}
                className={cn(
                  serif,
                  'mt-2 inline-block text-[0.85rem] font-bold text-[#003400] underline underline-offset-4'
                )}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const MandaiHeader = ({ props }: { props: MandaiHeaderProps }): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerItem, setDrawerItem] = useState<number | null>(null);
  const closeTimer = useRef<number | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const uid = useId();

  const cancelClose = () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  const scheduleClose = useCallback(() => {
    if (isEditing) return;
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpenIndex(null), 150);
  }, [isEditing]);

  // Escape closes menus; a click outside closes the mega menu.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (openIndex !== null) {
        const trigger = headerRef.current?.querySelector<HTMLElement>(
          `[data-nav-index="${openIndex}"]`
        );
        setOpenIndex(null);
        trigger?.focus();
      } else if (drawerOpen) {
        setDrawerOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setOpenIndex(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [openIndex, drawerOpen]);

  useEffect(() => () => cancelClose(), []);

  if (!fields) return <NoDataFallback componentName="MandaiHeader" />;

  const navItems = (fields.navItems ?? []).filter((n) => n?.fields);
  const utilityLinks = (fields.utilityLinks ?? []).filter((l) => l?.fields?.link);
  const openItem = openIndex !== null ? navItems[openIndex] : undefined;

  return (
    <header
      ref={headerRef}
      data-component="MandaiHeader"
      id={params?.RenderingIdentifier}
      className={cn(
        'component mandai-header z-50 w-full bg-[#faf5e9]',
        isEditing ? 'relative' : 'sticky top-0',
        params?.styles
      )}
      onMouseLeave={scheduleClose}
    >
      <style dangerouslySetInnerHTML={{ __html: LAYOUT_FIX }} />
      {/* ---------- Desktop ---------- */}
      <div className="mx-auto hidden max-w-[1200px] px-6 lg:block xl:px-0">
        <div className="grid h-[74px] grid-cols-[1fr_auto_1fr] items-center">
          <ul className="m-0 flex list-none items-center gap-6 p-0">
            {utilityLinks.map((l, i) => (
              <li key={l.id ?? i}>
                <CompatibleLink field={l.fields!.link!} className={utilityLink} />
              </li>
            ))}
            {isEditing && utilityLinks.length === 0 && (
              <li className="is-empty-hint text-xs">
                Pick MandaiLink items in &quot;utilityLinks&quot;.
              </li>
            )}
          </ul>
          <Logo fields={fields} isEditing={isEditing} />
          <div className="flex items-center justify-end gap-6">
            {fields.languageLabel && (isEditing || hasValue(fields.languageLabel)) && (
              <span className={cn(utilityLink, 'inline-flex items-center gap-1.5')}>
                <GlobeIcon />
                <Text tag="span" field={fields.languageLabel} />
                <ChevronIcon direction="down" className="h-3.5 w-3.5" strokeWidth={2.5} />
              </span>
            )}
            <IconLink field={fields.signInLink} icon={<UserIcon />} isEditing={isEditing} />
            <IconLink field={fields.searchLink} icon={<SearchIcon />} isEditing={isEditing} />
          </div>
        </div>

        <nav aria-label="Main" className="flex h-[76px] items-center justify-between gap-6">
          <ul className="m-0 flex list-none items-center gap-[2.6rem] p-0 xl:gap-[2.6rem]">
            {navItems.map((item, i) => {
              const f = item.fields ?? {};
              const mega = hasMegaMenu(item, isEditing);
              const isOpen = openIndex === i;
              const label = cn(
                serif,
                'relative bg-transparent p-0 text-base font-bold text-[#003400] no-underline underline-offset-[6px] hover:underline',
                isOpen && 'underline'
              );
              return (
                <li
                  key={item.id ?? i}
                  onMouseEnter={() => {
                    if (isEditing) return;
                    cancelClose();
                    setOpenIndex(mega ? i : null);
                  }}
                >
                  {mega ? (
                    <button
                      type="button"
                      data-nav-index={i}
                      aria-expanded={isOpen}
                      aria-controls={`${uid}-mega`}
                      onClick={() => setOpenIndex(isOpen ? null : i)}
                      className={cn(
                        label,
                        'cursor-pointer border-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#003400]'
                      )}
                    >
                      {f.title ? <Text tag="span" field={f.title} /> : item.displayName}
                    </button>
                  ) : f.link ? (
                    <CompatibleLink field={f.link} className={label}>
                      {f.title?.value || f.link.value?.text || item.displayName}
                    </CompatibleLink>
                  ) : (
                    <span className={label}>{f.title?.value || item.displayName}</span>
                  )}
                </li>
              );
            })}
            {isEditing && navItems.length === 0 && (
              <li className="is-empty-hint text-sm">
                Pick MandaiNavItem items in &quot;navItems&quot;.
              </li>
            )}
          </ul>
          <BuyNow fields={fields} isEditing={isEditing} className="h-[42px] px-6 text-[1.125rem]" />
        </nav>
      </div>

      {openItem && (
        <div
          id={`${uid}-mega`}
          role="region"
          aria-label={openItem.fields?.title?.value || 'Menu'}
          onMouseEnter={cancelClose}
          className="absolute inset-x-0 top-full hidden lg:block"
        >
          <div className="mx-auto max-w-[1100px] rounded-b-[24px] bg-white px-12 pb-10 pt-8 shadow-[0_12px_30px_rgba(0,0,0,0.12)]">
            <MegaMenuBody item={openItem} isEditing={isEditing} compact={false} />
            {isEditing && (
              <button
                type="button"
                onClick={() => setOpenIndex(null)}
                className="mt-6 text-xs underline"
              >
                Close menu
              </button>
            )}
          </div>
        </div>
      )}

      {/* ---------- Mobile ---------- */}
      <div className="flex h-[64px] items-center justify-between px-4 lg:hidden">
        <button
          ref={menuButtonRef}
          type="button"
          aria-label={drawerOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={drawerOpen}
          aria-controls={`${uid}-drawer`}
          onClick={() => setDrawerOpen((o) => !o)}
          className="flex h-10 w-10 items-center justify-center text-[#003400] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#003400]"
        >
          <MenuIcon open={drawerOpen} />
        </button>
        <Logo fields={fields} isEditing={isEditing} />
        <BuyNow fields={fields} isEditing={isEditing} className="h-9 px-4 text-[0.95rem]" />
      </div>

      {drawerOpen && (
        <div
          id={`${uid}-drawer`}
          className="max-h-[calc(100svh-64px)] overflow-y-auto border-t border-[#e5dcc8] bg-[#faf5e9] px-4 pb-8 lg:hidden"
        >
          <nav aria-label="Main">
            <ul className="m-0 list-none p-0">
              {navItems.map((item, i) => {
                const f = item.fields ?? {};
                const mega = hasMegaMenu(item, isEditing);
                const isOpen = drawerItem === i;
                const row = cn(
                  serif,
                  'flex w-full items-center justify-between border-0 bg-transparent py-4 text-left text-[1.125rem] font-bold text-[#003400] no-underline'
                );
                return (
                  <li key={item.id ?? i} className="border-b border-[#e5dcc8]">
                    {mega ? (
                      <>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setDrawerItem(isOpen ? null : i)}
                          className={row}
                        >
                          <span>{f.title?.value || item.displayName}</span>
                          <ChevronIcon
                            direction="down"
                            className={cn('h-5 w-5 transition-transform', isOpen && 'rotate-180')}
                          />
                        </button>
                        {isOpen && (
                          <div className="pb-6">
                            {f.link && linkHref(f.link) && (
                              <CompatibleLink
                                field={f.link}
                                className={cn(
                                  serif,
                                  'mb-5 inline-block font-bold text-[#003400] underline underline-offset-4'
                                )}
                              />
                            )}
                            <MegaMenuBody item={item} isEditing={isEditing} compact />
                          </div>
                        )}
                      </>
                    ) : (
                      f.link && (
                        <CompatibleLink field={f.link} className={row}>
                          {f.title?.value || f.link.value?.text || item.displayName}
                        </CompatibleLink>
                      )
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
          <ul className="m-0 mt-6 flex list-none flex-col gap-4 p-0">
            {utilityLinks.map((l, i) => (
              <li key={l.id ?? i}>
                <CompatibleLink field={l.fields!.link!} className={utilityLink} />
              </li>
            ))}
            <li>
              <IconLink field={fields.signInLink} icon={<UserIcon />} isEditing={isEditing} />
            </li>
            <li>
              <IconLink field={fields.searchLink} icon={<SearchIcon />} isEditing={isEditing} />
            </li>
          </ul>
        </div>
      )}
    </header>
  );
};

export const Default = (props: MandaiHeaderProps): JSX.Element => <MandaiHeader props={props} />;
