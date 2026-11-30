import type { JSX } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import { OfferGrid, sans, serif } from './offer-card.util';
import { FilterableOfferGrid } from './offers-filters.util';
import type { PatinaOffersProps } from './patina-offers.props';

/**
 * PatinaOffers
 * Offer cards modelled on patinahotels.com.
 *
 * Variants:
 * - Default    -> centred label/heading/link above a two-column grid (homepage section)
 * - Filterable -> same header, plus "All Destinations" / "All Offers" filter dropdowns
 *                 (the /offers page). Filters come from each offer's destination and offerType.
 *
 * Renderings that share this component:
 * - PatinaOffers      -> datasource = PatinaOffers item; cards hand-picked in its `offers` Treelist
 * - PatinaOffers All  -> datasource = the Offers folder + Folder Filter Resolver; shows every offer
 */
const PatinaOffersBase = ({
  props,
  filterable,
}: {
  props: PatinaOffersProps;
  filterable: boolean;
}): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) {
    return <NoDataFallback componentName="PatinaOffers" />;
  }

  const { label, heading, ctaLink } = fields;
  const items = (fields.offers ?? fields.items ?? []).filter((item) => item?.fields?.title);
  const showLabel = Boolean(label) && (isEditing || Boolean(label?.value));
  const showHeading = Boolean(heading) && (isEditing || Boolean(heading?.value));
  const showCta = Boolean(ctaLink) && (isEditing || Boolean(ctaLink?.value?.href));

  return (
    <section
      data-component="PatinaOffers"
      data-variant={filterable ? 'filterable' : 'default'}
      id={params?.RenderingIdentifier}
      className={cn(
        'component patina-offers w-full bg-white py-20 text-[#333] sm:py-28',
        params?.styles
      )}
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
        {(showLabel || showHeading || showCta) && (
          <div
            className={cn(
              'mx-auto flex max-w-[900px] flex-col items-center text-center',
              filterable ? 'mb-16 sm:mb-24' : 'mb-16 sm:mb-20'
            )}
          >
            {showLabel && label && (
              <Text tag="p" field={label} className={cn(sans, 'mb-4 text-base leading-[1.3]')} />
            )}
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
          filterable ? (
            <FilterableOfferGrid items={items} isEditing={isEditing} />
          ) : (
            <OfferGrid items={items} isEditing={isEditing} />
          )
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

export const Default = (props: PatinaOffersProps): JSX.Element => (
  <PatinaOffersBase props={props} filterable={false} />
);

export const Filterable = (props: PatinaOffersProps): JSX.Element => (
  <PatinaOffersBase props={props} filterable={true} />
);
