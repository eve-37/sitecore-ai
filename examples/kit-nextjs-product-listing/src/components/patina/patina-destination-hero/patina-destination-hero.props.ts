import type { Field, ImageField, LinkField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';

/** Datasource: /sitecore/templates/Project/patinahotel/PatinaDestinationHero */
export interface PatinaDestinationHeroFields {
  heading: Field<string>;
  backgroundImage: ImageField;
  /** Text of the play button, e.g. "Discover what awaits". */
  videoLabel?: Field<string>;
  /** Link to a video file (e.g. an .mp4 in the Media Library); opens in a dialog. */
  videoLink?: LinkField;
  /**
   * Booking engine URL. "Check availability" opens it in a new tab with
   * `arrive`, `depart`, `adults` and `children` added to the query string.
   * The link text is used as the button label.
   */
  bookingLink?: LinkField;
}

export interface PatinaDestinationHeroProps extends ComponentProps {
  fields: PatinaDestinationHeroFields;
}
