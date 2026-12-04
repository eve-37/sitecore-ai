import type { JSX } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import { FocusCarousel } from '../shared/mandai-carousel.util';
import { MandaiImageCard } from '../shared/mandai-card.util';
import { CircleArrow, hasValue, linkHref, serif } from '../shared/mandai-shared.util';
import type { MandaiExperiencesProps } from './mandai-experiences.props';

/**
 * MandaiExperiences
 * mandai.com "Mandai-Exclusive Experiences" (section title + "mandaiexperiencecarouselfeature"):
 * a dark-green "View All" card, then a looping carousel showing the current card and the next
 * card shrunk to 69%, 20px apart.
 */

const ViewAllCard = ({
  fields,
  isEditing,
}: {
  fields: MandaiExperiencesProps['fields'];
  isEditing: boolean;
}): JSX.Element | null => {
  const show = isEditing || hasValue(fields.viewAllTitle) || hasValue(fields.viewAllText);
  if (!show) return null;
  const href = linkHref(fields.viewAllLink);
  const content = (
    <>
      {fields.viewAllTitle && (
        <span className="flex items-start justify-between gap-4">
          <Text
            tag="h3"
            field={fields.viewAllTitle}
            className={cn(
              serif,
              'm-0 text-[1.5rem] font-bold leading-tight text-[#fbebce] md:text-[26px]'
            )}
          />
          <CircleArrow tone="yellow" className="mt-0.5" />
        </span>
      )}
      {fields.viewAllText && (
        <Text
          tag="p"
          field={fields.viewAllText}
          className={cn(
            serif,
            'mb-0 mt-3 text-base leading-[1.5] text-[#fbebce] md:text-[1.0625rem]'
          )}
        />
      )}
      {isEditing && fields.viewAllLink && (
        <span className="mt-3 inline-block rounded bg-white/[85%] px-2 py-1 text-xs text-black">
          Link: <CompatibleLink field={fields.viewAllLink} />
        </span>
      )}
    </>
  );
  const shell =
    'group relative z-10 block w-full rounded-[20px] bg-[#003400] p-5 pb-8 lg:w-[380px] lg:shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#003400]';
  return href && !isEditing ? (
    <a href={href} className={shell}>
      {content}
    </a>
  ) : (
    <div className={shell}>{content}</div>
  );
};

export const Default = (props: MandaiExperiencesProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiExperiences" />;

  const experiences = (fields.experiences ?? []).filter((p) => p?.fields);

  return (
    <section
      data-component="MandaiExperiences"
      id={params?.RenderingIdentifier}
      className={cn(
        'component mandai-experiences w-full overflow-hidden bg-[#fbebce] pb-16 pt-14 md:pb-24 md:pt-20',
        params?.styles
      )}
    >
      {fields.heading && (isEditing || hasValue(fields.heading)) && (
        <Text
          tag="h2"
          field={fields.heading}
          className={cn(
            serif,
            'm-0 mb-10 px-4 text-center text-[2.25rem] font-bold leading-[1.15] text-[#003400] md:mb-14 md:text-[3.125rem]'
          )}
        />
      )}
      <div className="mx-auto flex w-[calc(100%-40px)] max-w-[1180px] flex-col gap-5 md:w-[calc(100%-68px)] lg:w-[calc(100%-100px)] lg:flex-row lg:items-start">
        <ViewAllCard fields={fields} isEditing={isEditing} />
        <div className="min-w-0 flex-1">
          {experiences.length === 0 ? (
            isEditing && (
              <p className="is-empty-hint text-center">
                MandaiExperiences: pick MandaiCard items in the &quot;experiences&quot; field.
              </p>
            )
          ) : (
            <FocusCarousel label={fields.heading?.value || 'Experiences'} isEditing={isEditing}>
              {experiences.map((c, i) => (
                <MandaiImageCard
                  key={c.id ?? i}
                  card={c}
                  isEditing={isEditing}
                  sizes="(min-width: 1024px) 470px, 85vw"
                />
              ))}
            </FocusCarousel>
          )}
        </div>
      </div>
    </section>
  );
};
