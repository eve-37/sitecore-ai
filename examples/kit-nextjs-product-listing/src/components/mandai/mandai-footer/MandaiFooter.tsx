import type { JSX } from 'react';
import { RichText, Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import {
  fontInherit,
  hasValue,
  linkHref,
  sans,
  type MandaiCardItem,
} from '../shared/mandai-shared.util';
import { AwardLogo, FooterColumns, SocialLink } from './footer-parts.util';
import { footerTitle } from './footer-styles.util';
import type { MandaiFooterProps } from './mandai-footer.props';

/**
 * MandaiFooter
 * mandai.com footer (black): "Awards & Accolades" logos and "Connect With Us" round social icons
 * (yellow on hover, QR codes pop up for WeChat / Xiaohongshu / TikTok / Douyin), then link
 * columns (About on the left, three on the right; links fade on hover), then the copyright box.
 * Below 992px: social icons 4 per row, the columns become an accordion (open to start) and the
 * award logos move under them. Place it in the headless-footer placeholder.
 */

const Awards = ({
  title,
  awards,
  isEditing,
  className,
}: {
  title: MandaiFooterProps['fields']['awardsTitle'];
  awards: MandaiCardItem[];
  isEditing: boolean;
  className?: string;
}): JSX.Element => (
  <div className={className}>
    {title && (isEditing || hasValue(title)) && (
      <Text tag="h2" field={title} className={cn(footerTitle, 'pb-[29px] min-[992px]:pb-5')} />
    )}
    <ul className="m-0 flex list-none flex-wrap gap-6 p-0">
      {awards.map((a, i) => {
        const href = linkHref(a.fields?.link);
        return (
          <li key={a.id ?? i}>
            {href && !isEditing ? (
              <a href={href} target="_blank" rel="noopener noreferrer">
                <AwardLogo image={a.fields?.image} />
              </a>
            ) : (
              <AwardLogo image={a.fields?.image} />
            )}
          </li>
        );
      })}
    </ul>
  </div>
);

export const Default = (props: MandaiFooterProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiFooter" />;

  const awards = (fields.awards ?? []).filter((a) => a?.fields);
  const social = (fields.socialLinks ?? []).filter((s) => s?.fields);
  const columns = (fields.columns ?? []).filter((c) => c?.fields);
  const container = 'mx-auto w-full min-[992px]:w-[calc(100%-104px)] min-[992px]:max-w-[1180px]';

  return (
    <div
      data-component="MandaiFooter"
      id={params?.RenderingIdentifier}
      className={cn('component mandai-footer w-full bg-black', fontInherit, params?.styles)}
    >
      <div className="pb-10 pt-[50px] min-[992px]:pb-[45px] min-[992px]:pt-[35px]">
        <div className={container}>
          {/* Awards (desktop) + social */}
          <div className="grid grid-cols-1 min-[992px]:grid-cols-2 min-[992px]:gap-5">
            <Awards
              title={fields.awardsTitle}
              awards={awards}
              isEditing={isEditing}
              className="hidden min-[992px]:block"
            />
            <div>
              {fields.socialTitle && (isEditing || hasValue(fields.socialTitle)) && (
                <Text
                  tag="h2"
                  field={fields.socialTitle}
                  className={cn(footerTitle, 'px-5 pb-[30px] min-[992px]:px-0 min-[992px]:pb-5')}
                />
              )}
              <div className="grid grid-cols-4 gap-y-[15px] min-[992px]:flex min-[992px]:flex-wrap min-[992px]:gap-x-[10px] min-[992px]:gap-y-4 min-[1200px]:gap-x-10">
                {social.map((s, i) => (
                  <SocialLink key={s.id ?? i} item={s} isEditing={isEditing} />
                ))}
              </div>
            </div>
          </div>

          {/* Link columns */}
          <div className="mt-[55px] min-[992px]:mt-[60px]">
            <FooterColumns columns={columns} isEditing={isEditing} />
          </div>

          {/* Awards (mobile/tablet) */}
          <Awards
            title={fields.awardsTitle}
            awards={awards}
            isEditing={isEditing}
            className="mt-8 px-5 min-[992px]:hidden"
          />
        </div>
      </div>

      {/* Copyright box */}
      {(isEditing || hasValue(fields.copyright) || hasValue(fields.legalLinks)) && (
        <div className="px-4 pb-3 pt-3 max-[991px]:px-5">
          <div
            className={cn(
              container,
              sans,
              'rounded-[8px] bg-[rgba(254,249,240,0.12)] px-5 py-3 text-center text-[10px] leading-[17px] text-[#faf5e9]'
            )}
          >
            {fields.copyright && (
              <RichText
                field={fields.copyright}
                className="[&_a]:text-[#faf5e9] [&_a]:underline [&_p]:m-0 [&_p+p]:mt-[5px]"
              />
            )}
            {fields.legalLinks && (
              <RichText
                field={fields.legalLinks}
                className={cn(
                  'mt-5',
                  '[&_ul]:m-0 [&_ul]:flex [&_ul]:list-none [&_ul]:flex-col [&_ul]:items-center [&_ul]:p-0 min-[992px]:[&_ul]:flex-row min-[992px]:[&_ul]:flex-wrap min-[992px]:[&_ul]:justify-center',
                  '[&_li]:leading-6 min-[992px]:[&_li]:leading-[17px] min-[992px]:[&_li+li]:ml-[15px] min-[992px]:[&_li+li]:border-l min-[992px]:[&_li+li]:border-[#fbebce] min-[992px]:[&_li+li]:pl-[18px]',
                  '[&_a]:text-[#faf5e9] [&_a]:no-underline [&_a:hover]:opacity-80'
                )}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
