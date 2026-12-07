'use client';

import { useEffect, useId, useMemo, useRef, useState, type JSX, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { ChevronIcon, sans, serif } from '../shared/mandai-shared.util';

export interface ListingLabels {
  filterLabel: string;
  filterTitle: string;
  apply: string;
  clear: string;
  allFilters: string;
  close: string;
  results: string;
  pagination: string;
  noResult: string;
  noResultButton: string;
}

export interface ListingCard {
  key: string;
  tag: string;
  node: ReactNode;
}

const XIcon = ({ className }: { className?: string }): JSX.Element => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    className={className ?? 'h-4 w-4'}
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
  >
    <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
  </svg>
);

const ResetIcon = (): JSX.Element => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      d="M4 4v6h6M20 20v-6h-6M5.5 15a7 7 0 0 0 12.3 2.2M18.5 9A7 7 0 0 0 6.2 6.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Page numbers with ellipses, as mandai.com's simple pagination (1 2 3 … 9). */
const pageList = (current: number, total: number): (number | '…')[] => {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set(
    [1, total, current - 1, current, current + 1].filter((p) => p >= 1 && p <= total)
  );
  if (current <= 3) [2, 3].forEach((p) => set.add(p));
  if (current >= total - 2) [total - 2, total - 1].forEach((p) => set.add(p));
  const sorted = [...set].sort((a, b) => a - b);
  const out: (number | '…')[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push('…');
    out.push(p);
  });
  return out;
};

const naturalSort = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });

/**
 * mandai.com "md-dining-outlet" listing: a filter dropdown with checkboxes (Apply / Clear
 * Selection), removable chips for the applied filters, a live result count, the card grid and
 * a pager. Below 992px the filter lives in a slide-up panel opened from a bar fixed to the
 * bottom of the screen.
 */
export const MembershipFilter = ({
  cards,
  labels,
  pageSize,
  noResultImage,
}: {
  cards: ListingCard[];
  labels: ListingLabels;
  pageSize: number;
  noResultImage?: ReactNode;
}): JSX.Element => {
  const id = useId();
  const options = useMemo(
    () => [...new Set(cards.map((c) => c.tag).filter(Boolean))].sort(naturalSort),
    [cards]
  );
  const [open, setOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [draft, setDraft] = useState<string[]>([]);
  const [applied, setApplied] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [barHidden, setBarHidden] = useState(false);
  const [mExp, setMExp] = useState(false);
  const itemRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);

  const visible = applied.length ? cards.filter((c) => applied.includes(c.tag)) : cards;
  const total = visible.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize;
  const shown = visible.slice(start, start + pageSize);

  const apply = (next: string[]) => {
    setApplied(next);
    setDraft(next);
    setPage(1);
    setOpen(false);
    setPanelOpen(false);
  };
  const toggleDraft = (v: string) =>
    setDraft((d) => (d.includes(v) ? d.filter((x) => x !== v) : [...d, v]));
  const changed = draft.length !== applied.length || draft.some((d) => !applied.includes(d));

  // Close the desktop dropdown on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!itemRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Mobile panel: lock page scroll, Escape closes.
  useEffect(() => {
    if (!panelOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPanelOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [panelOpen]);

  // Mobile bar slides away once the page is scrolled past the results info (mandai.com).
  useEffect(() => {
    const onScroll = () => {
      const el = infoRef.current;
      if (!el) return;
      setBarHidden(el.getBoundingClientRect().top + window.scrollY - 100 < window.scrollY);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const titleText = labels.filterTitle + (applied.length ? `(${applied.length})` : '');
  const resetBtn = (onClick: () => void, extra?: string) => (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        serif,
        'inline-flex items-center gap-2 text-base font-bold text-[#003400] underline-offset-2 hover:underline',
        extra
      )}
    >
      <ResetIcon /> {labels.clear}
    </button>
  );
  const applyBtn = (onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        serif,
        'h-11 min-w-[85px] rounded-[30px] px-5 text-base font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003400]',
        changed ? 'bg-[#fc0] text-[#003400]' : 'bg-[#e6e6e6] text-[#333]'
      )}
    >
      {labels.apply}
    </button>
  );
  const optionList = (
    <fieldset className="m-0 border-0 p-0">
      <legend className="sr-only">{labels.filterTitle}</legend>
      <div className="flex flex-col gap-5">
        {options.map((o, i) => {
          const oid = `${id}-o${i}`;
          return (
            <div
              key={o}
              className={cn(
                sans,
                'flex items-center gap-[10px] text-sm leading-[18.2px] text-[#333]'
              )}
            >
              <span className="relative inline-flex h-5 w-5 shrink-0">
                <input
                  id={oid}
                  type="checkbox"
                  checked={draft.includes(o)}
                  onChange={() => toggleDraft(o)}
                  className="peer m-0 h-5 w-5 cursor-pointer appearance-none rounded-[4px] border border-[#01722f] bg-white checked:bg-[#01722f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003400]"
                />
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="pointer-events-none absolute inset-0 hidden h-5 w-5 p-[3px] text-white peer-checked:block"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={3}
                >
                  <path d="M5 12l5 5L19 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <label htmlFor={oid} className="cursor-pointer">
                {o}
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
  const pillTitle = (active: boolean, onClick: () => void, expanded: boolean, controls: string) => (
    <button
      type="button"
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={onClick}
      className={cn(
        serif,
        'relative inline-flex items-center rounded-[50px] border-2 border-[#003400] py-[10px] pl-[30px] pr-[45px] text-base font-bold leading-[21px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003400]',
        active ? 'border-[#01722f] bg-[#01722f] text-[#fbebce]' : 'bg-white text-[#003400]'
      )}
    >
      {titleText}
      <ChevronIcon
        direction="down"
        className={cn(
          'absolute right-5 top-1/2 h-4 w-4 -translate-y-1/2 transition-transform',
          expanded && 'rotate-180'
        )}
        strokeWidth={2.5}
      />
    </button>
  );

  return (
    <div className="mx-auto max-w-[1180px] px-2 pb-5 min-[992px]:px-2">
      {/* Desktop filter row */}
      <div
        className="hidden pb-10 pt-5 min-[992px]:flex min-[992px]:items-start min-[992px]:gap-5"
        role="group"
        aria-labelledby={`${id}-label`}
      >
        <div id={`${id}-label`} className={cn(serif, 'pt-[10px] text-base font-bold text-[#333]')}>
          {labels.filterLabel}
        </div>
        <div ref={itemRef} className="relative">
          {pillTitle(open, () => setOpen((o) => !o), open, `${id}-panel`)}
          <div
            id={`${id}-panel`}
            hidden={!open}
            className="absolute left-0 top-[calc(100%+10px)] z-[9] w-[310px] rounded-[15px] bg-white p-[30px] shadow-[0_0_10px_rgba(0,0,0,0.35)]"
          >
            {optionList}
            <div className="mt-[30px] flex items-center justify-end gap-5">
              {draft.length > 0 && resetBtn(() => setDraft([]))}
              {applyBtn(() => apply(draft))}
            </div>
          </div>
        </div>
      </div>

      {/* Applied filters */}
      {applied.length > 0 && (
        <div
          role="group"
          aria-label="Selected filters"
          className="flex flex-wrap items-center gap-5 border-t border-[#003400] pb-[23px] pt-10 max-[991px]:mt-5"
        >
          <ul className="m-0 flex list-none flex-wrap gap-5 p-0">
            {applied.map((a) => (
              <li key={a}>
                <button
                  type="button"
                  aria-label={`Remove ${a} filter`}
                  onClick={() => apply(applied.filter((x) => x !== a))}
                  className={cn(
                    serif,
                    'relative rounded-[4px] bg-[#fbebce] py-[10px] pl-[10px] pr-10 text-base font-bold leading-[21px] text-[#003400]'
                  )}
                >
                  {a}
                  <XIcon className="absolute right-[10px] top-1/2 h-4 w-4 -translate-y-1/2" />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => apply([])}
            className={cn(
              serif,
              'rounded-[4px] border border-[#003400] p-[10px] text-base font-bold leading-[21px] text-[#003400]'
            )}
          >
            {labels.clear}
          </button>
        </div>
      )}

      <div
        role="status"
        className={cn(serif, 'pb-[35px] text-base font-bold leading-[21px] text-[#333]')}
      >
        <span>{total}</span> {labels.results}
      </div>

      {total === 0 ? (
        <div className="flex flex-col items-center gap-5 py-10 text-center">
          {noResultImage}
          <p className={cn(serif, 'm-0 text-[20px] text-[#003400]')}>{labels.noResult}</p>
          <button
            type="button"
            onClick={() => apply([])}
            className={cn(serif, 'h-11 rounded-[30px] bg-[#fc0] px-5 font-bold text-[#003400]')}
          >
            {labels.noResultButton}
          </button>
        </div>
      ) : (
        <ul className="m-0 -mx-[18px] flex list-none flex-wrap p-0">
          {shown.map((c) => (
            <li
              key={c.key}
              className="mb-10 flex w-full px-[18px] min-[768px]:w-1/2 min-[992px]:w-1/3"
            >
              {c.node}
            </li>
          ))}
        </ul>
      )}

      <div ref={infoRef}>
        {total > 0 && (
          <div
            className={cn(
              serif,
              'pb-10 pt-5 text-center text-[20px] font-bold leading-[26px] text-[#003400]'
            )}
          >
            {labels.pagination
              .replace('{s}', String(start + 1))
              .replace('{e}', String(Math.min(start + pageSize, total)))
              .replace('{t}', String(total))}
          </div>
        )}
        {pages > 1 && (
          <nav aria-label="Pagination" className="flex items-center justify-center pb-5">
            {page > 1 && (
              <button
                type="button"
                aria-label="Previous page"
                onClick={() => setPage(page - 1)}
                className="mr-5 flex h-[45px] w-[45px] items-center justify-center rounded-full text-[#003400]"
              >
                <ChevronIcon direction="left" className="h-4 w-4" strokeWidth={2.5} />
              </button>
            )}
            <ul className="m-0 flex list-none gap-5 p-0">
              {pageList(page, pages).map((p, i) => (
                <li key={i}>
                  {p === '…' ? (
                    <span
                      className={cn(
                        serif,
                        'inline-flex h-[45px] w-[45px] items-center justify-center text-[#003400]'
                      )}
                    >
                      …
                    </span>
                  ) : p === page ? (
                    <span
                      aria-current="page"
                      className={cn(
                        serif,
                        'inline-flex h-[45px] w-[45px] items-center justify-center rounded-full bg-[#003400] text-[#faf5e9]'
                      )}
                    >
                      {p}
                    </span>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Show page ${p}`}
                      onClick={() => setPage(p)}
                      className={cn(
                        serif,
                        'inline-flex h-[45px] w-[45px] items-center justify-center rounded-full border-2 border-transparent text-[#003400] hover:border-[#003400]'
                      )}
                    >
                      {p}
                    </button>
                  )}
                </li>
              ))}
            </ul>
            {page < pages && (
              <button
                type="button"
                aria-label="Next page"
                onClick={() => setPage(page + 1)}
                className="ml-5 flex h-[45px] w-[45px] items-center justify-center rounded-full text-[#003400]"
              >
                <ChevronIcon direction="right" className="h-4 w-4" strokeWidth={2.5} />
              </button>
            )}
          </nav>
        )}
      </div>

      {/* Mobile: bar fixed to the bottom of the screen */}
      <div
        className={cn(
          'fixed inset-x-0 bottom-0 z-[50] flex items-center justify-end gap-5 bg-white p-5 transition-transform duration-300 min-[992px]:hidden',
          (barHidden || panelOpen) && 'translate-y-full'
        )}
      >
        {applied.length > 0 && resetBtn(() => apply([]))}
        <button
          type="button"
          aria-expanded={panelOpen}
          aria-controls={`${id}-mpanel`}
          onClick={() => {
            setDraft(applied);
            setPanelOpen(true);
          }}
          className={cn(
            serif,
            'inline-flex h-11 items-center gap-2 rounded-[30px] border-2 border-[#003400] px-[30px] text-base font-bold text-[#003400]'
          )}
        >
          {labels.allFilters}
          {applied.length > 0 && <span>({applied.length})</span>}
        </button>
      </div>

      {/* Mobile: slide-up filter panel */}
      <div
        id={`${id}-mpanel`}
        role="dialog"
        aria-modal="true"
        aria-label={labels.filterLabel}
        inert={!panelOpen}
        className={cn(
          'fixed inset-x-0 bottom-0 top-[84px] z-[999] flex flex-col rounded-t-[20px] bg-white transition-[transform,visibility] duration-[600ms] min-[992px]:hidden',
          panelOpen ? 'visible translate-y-0' : 'invisible translate-y-full'
        )}
      >
        <div className="flex-1 overflow-y-auto px-5 pt-5">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setPanelOpen(false)}
              className={cn(
                serif,
                'inline-flex items-center gap-1 rounded-[4px] border border-[#003400] px-2 py-1 text-sm uppercase text-[#003400] underline'
              )}
            >
              <XIcon className="h-3 w-3" /> {labels.close}
            </button>
          </div>
          <div className={cn(serif, 'pb-5 pt-[30px] text-base font-bold text-[#333]')}>
            {labels.filterLabel}
          </div>
          <div>
            {pillTitle(mExp, () => setMExp((e) => !e), mExp, `${id}-mopts`)}
            <div id={`${id}-mopts`} hidden={!mExp} className="px-1 pb-5 pt-5">
              {optionList}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-end gap-5 bg-white p-5 shadow-[0_-2px_10px_rgba(0,0,0,0.08)]">
          {draft.length > 0 && resetBtn(() => setDraft([]))}
          {applyBtn(() => apply(draft))}
        </div>
      </div>
    </div>
  );
};
