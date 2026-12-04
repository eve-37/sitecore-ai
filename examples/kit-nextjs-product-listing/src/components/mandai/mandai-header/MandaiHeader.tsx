'use client';

import type { JSX, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import { ChevronIcon, fontInherit, linkHref, sans, serif } from '../shared/mandai-shared.util';
import {
  CloseIcon,
  DesktopPanel,
  LanguageMenu,
  MenuIcon,
  MobileSubmenu,
  SearchIcon,
  SearchOverlay,
  UserIcon,
  hasDropdown,
  itemHref,
  itemLabel,
} from './header-parts.util';
import type { MandaiHeaderFields, MandaiHeaderProps, MandaiNavItem } from './mandai-header.props';

/**
 * MandaiHeader
 * mandai.com's site header, rebuilt to behave like the original:
 * - Not sticky: it scrolls away with the page.
 * - Desktop (>=1024px): utility menus + logo + language / sign in / search, then the main
 *   menu and a yellow Buy Now pill. Menu entries are links to their landing pages; hovering
 *   (or Space on a focused entry) opens a cream dropdown that sits under the header, aligned
 *   to the content's left edge, or right-aligned to the entry when it would not reach it.
 * - Language opens a small dropdown; Search opens a full-screen search bar (?search=...).
 * - Mobile: menu button, logo, Buy Now and an account button. The menu fills the screen and
 *   drills down one level (back + close), with expandable groups, the highlight card and a
 *   dark bar for language and search at the bottom.
 */

/*
 * The kit's Layout wraps `headless-header` in a `lg:fixed` <header> with a negative bottom
 * margin on mobile (made for headers that float over a hero). Mandai's header is part of the
 * page flow, so while this component is on the page the wrapper is put back in the flow.
 * --header-height lets the masthead fill the rest of the first screen.
 */
const LAYOUT_FIX = `
header:has([data-component="MandaiHeader"]) { position: relative !important; margin-bottom: 0 !important; }
:root:has([data-component="MandaiHeader"]) { --header-height: 70px; }
@media (min-width: 1024px) { :root:has([data-component="MandaiHeader"]) { --header-height: 150px; } }
`;

type OpenKey = string | null;

const utilityText = cn(sans, 'text-[14px] leading-[21px] text-[#202721]');

const Wordmark = ({ small }: { small?: boolean }): JSX.Element => (
  <span className={cn(serif, 'flex flex-col items-center leading-none text-[#003400]')}>
    <span className={cn('font-bold tracking-tight', small ? 'text-[1.35rem]' : 'text-[1.9rem]')}>
      Mandai
    </span>
    <span
      className={cn(
        'mt-0.5 font-bold uppercase tracking-[0.06em]',
        small ? 'text-[0.45rem]' : 'text-[0.6rem]'
      )}
    >
      Wildlife Reserve
    </span>
  </span>
);

const Logo = ({
  fields,
  isEditing,
  small,
}: {
  fields: MandaiHeaderFields;
  isEditing: boolean;
  small?: boolean;
}): JSX.Element => {
  const hasImage = Boolean(fields.logo?.value?.src);
  const size = small ? 'h-[30px] w-[76px]' : 'h-[44px] w-[112px]';
  const mark = hasImage ? (
    <span className={cn('relative block', size)}>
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
      <Wordmark small={small} />
      {isEditing && !small && (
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
  if (isEditing) return <span className="flex items-center">{mark}</span>;
  return (
    <a
      href={linkHref(fields.logoLink) || '/'}
      aria-label={fields.logoLink?.value?.text || 'Mandai Wildlife Reserve home'}
      className="flex items-center rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#003400]"
    >
      {mark}
    </a>
  );
};

const buyNowClass = cn(
  serif,
  'inline-flex items-center justify-center rounded-full bg-[#fc0] font-bold text-[#003400] no-underline transition-colors hover:bg-[#ffe88e]',
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003400]'
);

const MandaiHeader = ({ props }: { props: MandaiHeaderProps }): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  const [openKey, setOpenKey] = useState<OpenKey>(null);
  const [panelLeft, setPanelLeft] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileLevel, setMobileLevel] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileCloseRef = useRef<HTMLButtonElement>(null);

  const cancelClose = () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  const scheduleClose = useCallback(() => {
    if (isEditing) return;
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpenKey(null), 150);
  }, [isEditing]);

  // Place the open dropdown: content's left edge, or right-aligned to its entry if needed.
  useLayoutEffect(() => {
    if (!openKey) return;
    const container = containerRef.current;
    const panel = panelRef.current;
    const entry = container?.querySelector<HTMLElement>(`[data-menu-key="${openKey}"]`);
    if (!container || !panel || !entry) return;
    const entryRight = entry.getBoundingClientRect().right - container.getBoundingClientRect().left;
    setPanelLeft(Math.max(0, Math.round(entryRight - panel.offsetWidth)));
  }, [openKey]);

  // Escape closes the dropdown and returns focus to its entry; a click outside closes it.
  useEffect(() => {
    if (!openKey) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      const entry = containerRef.current?.querySelector<HTMLElement>(
        `[data-menu-key="${openKey}"] [data-menu-trigger]`
      );
      setOpenKey(null);
      entry?.focus();
    };
    const onDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenKey(null);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [openKey]);

  // Mobile menu: lock page scroll, focus the close button, Escape closes.
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    mobileCloseRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !searchOpen && !e.defaultPrevented) {
        setMobileOpen(false);
        setMobileLevel(null);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen, searchOpen]);

  useEffect(() => () => cancelClose(), []);

  const closeSearch = useCallback(() => setSearchOpen(false), []);

  if (!fields) return <NoDataFallback componentName="MandaiHeader" />;

  const navItems = (fields.navItems ?? []).filter((n) => n?.fields);
  const utilityItems = (fields.utilityLinks ?? []).filter((n) => n?.fields);
  const languageLinks = (fields.languageLinks ?? []).filter((n) => n?.fields);
  const searchHref = linkHref(fields.searchLink);
  const searchLabel = fields.searchLink?.value?.text || 'Search';
  const allItems = [
    ...utilityItems.map((it, i) => ({ key: `u${i}`, item: it as MandaiNavItem })),
    ...navItems.map((it, i) => ({ key: `n${i}`, item: it })),
  ];
  const mobileItem = allItems.find((x) => x.key === mobileLevel)?.item;

  /** One top-level entry (desktop), with its dropdown rendered inside for natural tab order. */
  const renderEntry = (key: string, item: MandaiNavItem, variant: 'nav' | 'utility') => {
    const dropdown = hasDropdown(item, isEditing);
    const isOpen = openKey === key;
    const href = itemHref(item);
    const label = itemLabel(item);
    const f = item.fields ?? {};
    const textClass =
      variant === 'nav'
        ? cn(
            serif,
            'text-[16px] font-bold leading-6 text-[#003400] no-underline underline-offset-[6px] decoration-1 hover:underline',
            isOpen && 'underline'
          )
        : cn(utilityText, 'no-underline underline-offset-4 hover:underline', isOpen && 'underline');

    const onKeyDown = (e: ReactKeyboardEvent<HTMLElement>) => {
      if (!dropdown) return;
      if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        setOpenKey(isOpen ? null : key);
      }
    };

    return (
      <li
        key={key}
        data-menu-key={key}
        onMouseEnter={() => {
          if (isEditing) return;
          cancelClose();
          setOpenKey(dropdown ? key : null);
        }}
        onMouseLeave={scheduleClose}
      >
        {isEditing ? (
          <span className="inline-flex items-center gap-1">
            {f.title ? (
              <Text tag="span" field={f.title} className={textClass} />
            ) : f.link ? (
              <CompatibleLink field={f.link} className={textClass} />
            ) : (
              <span className={textClass}>{label}</span>
            )}
            {dropdown && (
              <button
                type="button"
                aria-expanded={isOpen}
                aria-label={`${isOpen ? 'Close' : 'Open'} ${label} menu`}
                onClick={() => setOpenKey(isOpen ? null : key)}
                className="rounded px-1 text-[#003400] hover:bg-[#003400]/[10%]"
              >
                <ChevronIcon
                  direction="down"
                  className={cn('h-3.5 w-3.5', isOpen && 'rotate-180')}
                  strokeWidth={2.5}
                />
              </button>
            )}
          </span>
        ) : href ? (
          <a
            href={href}
            data-menu-trigger=""
            aria-haspopup={dropdown ? 'true' : undefined}
            aria-expanded={dropdown ? isOpen : undefined}
            target={f.link?.value?.target || undefined}
            onKeyDown={onKeyDown}
            className={cn(
              textClass,
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#003400]'
            )}
          >
            {label}
          </a>
        ) : (
          <button
            type="button"
            data-menu-trigger=""
            aria-haspopup={dropdown ? 'true' : undefined}
            aria-expanded={dropdown ? isOpen : undefined}
            onClick={() => dropdown && setOpenKey(isOpen ? null : key)}
            onKeyDown={onKeyDown}
            className={cn(textClass, 'border-0 bg-transparent p-0')}
          >
            {label}
          </button>
        )}

        {isOpen && dropdown && (
          <div
            ref={panelRef}
            onMouseEnter={cancelClose}
            style={{ left: panelLeft }}
            className={cn('absolute z-40', variant === 'nav' ? 'top-full' : 'top-[74px]')}
          >
            <DesktopPanel item={item} isEditing={isEditing} />
          </div>
        )}
      </li>
    );
  };

  const searchButton = (className: string, iconClass = 'h-4 w-4') =>
    fields.searchLink && (isEditing || searchHref) ? (
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setSearchOpen(true)}
        className={cn(
          'inline-flex items-center gap-1.5 border-0 bg-transparent p-0 text-inherit focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current',
          className
        )}
      >
        <SearchIcon className={iconClass} />
        <span>{searchLabel}</span>
      </button>
    ) : null;

  const closeMobile = () => {
    setMobileOpen(false);
    setMobileLevel(null);
    menuButtonRef.current?.focus();
  };

  return (
    <div
      data-component="MandaiHeader"
      id={params?.RenderingIdentifier}
      className={cn(
        'component mandai-header relative z-50 w-full bg-[#faf5e9]',
        fontInherit,
        params?.styles
      )}
    >
      <style dangerouslySetInnerHTML={{ __html: LAYOUT_FIX }} />

      {/* ------------------------------ Desktop ------------------------------ */}
      <div
        ref={containerRef}
        className="relative mx-auto hidden w-[calc(100%-48px)] max-w-[1180px] lg:block"
      >
        <div className="grid h-[74px] grid-cols-[1fr_auto_1fr] items-center">
          <ul className="m-0 flex list-none items-center gap-6 p-0">
            {utilityItems.map((it, i) => renderEntry(`u${i}`, it as MandaiNavItem, 'utility'))}
            {isEditing && utilityItems.length === 0 && (
              <li className="is-empty-hint text-xs">
                Pick MandaiNavItem items in &quot;utilityLinks&quot;.
              </li>
            )}
          </ul>
          <Logo fields={fields} isEditing={isEditing} />
          <div className={cn(utilityText, 'flex items-center justify-end gap-6')}>
            <LanguageMenu
              label={fields.languageLabel}
              links={languageLinks}
              isEditing={isEditing}
              placement="below"
            />
            {fields.signInLink && (isEditing || linkHref(fields.signInLink)) && (
              <span className="inline-flex items-center gap-1.5">
                <UserIcon className="h-4 w-4" />
                <CompatibleLink
                  field={fields.signInLink}
                  className="text-inherit no-underline underline-offset-4 hover:underline"
                />
              </span>
            )}
            {searchButton('')}
          </div>
        </div>

        <nav aria-label="Main" className="flex h-[76px] items-center justify-between gap-6">
          <ul className="m-0 flex list-none items-center gap-[2.6rem] p-0">
            {navItems.map((it, i) => renderEntry(`n${i}`, it, 'nav'))}
            {isEditing && navItems.length === 0 && (
              <li className="is-empty-hint text-sm">
                Pick MandaiNavItem items in &quot;navItems&quot;.
              </li>
            )}
          </ul>
          {fields.buyNowLink && (isEditing || linkHref(fields.buyNowLink)) && (
            <CompatibleLink
              field={fields.buyNowLink}
              className={cn(buyNowClass, 'h-[42px] px-6 text-[18px]')}
            />
          )}
        </nav>
      </div>

      {/* ------------------------------ Mobile ------------------------------- */}
      <div className="flex h-[70px] items-center gap-4 px-5 lg:hidden">
        <button
          ref={menuButtonRef}
          type="button"
          aria-label="Menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen(true)}
          className="flex h-8 w-10 items-center justify-center border-0 bg-transparent p-0 text-[#003400] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#003400]"
        >
          <MenuIcon />
        </button>
        <Logo fields={fields} isEditing={isEditing} small />
        <div className="ml-auto flex items-center gap-4">
          {fields.buyNowLink && (isEditing || linkHref(fields.buyNowLink)) && (
            <CompatibleLink
              field={fields.buyNowLink}
              className={cn(buyNowClass, 'h-11 px-4 text-[15px]')}
            />
          )}
          {linkHref(fields.signInLink) && !isEditing && (
            <a
              href={linkHref(fields.signInLink)}
              aria-label={fields.signInLink?.value?.text || 'Sign in'}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#202721] text-[#003400] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003400]"
            >
              <UserIcon className="h-5 w-5" />
            </a>
          )}
        </div>
      </div>

      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-[150] flex flex-col bg-[#faf5e9] lg:hidden"
        >
          <div className="flex h-[70px] shrink-0 items-center gap-4 px-5">
            {mobileItem ? (
              <>
                <button
                  type="button"
                  aria-label="Back"
                  onClick={() => setMobileLevel(null)}
                  className="flex h-8 w-8 items-center justify-center border-0 bg-transparent p-0 text-[#003400]"
                >
                  <ChevronIcon direction="left" className="h-7 w-7" strokeWidth={2} />
                </button>
                <button
                  ref={mobileCloseRef}
                  type="button"
                  aria-label="Close menu"
                  onClick={closeMobile}
                  className="ml-auto flex h-8 w-8 items-center justify-center border-0 bg-transparent p-0 text-[#003400]"
                >
                  <CloseIcon className="h-7 w-7" />
                </button>
              </>
            ) : (
              <>
                <button
                  ref={mobileCloseRef}
                  type="button"
                  aria-label="Close menu"
                  onClick={closeMobile}
                  className="flex h-8 w-10 items-center justify-center border-0 bg-transparent p-0 text-[#003400]"
                >
                  <CloseIcon className="h-7 w-7" />
                </button>
                <Logo fields={fields} isEditing={isEditing} small />
                <div className="ml-auto flex items-center gap-4">
                  {linkHref(fields.buyNowLink) && fields.buyNowLink && (
                    <CompatibleLink
                      field={fields.buyNowLink}
                      className={cn(buyNowClass, 'h-11 px-4 text-[15px]')}
                    />
                  )}
                  {linkHref(fields.signInLink) && (
                    <a
                      href={linkHref(fields.signInLink)}
                      aria-label={fields.signInLink?.value?.text || 'Sign in'}
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-[#202721] text-[#003400]"
                    >
                      <UserIcon className="h-5 w-5" />
                    </a>
                  )}
                </div>
              </>
            )}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto pb-[60px]">
            {mobileItem ? (
              <MobileSubmenu key={mobileLevel} item={mobileItem} isEditing={isEditing} />
            ) : (
              <nav aria-label="Main" className="px-5 pt-2">
                <ul className="m-0 list-none p-0">
                  {navItems.map((it, i) => (
                    <MobileRow
                      key={`n${i}`}
                      label={itemLabel(it)}
                      href={itemHref(it)}
                      dropdown={hasDropdown(it, isEditing)}
                      onOpen={() => setMobileLevel(`n${i}`)}
                      className={cn(serif, 'text-[18px] font-bold text-[#003400]')}
                    />
                  ))}
                </ul>
                {utilityItems.length > 0 && (
                  <>
                    <hr className="my-6 w-[60px] border-0 border-t border-[#202721]" />
                    <ul className="m-0 list-none p-0">
                      {utilityItems.map((it, i) => (
                        <MobileRow
                          key={`u${i}`}
                          label={itemLabel(it)}
                          href={itemHref(it)}
                          dropdown={hasDropdown(it, isEditing)}
                          onOpen={() => setMobileLevel(`u${i}`)}
                          className={cn(sans, 'text-[18px] text-[#202721]')}
                        />
                      ))}
                    </ul>
                  </>
                )}
              </nav>
            )}
          </div>

          <div
            className={cn(
              sans,
              'absolute inset-x-0 bottom-0 flex h-[42px] items-center justify-around bg-[#202721] text-[16px] text-[#fbebce]'
            )}
          >
            <LanguageMenu
              label={fields.languageLabel}
              links={languageLinks}
              isEditing={isEditing}
              placement="above"
            />
            {searchButton('', 'h-4 w-4')}
          </div>
        </div>
      )}

      <SearchOverlay
        open={searchOpen}
        onClose={closeSearch}
        action={searchHref}
        placeholder={fields.searchPlaceholder?.value || ''}
        isEditing={isEditing}
      />
    </div>
  );
};

const MobileRow = ({
  label,
  href,
  dropdown,
  onOpen,
  className,
}: {
  label: string;
  href: string;
  dropdown: boolean;
  onOpen: () => void;
  className: string;
}): JSX.Element => {
  const row = cn(
    'flex w-full items-center justify-between border-0 bg-transparent py-3 text-left leading-[27px] no-underline',
    className
  );
  const chevron = <ChevronIcon className="h-6 w-6 shrink-0" strokeWidth={1.5} />;
  return (
    <li>
      {dropdown ? (
        <button type="button" onClick={onOpen} className={row}>
          <span>{label}</span>
          {chevron}
        </button>
      ) : (
        <a href={href || undefined} className={row}>
          <span>{label}</span>
          {chevron}
        </a>
      )}
    </li>
  );
};

export const Default = (props: MandaiHeaderProps): JSX.Element => <MandaiHeader props={props} />;
