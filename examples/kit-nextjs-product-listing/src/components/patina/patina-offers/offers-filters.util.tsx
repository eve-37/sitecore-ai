'use client';

import type { JSX, KeyboardEvent } from 'react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import {
  OfferGrid,
  getDestinationKey,
  getDestinationLabel,
  getOfferType,
  sans,
} from './offer-card.util';
import type { PatinaOfferItem } from './patina-offers.props';

type Option = { value: string; label: string };

const ALL = '';

/**
 * Pill dropdown modelled on patinahotels.com/offers: white bordered pill with a chevron,
 * dark frosted menu. Keyboard: Enter/Space/ArrowDown opens, arrows move, Enter selects,
 * Escape closes; click outside closes.
 */
const FilterSelect = ({
  label,
  allLabel,
  options,
  value,
  onChange,
}: {
  label: string;
  allLabel: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
}): JSX.Element => {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const all: Option[] = useMemo(
    () => [{ value: ALL, label: allLabel }, ...options],
    [allLabel, options]
  );
  const current = all.find((o) => o.value === value) ?? all[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const choose = (i: number) => {
    onChange(all[i].value);
    setOpen(false);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!open && ['Enter', ' ', 'ArrowDown'].includes(e.key)) {
      e.preventDefault();
      setActive(Math.max(0, all.indexOf(current)));
      setOpen(true);
      return;
    }
    if (!open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(all.length - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(active);
    }
  };

  return (
    <div ref={rootRef} className="relative w-full sm:w-80">
      <button
        type="button"
        aria-label={`${label}: ${current.label}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => {
          setActive(Math.max(0, all.indexOf(current)));
          setOpen((o) => !o);
        }}
        onKeyDown={onKeyDown}
        className={cn(
          sans,
          'flex h-[53px] w-full items-center justify-between rounded-full border bg-white px-6 text-left text-base text-[#333] transition-colors',
          open ? 'border-[#333]' : 'border-neutral-300 hover:border-[#333]',
          'focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#333]'
        )}
      >
        <span>{current.label}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 12 8"
          className={cn('h-2 w-3 transition-transform duration-200', open && 'rotate-180')}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
        >
          <path d="M1 1.5l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label={label}
          className={cn(
            sans,
            'absolute left-0 right-0 top-[calc(100%+8px)] z-30 m-0 list-none overflow-hidden rounded-xl bg-[#3e3a36]/[95%] p-2 text-white shadow-lg backdrop-blur-md'
          )}
        >
          {all.map((o, i) => (
            <li
              key={o.value || 'all'}
              role="option"
              aria-selected={o.value === value}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(i);
              }}
              className={cn(
                'cursor-pointer rounded-lg px-4 py-3 text-base',
                i === active && 'bg-white/[10%]',
                o.value === value && 'font-semibold'
              )}
            >
              {o.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const unique = (
  items: PatinaOfferItem[],
  key: (i: PatinaOfferItem) => string,
  label: (i: PatinaOfferItem) => string
): Option[] => {
  const seen = new Map<string, string>();
  for (const item of items) {
    const k = key(item);
    const l = label(item);
    if (k && l && !seen.has(k)) seen.set(k, l);
  }
  return [...seen].map(([value, l]) => ({ value, label: l }));
};

/** Filter bar + grid. Options are derived from the offers themselves, in order of appearance. */
export const FilterableOfferGrid = ({
  items,
  isEditing,
}: {
  items: PatinaOfferItem[];
  isEditing: boolean;
}): JSX.Element => {
  const [destination, setDestination] = useState(ALL);
  const [offerType, setOfferType] = useState(ALL);

  const destinations = useMemo(
    () => unique(items, getDestinationKey, getDestinationLabel),
    [items]
  );
  const offerTypes = useMemo(
    () => unique(items, (i) => getOfferType(i).toLowerCase(), getOfferType),
    [items]
  );

  // In Page builder every card stays visible so all of them remain editable.
  const visible = isEditing
    ? items
    : items.filter(
        (i) =>
          (destination === ALL || getDestinationKey(i) === destination) &&
          (offerType === ALL || getOfferType(i).toLowerCase() === offerType)
      );

  return (
    <>
      {(destinations.length > 0 || offerTypes.length > 0) && (
        <div className="mx-auto mb-10 flex max-w-[660px] flex-col items-center justify-center gap-4 sm:mb-10 sm:flex-row">
          {destinations.length > 0 && (
            <FilterSelect
              label="Destination"
              allLabel="All Destinations"
              options={destinations}
              value={destination}
              onChange={setDestination}
            />
          )}
          {offerTypes.length > 0 && (
            <FilterSelect
              label="Offer type"
              allLabel="All Offers"
              options={offerTypes}
              value={offerType}
              onChange={setOfferType}
            />
          )}
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {visible.length} {visible.length === 1 ? 'offer' : 'offers'} shown
      </p>

      {visible.length > 0 ? (
        <OfferGrid items={visible} isEditing={isEditing} />
      ) : (
        <div className={cn(sans, 'py-16 text-center text-base text-[#333]')}>
          <p>No offers match these filters.</p>
          <button
            type="button"
            onClick={() => {
              setDestination(ALL);
              setOfferType(ALL);
            }}
            className="mt-4 text-[0.9rem] uppercase tracking-[0.15em] underline underline-offset-4"
          >
            Show all offers
          </button>
        </div>
      )}
    </>
  );
};
