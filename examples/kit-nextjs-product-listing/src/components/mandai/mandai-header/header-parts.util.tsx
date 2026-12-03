'use client';

import type { FormEvent, JSX, ReactNode } from 'react';
import { useEffect, useId, useRef, useState } from 'react';
import { RichText, Text } from '@sitecore-content-sdk/nextjs';
import type { Field, RichTextField } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import { ChevronIcon, hasValue, linkHref, sans, serif } from '../shared/mandai-shared.util';
import type { MandaiLinkItem } from '../shared/mandai-shared.util';
import type { MandaiNavItem, MandaiNavItemFields, MandaiUtilityItem } from './mandai-header.props';

/*
 * Building blocks for MandaiHeader (kept out of the component map by the .util suffix).
 * Measurements and colours follow mandai.com's header and dropdowns.
 */

export const poppins = sans;
export const poppinsMedium = cn(sans, 'font-medium');

/* ------------------------------------------------------------------------------------------
 * Data helpers
 * --------------------------------------------------------------------------------------- */

export const COLUMN_KEYS = [1, 2, 3] as const;

export interface ColumnData {
  key: string;
  heading?: Field<string>;
  description?: Field<string>;
  links?: RichTextField;
}

const column = (f: MandaiNavItemFields, n: 1 | 2 | 3 | 4): ColumnData => ({
  key: `c${n}`,
  heading: f[`column${n}Heading` as const],
  description: f[`column${n}Description` as const],
  links: f[`column${n}Links` as const],
});

const columnHasContent = (c: ColumnData): boolean =>
  hasValue(c.heading) || hasValue(c.links) || hasValue(c.description);

export const leftColumns = (f: MandaiNavItemFields, isEditing: boolean): ColumnData[] =>
  COLUMN_KEYS.map((n) => column(f, n)).filter((c) => isEditing || columnHasContent(c));

export const rightColumn = (f: MandaiNavItemFields, isEditing: boolean): ColumnData | null => {
  const c = column(f, 4);
  return isEditing || columnHasContent(c) ? c : null;
};

export const hasHighlight = (f: MandaiNavItemFields): boolean =>
  hasValue(f.highlightTitle) || hasValue(f.highlightText) || Boolean(f.highlightImage?.value?.src);

/** Whether an item opens a dropdown. Plain MandaiLink items never do. */
export const hasDropdown = (item: MandaiUtilityItem | undefined, isEditing: boolean): boolean => {
  const f = (item?.fields ?? {}) as MandaiNavItemFields;
  if (!('title' in f) && !('column1Links' in f)) return false; // MandaiLink
  if (isEditing) return true;
  return (
    [1, 2, 3, 4].some((n) => columnHasContent(column(f, n as 1 | 2 | 3 | 4))) ||
    hasValue(f.bottomText) ||
    hasValue(f.bottomLinks) ||
    hasHighlight(f)
  );
};

/** Visible label of a menu entry (title, else link text, else item name). */
export const itemLabel = (item: MandaiUtilityItem): string => {
  const f = (item.fields ?? {}) as MandaiNavItemFields;
  return f.title?.value || f.link?.value?.text || item.displayName || item.name || '';
};

export const itemHref = (item: MandaiUtilityItem): string =>
  linkHref(((item.fields ?? {}) as MandaiNavItemFields).link);

/* ------------------------------------------------------------------------------------------
 * Icons
 * --------------------------------------------------------------------------------------- */

const svg = (path: ReactNode, className = 'h-4 w-4', fill = 'currentColor', stroke?: string) => (
  <svg
    aria-hidden="true"
    focusable="false"
    viewBox="0 0 24 24"
    className={className}
    fill={fill}
    stroke={stroke}
    strokeWidth={stroke ? 2 : undefined}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {path}
  </svg>
);

export const GlobeIcon = ({ className }: { className?: string }): JSX.Element =>
  svg(
    <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm6.9 6h-2.95a15.7 15.7 0 00-1.38-3.56A8.03 8.03 0 0118.9 8zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14a8.2 8.2 0 010-4h3.38a16.5 16.5 0 000 4H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56A8 8 0 015.08 16zm2.95-8H5.08a8 8 0 014.33-3.56A15.7 15.7 0 008.03 8zM12 19.96A14.1 14.1 0 0110.09 16h3.82A14.1 14.1 0 0112 19.96zM14.34 14H9.66a14.7 14.7 0 010-4h4.68a14.7 14.7 0 010 4zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 01-4.33 3.56zM16.36 14a16.5 16.5 0 000-4h3.38a8.2 8.2 0 010 4h-3.38z" />,
    className
  );
export const UserIcon = ({ className }: { className?: string }): JSX.Element =>
  svg(
    <path d="M12 12a5 5 0 100-10 5 5 0 000 10zm0 2c-4.42 0-8 2.24-8 5v3h16v-3c0-2.76-3.58-5-8-5z" />,
    className
  );
export const SearchIcon = ({ className }: { className?: string }): JSX.Element =>
  svg(
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </>,
    className,
    'none',
    'currentColor'
  );
export const CloseIcon = ({ className }: { className?: string }): JSX.Element =>
  svg(<path d="M6 6l12 12M18 6L6 18" />, className ?? 'h-6 w-6', 'none', 'currentColor');
export const MenuIcon = ({ className }: { className?: string }): JSX.Element =>
  svg(<path d="M3 6h18M3 12h18M3 18h18" />, className ?? 'h-7 w-7', 'none', 'currentColor');

/** Small green circle with a chevron (mandai.com highlight cards). */
export const ChevronDot = ({ className }: { className?: string }): JSX.Element => (
  <span
    aria-hidden="true"
    className={cn(
      'inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#003400] text-[#fbebce]',
      className
    )}
  >
    <ChevronIcon className="h-2.5 w-2.5" strokeWidth={3.5} />
  </span>
);

/* ------------------------------------------------------------------------------------------
 * Info tooltip next to a column heading
 * --------------------------------------------------------------------------------------- */

export const InfoTooltip = ({ field }: { field?: Field<string> }): JSX.Element | null => {
  const [open, setOpen] = useState(false);
  const id = useId();
  if (!field || !hasValue(field)) return null;
  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label="More information"
        aria-describedby={id}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            e.stopPropagation();
            setOpen(false);
          }
        }}
        className={cn(
          'flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold leading-none text-[#faf5e9] transition-colors',
          open ? 'bg-[#01722f]' : 'bg-[#727272]',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003400]'
        )}
      >
        <span aria-hidden="true" className="font-[family-name:Georgia,serif]">
          i
        </span>
      </button>
      <span
        role="tooltip"
        id={id}
        className={cn(
          poppins,
          'absolute left-1/2 top-[calc(100%+10px)] z-10 w-[220px] -translate-x-[18%] rounded-[10px] bg-[#01722f] p-5 text-[14px] leading-[1.5] text-[#fef9f0] shadow-[0_4px_4px_rgba(0,0,0,0.08)]',
          open ? 'block' : 'hidden'
        )}
      >
        <Text field={field} />
      </span>
    </span>
  );
};

/* ------------------------------------------------------------------------------------------
 * Rich Text link lists
 * --------------------------------------------------------------------------------------- */

const richLinksDesktop = cn(
  poppinsMedium,
  'text-[14px] leading-[21px] text-[#003400]',
  '[&_ul]:m-0 [&_ul]:list-none [&_ul]:p-0 [&_li]:mb-[18px] [&_li:last-child]:mb-0 [&_p]:m-0 [&_p]:mb-[18px]',
  '[&_a]:inline-flex [&_a]:items-center [&_a]:gap-3 [&_a]:text-[#003400] [&_a]:no-underline [&_a:hover]:underline [&_a]:underline-offset-4',
  '[&_img]:h-8 [&_img]:w-8 [&_img]:shrink-0 [&_img]:object-contain',
  '[&_strong]:font-bold [&_strong]:underline [&_strong]:underline-offset-4'
);

const richLinksMobile = cn(
  poppinsMedium,
  'text-[18px] leading-[27px] text-[#003400]',
  '[&_ul]:m-0 [&_ul]:list-none [&_ul]:p-0 [&_li]:mb-[25px] [&_li:last-child]:mb-0 [&_p]:m-0 [&_p]:mb-[25px]',
  '[&_a]:inline-flex [&_a]:items-center [&_a]:gap-4 [&_a]:text-[#003400] [&_a]:no-underline',
  '[&_img]:h-8 [&_img]:w-8 [&_img]:shrink-0 [&_img]:object-contain',
  '[&_strong]:font-bold [&_strong]:underline [&_strong]:underline-offset-4'
);

export const LinkList = ({
  field,
  isEditing,
  compact,
}: {
  field?: RichTextField;
  isEditing: boolean;
  compact: boolean;
}): JSX.Element | null =>
  field && (isEditing || hasValue(field)) ? (
    <RichText field={field} className={compact ? richLinksMobile : richLinksDesktop} />
  ) : null;

const labelText = cn(poppins, 'm-0 text-[14px] leading-[21px] text-[#626262]');

/* ------------------------------------------------------------------------------------------
 * Highlight card
 * --------------------------------------------------------------------------------------- */

export const HighlightCard = ({
  f,
  isEditing,
  horizontal,
}: {
  f: MandaiNavItemFields;
  isEditing: boolean;
  horizontal: boolean;
}): JSX.Element | null => {
  if (!isEditing && !hasHighlight(f)) return null;
  const href = linkHref(f.highlightLink);
  const body = (
    <>
      {f.highlightImage && (isEditing || f.highlightImage.value?.src) && (
        <span
          className={cn(
            'relative block aspect-[3/2] overflow-hidden rounded-[8px]',
            horizontal ? 'w-[130px] shrink-0' : 'mb-3 w-full'
          )}
        >
          <ImageWrapper
            image={f.highlightImage}
            wrapperClass="absolute inset-0"
            className="h-full w-full object-cover"
            sizes="200px"
          />
        </span>
      )}
      <span className="block min-w-0">
        <span className="flex items-start justify-between gap-2">
          {f.highlightTitle && (
            <Text
              tag="span"
              field={f.highlightTitle}
              className={cn(
                serif,
                'block font-bold leading-[1.3] text-[#003400]',
                horizontal ? 'text-[16px]' : 'text-[14px]'
              )}
            />
          )}
          <ChevronDot className="mt-0.5" />
        </span>
        {f.highlightText && (isEditing || hasValue(f.highlightText)) && (
          <Text
            tag="span"
            field={f.highlightText}
            className={cn(poppins, 'mt-1.5 block text-[12px] leading-[18px] text-[#003400]')}
          />
        )}
        {isEditing && f.highlightLink && (
          <span className="mt-1 block text-[11px]">
            Link: <CompatibleLink field={f.highlightLink} />
          </span>
        )}
      </span>
    </>
  );
  const shell = cn(
    'block rounded-[12px] bg-[#fbebce] p-3 text-[#003400] no-underline',
    horizontal ? 'flex items-start gap-4' : 'w-[200px]',
    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003400]'
  );
  return href && !isEditing ? (
    <a
      href={href}
      target={f.highlightLink?.value?.target || undefined}
      rel={f.highlightLink?.value?.target === '_blank' ? 'noopener noreferrer' : undefined}
      className={shell}
    >
      {body}
    </a>
  ) : (
    <div className={shell}>{body}</div>
  );
};

/* ------------------------------------------------------------------------------------------
 * Desktop dropdown panel
 * --------------------------------------------------------------------------------------- */

const ColumnBlock = ({ c, isEditing }: { c: ColumnData; isEditing: boolean }): JSX.Element => (
  <div className="min-w-[150px] max-w-[260px]">
    {c.heading && (isEditing || hasValue(c.heading)) && (
      <div className="mb-[18px] flex items-center gap-2">
        <Text tag="p" field={c.heading} className={labelText} />
        {!isEditing && <InfoTooltip field={c.description} />}
      </div>
    )}
    {isEditing && c.description && (
      <Text tag="p" field={c.description} className={cn(labelText, 'mb-3 text-[12px] italic')} />
    )}
    <LinkList field={c.links} isEditing={isEditing} compact={false} />
  </div>
);

export const DesktopPanel = ({
  item,
  isEditing,
}: {
  item: MandaiNavItem;
  isEditing: boolean;
}): JSX.Element => {
  const f = item.fields ?? {};
  const cols = leftColumns(f, isEditing);
  const right = rightColumn(f, isEditing);
  const showBottom = isEditing || hasValue(f.bottomText) || hasValue(f.bottomLinks);
  const showRight = Boolean(right) || isEditing || hasHighlight(f);

  return (
    <div className="flex w-max max-w-[calc(100vw-48px)] gap-[60px] rounded-b-[20px] bg-[#faf5e9] p-[52px]">
      <div className="flex flex-col gap-10">
        <div className="flex gap-[60px]">
          {cols.map((c) => (
            <ColumnBlock key={c.key} c={c} isEditing={isEditing} />
          ))}
        </div>
        {showBottom && (
          <div>
            {f.bottomText && (isEditing || hasValue(f.bottomText)) && (
              <Text tag="p" field={f.bottomText} className={cn(labelText, 'mb-[18px]')} />
            )}
            <LinkList field={f.bottomLinks} isEditing={isEditing} compact={false} />
          </div>
        )}
        {isEditing && f.link && (
          <p className="m-0 text-xs text-[#626262]">
            Menu link: <CompatibleLink field={f.link} />
          </p>
        )}
      </div>
      {showRight && (
        <div className="flex flex-col gap-10 border-l-[0.5px] border-[#727272] pl-[60px]">
          {right && <ColumnBlock c={right} isEditing={isEditing} />}
          {(isEditing || hasHighlight(f)) && (
            <div>
              {f.highlightHeading && (isEditing || hasValue(f.highlightHeading)) && (
                <Text tag="p" field={f.highlightHeading} className={cn(labelText, 'mb-[18px]')} />
              )}
              <HighlightCard f={f} isEditing={isEditing} horizontal={false} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------------------------------
 * Language dropdown
 * --------------------------------------------------------------------------------------- */

export const LanguageMenu = ({
  label,
  links,
  isEditing,
  placement,
  className,
}: {
  label?: Field<string>;
  links: MandaiLinkItem[];
  isEditing: boolean;
  placement: 'below' | 'above';
  className?: string;
}): JSX.Element | null => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    // Capture phase + preventDefault so Escape closes only this list, not the mobile menu.
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [open]);

  if (!label || (!isEditing && !hasValue(label))) return null;
  const items = links.filter((l) => l.fields?.link);

  return (
    <div ref={ref} className={cn('relative', className)}>
      <button
        ref={btnRef}
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={`${id}-langs`}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 bg-transparent p-0 text-inherit focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
      >
        <GlobeIcon className="h-4 w-4" />
        <Text tag="span" field={label} />
        <ChevronIcon
          direction="down"
          className={cn(
            'h-3.5 w-3.5 transition-transform',
            placement === 'above' ? (open ? '' : 'rotate-180') : open ? 'rotate-180' : ''
          )}
          strokeWidth={2.5}
        />
      </button>
      {open && (
        <ul
          id={`${id}-langs`}
          className={cn(
            'absolute left-1/2 z-20 m-0 w-[120px] -translate-x-1/2 list-none overflow-hidden p-0 shadow-[0_4px_12px_rgba(0,0,0,0.12)]',
            placement === 'below'
              ? 'top-[calc(100%+10px)] rounded-[10px]'
              : 'bottom-[calc(100%+10px)] rounded-[10px]'
          )}
        >
          {items.map((l, i) => (
            <li key={l.id ?? i}>
              <CompatibleLink
                field={l.fields!.link!}
                className={cn(
                  serif,
                  'block bg-[#fbebce] p-5 text-[16px] leading-none text-[#003400] no-underline hover:bg-[#f6dfb3] focus-visible:bg-[#f6dfb3] focus-visible:outline-none'
                )}
              />
            </li>
          ))}
          {items.length === 0 && (
            <li className="is-empty-hint bg-[#fbebce] p-3 text-xs">
              Pick MandaiLink items in &quot;languageLinks&quot;.
            </li>
          )}
        </ul>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------------------------------
 * Search overlay
 * --------------------------------------------------------------------------------------- */

export const SearchOverlay = ({
  open,
  onClose,
  action,
  placeholder,
  isEditing,
}: {
  open: boolean;
  onClose: () => void;
  action: string;
  placeholder: string;
  isEditing: boolean;
}): JSX.Element | null => {
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

  if (!open) return null;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    if (!term || isEditing || !action) return;
    const sep = action.includes('?') ? '&' : '?';
    window.location.assign(`${action}${sep}search=${encodeURIComponent(term)}`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      className="fixed inset-0 z-[200] flex flex-col"
    >
      <div className="flex h-[84px] shrink-0 items-center justify-center bg-black px-4">
        <form role="search" onSubmit={submit} className="relative w-full max-w-[720px]">
          <label className="sr-only" htmlFor="mandai-search-input">
            Search
          </label>
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#202721]" />
          <input
            ref={input}
            id="mandai-search-input"
            type="search"
            name="search"
            value={q}
            placeholder={placeholder}
            onChange={(e) => setQ(e.target.value)}
            className={cn(
              poppins,
              'h-11 w-full rounded-[10px] border-0 bg-white px-[42px] text-[16px] text-[#202721] outline-none [&::-webkit-search-cancel-button]:hidden',
              'focus-visible:ring-2 focus-visible:ring-[#fc0]'
            )}
          />
          <button
            type="button"
            aria-label="Close search"
            onClick={onClose}
            className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center text-[#202721] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#003400]"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </form>
      </div>
      <button
        type="button"
        aria-label="Close search"
        tabIndex={-1}
        onClick={onClose}
        className="flex-1 cursor-default bg-[#003400]/[70%]"
      />
    </div>
  );
};

/* ------------------------------------------------------------------------------------------
 * Mobile: second-level view of one menu entry
 * --------------------------------------------------------------------------------------- */

export const MobileSubmenu = ({
  item,
  isEditing,
}: {
  item: MandaiNavItem;
  isEditing: boolean;
}): JSX.Element => {
  const f = item.fields ?? {};
  const groups = [...leftColumns(f, isEditing), rightColumn(f, isEditing)].filter(
    (c): c is ColumnData => Boolean(c)
  );
  const [openKey, setOpenKey] = useState<string | null>(groups[0]?.key ?? null);
  const href = itemHref(item);
  const label = itemLabel(item);

  return (
    <div className="px-5 pb-10 pt-2">
      {href ? (
        <a
          href={href}
          className={cn(
            serif,
            'mb-6 flex items-center justify-between text-[18px] font-bold leading-[27px] text-[#003400] underline underline-offset-4'
          )}
        >
          {label}
          <ChevronIcon className="h-6 w-6" strokeWidth={1.5} />
        </a>
      ) : (
        <p className={cn(serif, 'mb-6 text-[18px] font-bold text-[#003400]')}>{label}</p>
      )}

      {groups.map((g) => {
        const isOpen = openKey === g.key;
        const hasHeading = isEditing || hasValue(g.heading);
        if (!hasHeading) {
          return (
            <div key={g.key} className="mb-6">
              <LinkList field={g.links} isEditing={isEditing} compact />
            </div>
          );
        }
        return (
          <div key={g.key} className="mb-5">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenKey(isOpen ? null : g.key)}
              className={cn(
                poppins,
                'flex w-full items-center justify-between bg-transparent p-0 text-left text-[18px] leading-[27px] text-[#202721]'
              )}
            >
              <span>{g.heading?.value || 'Column'}</span>
              <ChevronIcon
                direction="down"
                className={cn('h-5 w-5 transition-transform', isOpen && 'rotate-180')}
              />
            </button>
            {isOpen && (
              <div className="pt-1">
                {g.description && (isEditing || hasValue(g.description)) && (
                  <Text
                    tag="p"
                    field={g.description}
                    className={cn(poppins, 'm-0 mb-6 text-[16px] leading-[24px] text-[#333]')}
                  />
                )}
                <div className={cn(!hasValue(g.description) && 'pt-4', 'pl-3')}>
                  <LinkList field={g.links} isEditing={isEditing} compact />
                </div>
              </div>
            )}
          </div>
        );
      })}

      {(isEditing || hasValue(f.bottomText) || hasValue(f.bottomLinks)) && (
        <div className="mb-6 mt-2">
          {f.bottomText && (isEditing || hasValue(f.bottomText)) && (
            <Text
              tag="p"
              field={f.bottomText}
              className={cn(poppins, 'm-0 mb-4 text-[16px] text-[#626262]')}
            />
          )}
          <LinkList field={f.bottomLinks} isEditing={isEditing} compact />
        </div>
      )}

      {(isEditing || hasHighlight(f)) && (
        <>
          <hr className="my-8 w-[85px] border-0 border-t border-[#202721]" />
          {f.highlightHeading && (isEditing || hasValue(f.highlightHeading)) && (
            <Text
              tag="p"
              field={f.highlightHeading}
              className={cn(poppins, 'm-0 mb-4 text-[18px] text-[#626262]')}
            />
          )}
          <HighlightCard f={f} isEditing={isEditing} horizontal />
        </>
      )}
    </div>
  );
};
