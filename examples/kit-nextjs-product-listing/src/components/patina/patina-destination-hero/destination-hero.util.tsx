'use client';

import type { JSX, ReactNode } from 'react';
import { useEffect, useId, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { ChevronIcon, caps, sans } from '../shared/patina-shared.util';

const PlayIcon = (): JSX.Element => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.25">
    <circle cx="12" cy="12" r="11" />
    <path d="M10 8.5v7l5.5-3.5z" fill="currentColor" stroke="none" />
  </svg>
);

/** "Discover what awaits" - plays the destination film in a native <dialog>. */
export const VideoButton = ({
  label,
  src,
  isEditing,
}: {
  label: ReactNode;
  src: string;
  isEditing: boolean;
}): JSX.Element => {
  const ref = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const close = () => {
    videoRef.current?.pause();
    ref.current?.close();
  };

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={isEditing || !src ? undefined : () => ref.current?.showModal()}
        className={cn(
          sans,
          caps,
          'group mt-12 inline-flex items-center gap-3 text-white',
          'focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-white'
        )}
      >
        <span className="relative after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 group-hover:after:scale-x-100">
          {label}
        </span>
        <PlayIcon />
      </button>
      {src && (
        <dialog
          ref={ref}
          aria-label="Destination film"
          onClose={() => videoRef.current?.pause()}
          className="m-auto h-[100svh] max-h-none w-screen max-w-none bg-black p-0 backdrop:bg-black"
        >
          <button
            type="button"
            onClick={close}
            className={cn(sans, caps, 'absolute right-6 top-6 z-10 text-white underline-offset-4 hover:underline')}
          >
            Close
          </button>
          <video ref={videoRef} src={src} controls playsInline autoPlay className="h-full w-full object-contain" />
        </dialog>
      )}
    </>
  );
};

const todayIso = (): string => new Date().toISOString().slice(0, 10);
const addDays = (iso: string, n: number): string => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const shortDate = (iso: string): string =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));

const Stepper = ({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}): JSX.Element => {
  const btn =
    'flex h-9 w-9 items-center justify-center rounded-full border border-neutral-300 text-lg leading-none transition-colors hover:border-[#333] disabled:cursor-not-allowed disabled:opacity-[40%]';
  return (
    <div className="flex items-center justify-between gap-6 py-2">
      <span>{label}</span>
      <div className="flex items-center gap-3">
        <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)} className={btn}>
          −
        </button>
        <span aria-live="polite" className="w-5 text-center tabular-nums">
          {value}
        </span>
        <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)} className={btn}>
          +
        </button>
      </div>
    </div>
  );
};

/**
 * Patina's booking pill: "Arrival / Depart", guests, and "Check availability".
 * Popovers open upwards (the bar sits at the bottom of the hero); Escape or a click
 * outside closes them. The search opens the booking engine in a new tab.
 */
export const BookingBar = ({
  href,
  label,
  isEditing,
}: {
  href: string;
  label: string;
  isEditing: boolean;
}): JSX.Element => {
  const [open, setOpen] = useState<'dates' | 'guests' | null>(null);
  const [arrive, setArrive] = useState('');
  const [depart, setDepart] = useState('');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const uid = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const guests = adults + children;
  const datesLabel = arrive && depart ? `${shortDate(arrive)} – ${shortDate(depart)}` : 'Arrival / Depart';

  const search = () => {
    if (isEditing || !href) return;
    const url = new URL(href, window.location.origin);
    if (arrive) url.searchParams.set('arrive', arrive);
    if (depart) url.searchParams.set('depart', depart);
    url.searchParams.set('adults', String(adults));
    url.searchParams.set('children', String(children));
    window.open(url.toString(), '_blank', 'noopener,noreferrer');
  };

  const trigger = (which: 'dates' | 'guests') =>
    cn(
      'inline-flex h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-[0.85rem] text-white transition-colors sm:flex-none sm:px-5',
      open === which ? 'bg-white/[15%]' : 'hover:bg-white/[10%]',
      'focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white'
    );
  const panel =
    'absolute bottom-[calc(100%+12px)] z-30 w-[min(340px,calc(100vw-2rem))] rounded-2xl bg-white p-5 text-left text-base text-[#333] shadow-[0_10px_40px_rgba(0,0,0,0.2)]';
  const dateInput =
    'mt-1 h-11 w-full rounded-full border border-neutral-300 px-4 text-base outline-none focus:border-[#333]';

  return (
    <div
      ref={rootRef}
      className={cn(sans, 'absolute bottom-6 left-1/2 z-20 w-[calc(100vw-2rem)] -translate-x-1/2 sm:bottom-8 sm:w-max')}
    >
      <div className="relative flex flex-wrap items-center gap-1 rounded-[28px] bg-[#3e3a36]/[80%] p-1.5 backdrop-blur-md sm:flex-nowrap sm:rounded-full">
        <button
          type="button"
          aria-expanded={open === 'dates'}
          aria-controls={`${uid}-dates`}
          onClick={() => setOpen((o) => (o === 'dates' ? null : 'dates'))}
          className={trigger('dates')}
        >
          {datesLabel}
          <ChevronIcon className={cn('h-1.5 w-2.5 transition-transform', open === 'dates' && 'rotate-180')} />
        </button>
        <span aria-hidden="true" className="h-5 w-px bg-white/[30%]" />
        <button
          type="button"
          aria-expanded={open === 'guests'}
          aria-controls={`${uid}-guests`}
          onClick={() => setOpen((o) => (o === 'guests' ? null : 'guests'))}
          className={trigger('guests')}
        >
          {guests} {guests === 1 ? 'Guest' : 'Guests'}
          <ChevronIcon className={cn('h-1.5 w-2.5 transition-transform', open === 'guests' && 'rotate-180')} />
        </button>
        <button
          type="button"
          onClick={search}
          className={cn(
            caps,
            'inline-flex h-10 w-full items-center justify-center whitespace-nowrap rounded-full bg-white px-4 text-[0.8rem] text-[#333] transition-colors hover:bg-[#f2efea] sm:ml-1 sm:w-auto sm:px-5',
            'focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white'
          )}
        >
          {label}
        </button>

        {open === 'dates' && (
          <div id={`${uid}-dates`} role="group" aria-label="Stay dates" className={cn(panel, 'left-0')}>
            <label className="block text-sm text-[#6b6b6b]">
              Arrival
              <input
                type="date"
                min={todayIso()}
                value={arrive}
                onChange={(e) => {
                  const v = e.target.value;
                  setArrive(v);
                  if (v && (!depart || depart <= v)) setDepart(addDays(v, 1));
                }}
                className={dateInput}
              />
            </label>
            <label className="mt-4 block text-sm text-[#6b6b6b]">
              Depart
              <input
                type="date"
                min={arrive ? addDays(arrive, 1) : addDays(todayIso(), 1)}
                value={depart}
                onChange={(e) => setDepart(e.target.value)}
                className={dateInput}
              />
            </label>
          </div>
        )}

        {open === 'guests' && (
          <div id={`${uid}-guests`} role="group" aria-label="Guests" className={cn(panel, 'left-1/2 -translate-x-1/2')}>
            <Stepper label="Adults" value={adults} min={1} max={6} onChange={setAdults} />
            <Stepper label="Children" value={children} min={0} max={4} onChange={setChildren} />
          </div>
        )}
      </div>
    </div>
  );
};
