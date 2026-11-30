import type { JSX } from 'react';
import { DateField, Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import type { PatinaOfferItem } from './patina-offers.props';

/*
 * Shared offer card + helpers, used by both PatinaOffers variants:
 * - Default    (server-rendered grid)
 * - Filterable (client grid with destination / offer-type filters)
 * `.util.tsx` keeps this file out of the Sitecore component map.
 */

// `family-name:` hint keeps these through cn()/tailwind-merge.
export const serif =
  "font-[family-name:'Cormorant_Garamond','Cormorant',Georgia,'Times_New_Roman',serif]";
export const sans = "font-[family-name:'Gill_Sans','Gill_Sans_MT','Cabin',Calibri,sans-serif]";

/** Parses Sitecore date values: ISO ("2027-03-19T00:00:00Z") or raw ("20270319T000000Z"). */
export const parseSitecoreDate = (value?: string | null): Date | null => {
  if (!value) return null;
  const raw = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z?$/.exec(value);
  const date = raw
    ? new Date(Date.UTC(+raw[1], +raw[2] - 1, +raw[3], +raw[4], +raw[5], +raw[6]))
    : new Date(value);
  return Number.isNaN(date.getTime()) || date.getUTCFullYear() < 1900 ? null : date;
};

/** "19 Mar 2027" (UTC, so the server and browser render the same text). */
export const formatOfferDate = (date: Date): string =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);

/** Label for an offer's destination (Droplink item), e.g. "Maldives". */
export const getDestinationLabel = (item: PatinaOfferItem): string => {
  const d = item.fields?.destination;
  if (!d) return '';
  return d.fields?.tabLabel?.value || d.displayName || d.name || '';
};

/** Destination key used for filtering (item id, falling back to the label). */
export const getDestinationKey = (item: PatinaOfferItem): string => {
  const d = item.fields?.destination;
  return (d?.id || getDestinationLabel(item)).toLowerCase();
};

/** Offer type from the Droplist field, e.g. "Stay Offers" or "Wellbeing". */
export const getOfferType = (item: PatinaOfferItem): string =>
  (item.fields?.offerType?.value || '').trim();

export const OfferCard = ({
  item,
  isEditing,
}: {
  item: PatinaOfferItem;
  isEditing: boolean;
}): JSX.Element => {
  const { eyebrow, title, summary, image, endDate, link } = item.fields;
  const hasLink = !isEditing && Boolean(link?.value?.href);
  const hasEyebrow = Boolean(eyebrow?.value);
  const hasEndDate = Boolean(parseSitecoreDate(endDate?.value));

  // Eyebrow slot: the authored eyebrow wins; otherwise show "Offers Ends <date>" (as Patina does).
  const eyebrowSlot =
    hasEyebrow || (isEditing && !hasEndDate) ? (
      eyebrow && <Text tag="span" field={eyebrow} />
    ) : endDate && hasEndDate ? (
      <span>
        Offers Ends{' '}
        <DateField
          tag="span"
          field={endDate}
          render={(date) =>
            date && !Number.isNaN(date.getTime())
              ? formatOfferDate(date)
              : formatOfferDate(parseSitecoreDate(endDate.value) ?? new Date(0))
          }
        />
      </span>
    ) : null;

  const media = (
    <div className="relative aspect-[27/20] w-full overflow-hidden rounded-[10px] bg-neutral-200">
      <ImageWrapper
        image={image}
        wrapperClass="absolute inset-0"
        className={cn(
          'h-full w-full object-cover',
          hasLink && 'transition-transform duration-700 ease-out group-hover:scale-[1.03]'
        )}
        sizes="(min-width: 640px) 50vw, 100vw"
        loading="lazy"
      />
    </div>
  );

  const body = (
    <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
      <div>
        {eyebrowSlot && (
          <p className={cn(sans, 'mb-5 text-[0.9rem] leading-none text-[#333]')}>{eyebrowSlot}</p>
        )}
        <Text
          tag="h3"
          field={title}
          className={cn(
            serif,
            'text-[1.8rem] font-normal leading-none tracking-[-0.04em] text-[#333]',
            hasLink && 'decoration-1 underline-offset-4 group-hover:underline'
          )}
        />
      </div>
      {summary && (summary.value || isEditing) && (
        <Text
          tag="p"
          field={summary}
          className={cn(
            serif,
            'text-[1.375rem] leading-[1.2] tracking-[-0.03em] text-[#333] sm:text-2xl'
          )}
        />
      )}
    </div>
  );

  return (
    <li className="min-w-0">
      {hasLink && link ? (
        <CompatibleLink field={link} className="group block focus-visible:outline-offset-4">
          {media}
          {body}
        </CompatibleLink>
      ) : (
        <>
          {media}
          {body}
        </>
      )}
    </li>
  );
};

/** Two-column card grid shared by both variants. */
export const OfferGrid = ({
  items,
  isEditing,
}: {
  items: PatinaOfferItem[];
  isEditing: boolean;
}): JSX.Element => (
  <ul className="m-0 grid list-none grid-cols-1 gap-x-8 gap-y-16 p-0 sm:grid-cols-2 sm:gap-y-20">
    {items.map((item) => (
      <OfferCard key={item.id} item={item} isEditing={isEditing} />
    ))}
  </ul>
);
