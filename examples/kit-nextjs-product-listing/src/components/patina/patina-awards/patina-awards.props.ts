import type { Field, ImageField } from '@sitecore-content-sdk/nextjs';
import type { ComponentProps } from '@/lib/component-props';
import type { ReferencedItem } from '../shared/patina-shared.util';

/**
 * One award: /sitecore/templates/Project/patinahotel/PatinaAward
 * Stored in Data/PatinaAwardItems and picked in the section's `awards` Treelist.
 */
export interface PatinaAwardFields {
  /** Optional badge/logo; a neutral laurel icon is shown when empty. */
  logo?: ImageField;
  name: Field<string>;
  /** e.g. "5 Star Rating, 2025, 2024". */
  detail?: Field<string>;
}

export type PatinaAwardItem = ReferencedItem<PatinaAwardFields> & {
  id: string;
  fields: PatinaAwardFields;
};

/** Datasource: /sitecore/templates/Project/patinahotel/PatinaAwards */
export interface PatinaAwardsFields {
  label?: Field<string>;
  heading?: Field<string>;
  awards?: PatinaAwardItem[];
}

export interface PatinaAwardsProps extends ComponentProps {
  fields: PatinaAwardsFields;
}
