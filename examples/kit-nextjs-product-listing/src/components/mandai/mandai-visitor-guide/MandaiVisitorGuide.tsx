import type { JSX } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { fontInherit, hasValue, serif } from '../shared/mandai-shared.util';
import { VisitorGuideTabs } from './visitor-guide-tabs.util';
import type { MandaiVisitorGuideProps } from './mandai-visitor-guide.props';

/**
 * MandaiVisitorGuide
 * mandai.com "Visitor Guide" ("accordiontabs"): green heading, 4 pill tabs (white with a grey
 * border, the active one solid green) and a panel with title, Poppins text, arrow link and a
 * rounded photo on the right. Below 992px the tabs become an accordion.
 */
export const Default = (props: MandaiVisitorGuideProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) return <NoDataFallback componentName="MandaiVisitorGuide" />;

  const tabs = (fields.tabs ?? []).filter((t) => t?.fields);

  return (
    <section
      data-component="MandaiVisitorGuide"
      id={params?.RenderingIdentifier}
      className={cn(
        'component mandai-visitor-guide w-full bg-[#faf5e9] py-10 min-[992px]:py-32',
        fontInherit,
        params?.styles
      )}
    >
      {fields.heading && (isEditing || hasValue(fields.heading)) && (
        <Text
          tag="h2"
          field={fields.heading}
          className={cn(
            serif,
            'm-0 px-5 text-center text-[32px] font-bold leading-[1.3] text-[#003400] min-[992px]:text-[50px]'
          )}
        />
      )}
      <div className="mx-auto mt-7 w-[calc(100%-40px)] max-w-[980px] md:w-[calc(100%-68px)] min-[992px]:mt-[60px] min-[992px]:w-[calc(100%-104px)]">
        {tabs.length > 0 ? (
          <VisitorGuideTabs tabs={tabs} isEditing={isEditing} />
        ) : (
          isEditing && (
            <p className="is-empty-hint text-center">
              MandaiVisitorGuide: pick MandaiTeaser items in the &quot;tabs&quot; field.
            </p>
          )
        )}
      </div>
    </section>
  );
};
