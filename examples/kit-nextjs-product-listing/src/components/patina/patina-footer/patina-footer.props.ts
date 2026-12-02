import type { Field, LinkField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';
import type { PatinaDestinationItem, PatinaNavLinkItem } from '../shared/patina-shared.util';

/** Datasource: /sitecore/templates/Project/patinahotel/PatinaFooter */
export interface PatinaFooterFields {
  destinationsHeading?: Field<string>;
  /** Text placed before each destination name, e.g. "Patina" -> "Patina Maldives". */
  destinationPrefix?: Field<string>;
  destinations?: PatinaDestinationItem[];
  aboutHeading?: Field<string>;
  column1Heading?: Field<string>;
  column1Links?: PatinaNavLinkItem[];
  column2Heading?: Field<string>;
  column2Links?: PatinaNavLinkItem[];
  column3Heading?: Field<string>;
  column3Links?: PatinaNavLinkItem[];
  linkedinLink?: LinkField;
  instagramLink?: LinkField;
  facebookLink?: LinkField;
  copyright?: Field<string>;
  legalLinks?: PatinaNavLinkItem[];

  /* --- Destination variant (contact row + five link columns) --- */
  /** Multi-line address; links to `addressLink` (e.g. a map) when set. */
  address?: Field<string>;
  addressLink?: LinkField;
  phone?: Field<string>;
  email?: Field<string>;
  enquiriesLinks?: PatinaNavLinkItem[];
  informationLinks?: PatinaNavLinkItem[];
  /** Heading of the destinations column, e.g. "Destinations". */
  destinationsColumnHeading?: Field<string>;
  column4Heading?: Field<string>;
  column4Links?: PatinaNavLinkItem[];
}

export interface PatinaFooterProps extends ComponentProps {
  fields: PatinaFooterFields;
}
