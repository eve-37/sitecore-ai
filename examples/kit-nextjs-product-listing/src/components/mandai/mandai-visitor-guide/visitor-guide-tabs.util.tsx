'use client';

import type { JSX, KeyboardEvent } from 'react';
import { useId, useRef, useState } from 'react';
import { RichText, Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import {
  ArrowLinkContent,
  ChevronIcon,
  hasValue,
  linkHref,
  sans,
  serif,
  type MandaiTeaserItem,
} from '../shared/mandai-shared.util';

/*
 * Tabs from 992px up (4 pill buttons, the panel under them switches instantly), an accordion
 * below (full-width pill buttons with a chevron, the opened panel slides open under its button;
 * clicking the open one keeps it open), as on mandai.com. In Page builder every panel is shown.
 */

const tabLabel = (t: MandaiTeaserItem): string =>
  t.fields?.label?.value || t.fields?.title?.value || t.displayName || t.name || '';

const pill = (active: boolean) =>
  cn(
    serif,
    'relative flex min-h-[47px] w-full items-center justify-center rounded-[60px] border px-5 py-3 text-center text-base font-bold leading-tight transition-colors',
    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003400]',
    active
      ? 'border-transparent bg-[#01722f] text-[#fbebce]'
      : 'border-[#707070] bg-white text-[#003400]'
  );

const Panel = ({ tab, isEditing }: { tab: MandaiTeaserItem; isEditing: boolean }): JSX.Element => {
  const f = tab.fields ?? {};
  const href = linkHref(f.link);
  return (
    <div className="flex flex-col-reverse gap-5 min-[992px]:flex-row min-[992px]:items-center min-[992px]:justify-between min-[992px]:gap-10">
      <div className="min-[992px]:w-[380px] min-[992px]:shrink-0">
        {f.title && (isEditing || hasValue(f.title)) && (
          <Text
            tag="h3"
            field={f.title}
            className={cn(
              serif,
              'm-0 pb-[10px] text-[26px] font-bold leading-[1.2] text-[#003400] min-[992px]:text-[40px]'
            )}
          />
        )}
        {f.body && (isEditing || hasValue(f.body)) && (
          <RichText
            field={f.body}
            className={cn(sans, 'text-base leading-normal text-[#003400] [&_p]:m-0')}
          />
        )}
        {isEditing
          ? f.link && (
              <div className="mt-5 text-xs">
                Link: <CompatibleLink field={f.link} />
              </div>
            )
          : href && (
              <a
                href={href}
                target={f.link?.value?.target || undefined}
                rel={f.link?.value?.target === '_blank' ? 'noopener noreferrer' : undefined}
                className="group/arrow mt-5 inline-block rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#003400]"
              >
                <ArrowLinkContent text={f.link?.value?.text || 'Explore More'} />
              </a>
            )}
      </div>
      <ImageWrapper
        image={f.image}
        wrapperClass="relative aspect-[3/2] w-full overflow-hidden rounded-[20px] min-[992px]:w-[460px] min-[992px]:shrink-0 min-[1200px]:w-[480px]"
        className="absolute inset-0 h-full w-full object-cover"
        sizes="(min-width: 992px) 480px, 90vw"
      />
    </div>
  );
};

export const VisitorGuideTabs = ({
  tabs,
  isEditing,
}: {
  tabs: MandaiTeaserItem[];
  isEditing: boolean;
}): JSX.Element => {
  const [active, setActive] = useState(0);
  const id = useId();
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  if (isEditing) {
    return (
      <div className="flex flex-col gap-10">
        {tabs.map((t, i) => (
          <div key={t.id ?? i}>
            <div className={cn(pill(i === 0), 'mb-6 min-[992px]:max-w-[233px]')}>
              {t.fields?.label ? <Text field={t.fields.label} /> : tabLabel(t)}
            </div>
            <Panel tab={t} isEditing />
          </div>
        ))}
      </div>
    );
  }

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = tabs.length;
    const next =
      e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i - 1 + n) % n : -1;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    btnRefs.current[next]?.focus();
  };

  return (
    <>
      {/* Desktop: tabs */}
      <div className="hidden min-[992px]:block">
        <div role="tablist" className="flex gap-4">
          {tabs.map((t, i) => (
            <button
              key={t.id ?? i}
              ref={(el) => {
                btnRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${i}`}
              aria-selected={i === active}
              aria-controls={`${id}-panel-${i}`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={(e) => onKey(e, i)}
              className={cn(pill(i === active), 'flex-1')}
            >
              {tabLabel(t)}
            </button>
          ))}
        </div>
        {tabs.map((t, i) => (
          <div
            key={t.id ?? i}
            role="tabpanel"
            id={`${id}-panel-${i}`}
            aria-labelledby={`${id}-tab-${i}`}
            hidden={i !== active}
            className="pb-6 pt-[67px]"
          >
            <Panel tab={t} isEditing={false} />
          </div>
        ))}
      </div>

      {/* Mobile and tablet: accordion */}
      <div className="flex flex-col gap-5 px-4 min-[992px]:hidden">
        {tabs.map((t, i) => {
          const open = i === active;
          return (
            <div key={t.id ?? i}>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`${id}-acc-${i}`}
                onClick={() => setActive(i)}
                className={cn(pill(open), 'pr-12')}
              >
                {tabLabel(t)}
                <ChevronIcon
                  direction="down"
                  strokeWidth={2.5}
                  className={cn(
                    'absolute right-5 top-1/2 h-4 w-4 -translate-y-1/2 motion-safe:transition-transform motion-safe:duration-300',
                    open && 'rotate-180'
                  )}
                />
              </button>
              <div
                id={`${id}-acc-${i}`}
                className={cn(
                  'grid motion-safe:transition-[grid-template-rows] motion-safe:duration-[400ms]',
                  open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                )}
                inert={!open}
              >
                <div className="min-h-0 overflow-hidden">
                  <div className="pt-5">
                    <Panel tab={t} isEditing={false} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
};
