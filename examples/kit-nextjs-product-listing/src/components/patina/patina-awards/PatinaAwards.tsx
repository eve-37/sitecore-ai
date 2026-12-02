import type { JSX } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { sans, serif } from '../shared/patina-shared.util';
import type { PatinaAwardsProps } from './patina-awards.props';

/**
 * PatinaAwards
 * "Our Awards" section from patinahotels.com/our-brand: centred label + heading, then a
 * three-column grid of awards (badge, name, detail). Awards without a badge image get
 * a neutral laurel icon, so no third-party logos are needed.
 */

// Leaves sit along two arcs (centre 32,30, radius 19), each turned to follow the stem.
const LEAVES = [100, 122, 144, 166, 188].map((deg) => {
  const a = (deg * Math.PI) / 180;
  return { x: 32 + 19 * Math.cos(a), y: 30 + 19 * Math.sin(a), rot: deg - 90 + 35 };
});

const Laurel = (): JSX.Element => (
  <svg aria-hidden="true" viewBox="0 0 64 64" className="h-16 w-16 text-[#9a7b55]" fill="currentColor">
    <path d="M28.7 48.7A19 19 0 0 1 13 30M35.3 48.7A19 19 0 0 0 51 30" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    {LEAVES.map(({ x, y, rot }) => (
      <g key={rot}>
        <ellipse cx={x} cy={y} rx="4.6" ry="1.9" transform={`rotate(${rot} ${x} ${y})`} />
        <ellipse cx={64 - x} cy={y} rx="4.6" ry="1.9" transform={`rotate(${-rot} ${64 - x} ${y})`} />
      </g>
    ))}
    <path d="M32 18l2.2 4.5 5 .7-3.6 3.5.8 5-4.4-2.3-4.4 2.3.8-5-3.6-3.5 5-.7z" />
  </svg>
);

export const Default = (props: PatinaAwardsProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) {
    return <NoDataFallback componentName="PatinaAwards" />;
  }

  const { label, heading } = fields;
  const awards = (fields.awards ?? []).filter((a) => a?.fields?.name);
  const show = (f?: { value?: string }) => Boolean(f) && (isEditing || Boolean(f?.value));

  return (
    <section
      data-component="PatinaAwards"
      id={params?.RenderingIdentifier}
      className={cn('component patina-awards w-full bg-white py-20 text-[#333] sm:py-28', params?.styles)}
    >
      <div className="mx-auto flex max-w-[760px] flex-col items-center px-5 text-center">
        {show(label) && label && <Text tag="p" field={label} className={cn(sans, 'mb-4 text-base leading-[1.3]')} />}
        {show(heading) && heading && (
          <Text
            tag="h2"
            field={heading}
            className={cn(serif, 'text-balance text-[2.4rem] font-normal leading-[1.15] tracking-[-0.03em] lg:text-[3.25rem]')}
          />
        )}
      </div>

      {awards.length > 0 ? (
        <ul className="mx-auto mt-16 grid max-w-[900px] list-none grid-cols-1 gap-x-10 gap-y-14 px-5 sm:mt-24 sm:grid-cols-2 lg:grid-cols-3">
          {awards.map((a) => {
            const { logo, name, detail } = a.fields;
            const hasLogo = Boolean(logo?.value?.src);
            return (
              <li key={a.id} className="flex flex-col items-center text-center">
                <div className="flex h-24 w-24 items-center justify-center">
                  {hasLogo || isEditing ? (
                    <ImageWrapper image={logo} wrapperClass="h-24 w-24" className="h-full w-full object-contain" sizes="96px" loading="lazy" />
                  ) : (
                    <Laurel />
                  )}
                </div>
                <Text tag="h3" field={name} className={cn(serif, 'mt-6 max-w-[16ch] text-[1.4rem] font-normal leading-[1.15]')} />
                {detail && (detail.value || isEditing) && (
                  <Text tag="p" field={detail} className={cn(serif, 'mt-2 max-w-[22ch] text-[0.95rem] leading-[1.35] text-[#555]')} />
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        isEditing && <p className="is-empty-hint mt-10 text-center">PatinaAwards: pick awards in the &quot;awards&quot; field.</p>
      )}
    </section>
  );
};
