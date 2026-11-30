'use client';

import type { FormEvent, JSX, ReactNode } from 'react';
import { useEffect, useId, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { ChevronIcon, caps, sans, serif } from '../shared/patina-shared.util';

const SALUTATIONS = ['Mr', 'Mrs', 'Ms', 'Mx', 'Dr'];
const COUNTRIES = [
  'Australia', 'Canada', 'China', 'France', 'Germany', 'Hong Kong SAR', 'India', 'Indonesia',
  'Italy', 'Japan', 'Malaysia', 'Maldives', 'New Zealand', 'Philippines', 'Singapore',
  'South Korea', 'Switzerland', 'Taiwan', 'Thailand', 'United Arab Emirates', 'United Kingdom',
  'United States', 'Vietnam', 'Other',
];

const field =
  'h-14 w-full rounded-full border bg-white px-6 text-base text-[#333] placeholder:text-[#555] outline-none transition-colors focus:border-[#333]';
const invalid = 'border-[#b3261e]';

type Errors = Partial<Record<'salutation' | 'firstName' | 'lastName' | 'email' | 'country', string>>;

const validate = (data: FormData): Errors => {
  const e: Errors = {};
  const get = (k: string) => String(data.get(k) ?? '').trim();
  if (!get('salutation')) e.salutation = 'Please choose a salutation.';
  if (!get('firstName')) e.firstName = 'Please enter your first name.';
  if (!get('lastName')) e.lastName = 'Please enter your last name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(get('email'))) e.email = 'Please enter a valid email address.';
  if (!get('country')) e.country = 'Please choose your country.';
  return e;
};

const Select = ({
  name,
  label,
  options,
  error,
  errorId,
}: {
  name: string;
  label: string;
  options: string[];
  error?: string;
  errorId: string;
}): JSX.Element => (
  <div className="relative">
    <select
      name={name}
      aria-label={label}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? errorId : undefined}
      defaultValue=""
      className={cn(field, 'appearance-none pr-12', error && invalid)}
    >
      <option value="" disabled>
        {label}*
      </option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
    <ChevronIcon className="pointer-events-none absolute right-6 top-1/2 h-2 w-3 -translate-y-1/2 text-[#333]" />
  </div>
);

const ErrorText = ({ id, text }: { id: string; text?: string }): JSX.Element | null =>
  text ? (
    <p id={id} className="mt-1.5 px-6 text-left text-sm text-[#b3261e]">
      {text}
    </p>
  ) : null;

/**
 * Button + modal sign-up form. Uses the native <dialog> element, so focus trapping,
 * Escape-to-close and the backdrop come from the browser.
 * Demo only: submissions are validated, then thanked — nothing is sent.
 */
export const NewsletterDialog = ({
  isEditing,
  buttonLabel,
  heading,
  consent,
  successHeading,
  successText,
}: {
  isEditing: boolean;
  buttonLabel: ReactNode;
  heading: ReactNode;
  consent: ReactNode;
  successHeading: ReactNode;
  successText: ReactNode;
}): JSX.Element => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);
  const uid = useId();
  const headingId = `${uid}-heading`;
  const err = (k: keyof Errors) => `${uid}-${k}-error`;

  // Close when the backdrop (the dialog element itself) is clicked.
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const onClick = (e: MouseEvent) => {
      if (e.target === d) d.close();
    };
    d.addEventListener('click', onClick);
    return () => d.removeEventListener('click', onClick);
  }, []);

  const open = () => {
    setErrors({});
    setDone(false);
    dialogRef.current?.showModal();
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validate(new FormData(e.currentTarget));
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      (e.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    // Demo: no submission endpoint is configured.
    setDone(true);
    e.currentTarget.reset();
  };

  return (
    <>
      <button
        type="button"
        onClick={isEditing ? undefined : open}
        aria-haspopup="dialog"
        className={cn(
          sans,
          caps,
          'mt-12 inline-flex h-[54px] items-center rounded-full bg-white px-6 text-[#333] shadow-[0_2px_10px_rgba(0,0,0,0.12)] transition-colors hover:bg-[#f2efea]',
          'focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-white'
        )}
      >
        {buttonLabel}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={headingId}
        className="m-auto w-[min(520px,calc(100vw-2rem))] max-h-[calc(100svh-2rem)] overflow-y-auto rounded-[10px] bg-white p-0 text-[#333] backdrop:bg-black/[50%]"
      >
        <div className="relative px-6 pb-12 pt-16 sm:px-10">
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialogRef.current?.close()}
            className="absolute left-6 top-6 flex h-8 w-8 items-center justify-center rounded-full hover:bg-black/[5%] sm:left-8"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>

          <h2 id={headingId} className={cn(serif, 'mb-10 text-center text-[1.75rem] font-normal leading-tight tracking-[-0.02em]')}>
            {done ? successHeading : heading}
          </h2>

          {done ? (
            <div className={cn(sans, 'text-center text-base')}>
              <p role="status">{successText}</p>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className={cn(caps, 'mt-10 inline-flex h-[54px] items-center rounded-full px-6 shadow-[0_2px_10px_rgba(0,0,0,0.15)]')}
              >
                Close
              </button>
            </div>
          ) : (
            <form noValidate onSubmit={onSubmit} className={cn(sans, 'flex flex-col gap-4')}>
              <div>
                <Select name="salutation" label="Salutation" options={SALUTATIONS} error={errors.salutation} errorId={err('salutation')} />
                <ErrorText id={err('salutation')} text={errors.salutation} />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {(['firstName', 'lastName'] as const).map((k) => (
                  <div key={k}>
                    <input
                      name={k}
                      autoComplete={k === 'firstName' ? 'given-name' : 'family-name'}
                      placeholder={k === 'firstName' ? 'First Name*' : 'Last Name*'}
                      aria-label={k === 'firstName' ? 'First name' : 'Last name'}
                      aria-invalid={Boolean(errors[k])}
                      aria-describedby={errors[k] ? err(k) : undefined}
                      className={cn(field, errors[k] && invalid)}
                    />
                    <ErrorText id={err(k)} text={errors[k]} />
                  </div>
                ))}
              </div>
              <div>
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Email Address*"
                  aria-label="Email address"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? err('email') : undefined}
                  className={cn(field, errors.email && invalid)}
                />
                <ErrorText id={err('email')} text={errors.email} />
              </div>
              <div>
                <Select name="country" label="Country" options={COUNTRIES} error={errors.country} errorId={err('country')} />
                <ErrorText id={err('country')} text={errors.country} />
              </div>
              <button
                type="submit"
                className={cn(
                  caps,
                  'mx-auto mt-6 inline-flex h-[54px] items-center rounded-full bg-white px-6 text-[#333] shadow-[0_2px_10px_rgba(0,0,0,0.15)] transition-colors hover:bg-[#f2efea]'
                )}
              >
                Continue
              </button>
              {consent && <div className="mt-6 text-center">{consent}</div>}
            </form>
          )}
        </div>
      </dialog>
    </>
  );
};
