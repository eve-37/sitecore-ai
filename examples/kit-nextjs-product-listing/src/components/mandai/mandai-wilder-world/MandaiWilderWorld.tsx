import type { JSX } from 'react';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as MandaiWilderTiles } from '../mandai-wilder-tiles/MandaiWilderTiles';
import { Default as MandaiExperiences } from '../mandai-experiences/MandaiExperiences';
import type { MandaiWilderWorldProps } from './mandai-wilder-world.props';

/**
 * MandaiWilderWorld (superseded)
 * Kept so pages that still use it keep rendering. Use the separate components instead, in
 * mandai.com order: MandaiWilderTiles, MandaiExperiences.
 */
export const Default = (props: MandaiWilderWorldProps): JSX.Element => {
  const { fields, params, page, rendering } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiWilderWorld" />;

  const experiences = (fields.experiences ?? []).filter((p) => p?.fields);
  const showExperiences =
    isEditing ||
    experiences.length > 0 ||
    Boolean(fields.experiencesHeading?.value) ||
    Boolean(fields.viewAllTitle?.value);
  const child = { rendering, page, params: {} };

  return (
    <div
      data-component="MandaiWilderWorld"
      id={params?.RenderingIdentifier}
      className={cn('component mandai-wilder-world w-full', params?.styles)}
    >
      <MandaiWilderTiles
        {...child}
        fields={{ heading: fields.heading, intro: fields.intro, tiles: fields.panels }}
      />
      {showExperiences && (
        <MandaiExperiences
          {...child}
          fields={{
            heading: fields.experiencesHeading,
            viewAllTitle: fields.viewAllTitle,
            viewAllText: fields.viewAllText,
            viewAllLink: fields.viewAllLink,
            experiences,
          }}
        />
      )}
    </div>
  );
};
