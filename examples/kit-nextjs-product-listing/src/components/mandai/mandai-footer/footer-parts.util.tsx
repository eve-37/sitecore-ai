'use client';

import type { JSX } from 'react';
import { useState } from 'react';
import { RichText, Text, type ImageField } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import {
  ChevronIcon,
  hasValue,
  linkHref,
  MaskIcon,
  sans,
  type MandaiFooterColumnItem,
  type MandaiSocialLinkItem,
} from '../shared/mandai-shared.util';
import { footerTitle } from './footer-styles.util';

/* External-link icon after links that open in a new tab (drawn here, cream). */
const externalIcon =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23faf5e9' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M13 4h7v7'/%3E%3Cpath d='M20 4l-9 9'/%3E%3Cpath d='M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5'/%3E%3C/svg%3E\")";

const linkList = cn(
  sans,
  'text-[14px] leading-[21px] text-[#faf5e9]',
  '[&_ul]:m-0 [&_ul]:list-none [&_ul]:p-0 [&_li]:mb-3 [&_li:last-child]:mb-0 [&_p]:m-0',
  '[&_a]:text-[#faf5e9] [&_a]:no-underline [&_a:hover]:opacity-80',
  "[&_a[target]]:after:ml-2 [&_a[target]]:after:inline-block [&_a[target]]:after:h-[14px] [&_a[target]]:after:w-[14px] [&_a[target]]:after:align-[-2px] [&_a[target]]:after:content-['']",
  '[&_a[target]]:after:[background:var(--ext)_center/contain_no-repeat]'
);

/** Link columns: always open from 992px; below, an accordion whose sections start open. */
export const FooterColumns = ({
  columns,
  isEditing,
}: {
  columns: MandaiFooterColumnItem[];
  isEditing: boolean;
}): JSX.Element => {
  // undefined = untouched (open, chevron down as on mandai.com); then true/false.
  const [open, setOpen] = useState<Record<number, boolean>>({});

  const column = (c: MandaiFooterColumnItem, i: number) => {
    const f = c.fields ?? {};
    const state = open[i];
    const expanded = state !== false;
    return (
      <div key={c.id ?? i} className="min-[992px]:w-[180px]">
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setOpen((o) => ({ ...o, [i]: !(o[i] !== false) }))}
          className="flex w-full items-center justify-between px-5 py-4 text-left min-[992px]:hidden"
        >
          <span className={footerTitle}>{f.title?.value}</span>
          <ChevronIcon
            direction="down"
            strokeWidth={3}
            className={cn(
              'h-5 w-5 text-[#fef9f0] motion-safe:transition-transform',
              state === true && 'rotate-180'
            )}
          />
        </button>
        {f.title && (isEditing || hasValue(f.title)) && (
          <Text
            tag="h2"
            field={f.title}
            className={cn(footerTitle, 'hidden pb-3 min-[992px]:block')}
          />
        )}
        <div
          className={cn(
            'grid min-[992px]:block',
            expanded || isEditing ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
            'motion-safe:transition-[grid-template-rows] motion-safe:duration-300'
          )}
        >
          <div className="min-h-0 overflow-hidden min-[992px]:overflow-visible">
            {f.links && (
              <RichText
                field={f.links}
                className={cn(linkList, 'px-5 pb-4 min-[992px]:p-0')}
                style={{ ['--ext' as string]: externalIcon }}
              />
            )}
          </div>
        </div>
      </div>
    );
  };

  const [first, ...rest] = columns;
  return (
    <div className="grid grid-cols-1 min-[992px]:grid-cols-2 min-[992px]:gap-5">
      <div>{first && column(first, 0)}</div>
      <div className="grid grid-cols-1 min-[992px]:grid-cols-3 min-[992px]:gap-5">
        {rest.map((c, i) => column(c, i + 1))}
      </div>
    </div>
  );
};

/** Round social icon; hover/focus turns it yellow with a green glyph and shows any QR code. */
export const SocialLink = ({
  item,
  isEditing,
}: {
  item: MandaiSocialLinkItem;
  isEditing: boolean;
}): JSX.Element => {
  const f = item.fields ?? {};
  const href = linkHref(f.link);
  const label = f.title?.value || f.link?.value?.text || item.displayName || item.name || '';
  const icon = f.icon?.value?.src;
  const qr = f.qrImage?.value?.src;
  const circle =
    'flex h-11 w-11 items-center justify-center rounded-full text-[#faf5e9] transition-colors group-hover:bg-[#ffe88e] group-hover:text-[#003400] group-focus-within:bg-[#ffe88e] group-focus-within:text-[#003400]';
  const glyph = icon ? (
    // 40px wide so wordmark icons (Xiaohongshu) keep their size; square glyphs stay 24px.
    <MaskIcon src={icon} className="h-6 w-10" />
  ) : (
    <span className="text-xs">{label}</span>
  );
  return (
    <div className="group relative flex justify-center">
      {href && !isEditing ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className={cn(circle, 'focus-visible:outline-none')}
        >
          {glyph}
        </a>
      ) : (
        <span tabIndex={qr && !isEditing ? 0 : undefined} aria-label={label} className={circle}>
          {glyph}
        </span>
      )}
      {qr && !isEditing && (
        <span className="pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-10 hidden w-[180px] -translate-x-1/2 rounded-[20px] bg-white p-4 shadow-lg group-focus-within:block group-hover:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt={`${label} QR code`} className="block h-auto w-full" />
        </span>
      )}
      {isEditing && (
        <span className="absolute -bottom-5 whitespace-nowrap text-[10px] text-[#faf5e9]">
          {f.link ? <CompatibleLink field={f.link} /> : label}
        </span>
      )}
    </div>
  );
};

export const AwardLogo = ({ image }: { image?: ImageField }): JSX.Element => (
  <ImageWrapper
    image={image}
    wrapperClass="h-20 w-20 shrink-0 overflow-hidden rounded-[6px]"
    className="h-full w-full object-contain"
    sizes="80px"
  />
);
