import type { JSX } from 'react';
import { DateField, Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import type { PatinaOfferItem, PatinaOffersProps } from './patina-offers.props';

// `family-name:` hint keeps these through cn()/tailwind-merge.
const serif = "font-[family-name:'Cormorant_Garamond','Cormorant',Georgia,'Times_New_Roman',serif]";
const sans = "font-[family-name:'Gill_Sans','Gill_Sans_MT','Cabin',Calibri,sans-serif]";

/** Parses Sitecore date values: ISO ("2027-03-19T00:00:00Z") or raw ("20270319T000000Z"). */
const parseSitecoreDate = (value?: string | null): Date | null => {
  if (!value) return null;
  const raw = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z?$/.exec(value);
  const date = raw
    ? new Date(Date.UTC(+raw[1], +raw[2] - 1, +raw[3], +raw[4], +raw[5], +raw[6]))
    : new Date(value);
  return Number.isNaN(date.getTime()) || date.getUTCFullYear() < 1900 ? null : date;
};

/** "19 Mar 2027" (UTC, so the server and browser render the same text). */
const formatOfferDate = (date: Date): string =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);

const OfferCard = ({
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

/**
 * PatinaOffers
 * "Design your stay with offers" section of patinahotels.com: centred heading and
 * "View all offers" link above a two-column grid of offer cards.
 *
 * Works with two renderings that share this component:
 * - PatinaOffers      -> datasource = PatinaOffers item; cards hand-picked in its `offers` Treelist
 * - PatinaOffers All  -> datasource = the Offers folder + Folder Filter Resolver; shows every offer
 */
export const Default = (props: PatinaOffersProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) {
    return <NoDataFallback componentName="PatinaOffers" />;
  }

  const { heading, ctaLink } = fields;
  const items = (fields.offers ?? fields.items ?? []).filter((item) => item?.fields?.title);
  const showHeading = Boolean(heading) && (isEditing || Boolean(heading?.value));
  const showCta = Boolean(ctaLink) && (isEditing || Boolean(ctaLink?.value?.href));

  return (
    <section
      data-component="PatinaOffers"
      id={params?.RenderingIdentifier}
      className={cn(
        'component patina-offers w-full bg-white py-20 text-[#333] sm:py-28',
        params?.styles
      )}
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
        {(showHeading || showCta) && (
          <div className="mx-auto mb-16 flex max-w-[900px] flex-col items-center text-center sm:mb-20">
            {showHeading && heading && (
              <Text
                tag="h2"
                field={heading}
                className={cn(
                  serif,
                  'text-balance text-[2.4rem] font-normal normal-case leading-[1.15] tracking-[-0.03em] lg:text-[3.5rem] lg:leading-[1.1]'
                )}
              />
            )}
            {showCta && ctaLink && (
              <CompatibleLink
                field={ctaLink}
                className={cn(
                  sans,
                  'relative mt-10 inline-block text-[0.9rem] uppercase leading-none tracking-[0.15em] text-[#333]',
                  'after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100',
                  'focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4'
                )}
              />
            )}
          </div>
        )}

        {items.length > 0 ? (
          <ul className="m-0 grid list-none grid-cols-1 gap-x-8 gap-y-16 p-0 sm:grid-cols-2 sm:gap-y-20">
            {items.map((item) => (
              <OfferCard key={item.id} item={item} isEditing={isEditing} />
            ))}
          </ul>
        ) : (
          isEditing && (
            <p className="is-empty-hint text-center">
              PatinaOffers: select offers in the &quot;offers&quot; field, or add offers to the
              Offers folder.
            </p>
          )
        )}
      </div>
    </section>
  );
};
