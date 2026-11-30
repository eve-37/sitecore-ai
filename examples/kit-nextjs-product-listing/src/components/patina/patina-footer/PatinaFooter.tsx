import type { JSX } from 'react';
import type { Field, LinkField } from '@sitecore-content-sdk/nextjs';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import {
  destinationName,
  sans,
  serif,
  type PatinaDestinationItem,
  type PatinaNavLinkItem,
} from '../shared/patina-shared.util';
import { BackToTop } from './back-to-top.util';
import type { PatinaFooterProps } from './patina-footer.props';

/**
 * PatinaFooter
 * Site footer from patinahotels.com: destination cards, three link columns with social
 * icons, then copyright and legal links. Place it in a "Footer" partial design
 * (headless-footer placeholder) so every page shares one datasource.
 */

const rowGrid = 'grid grid-cols-1 gap-6 lg:grid-cols-[250px_1fr] lg:gap-0';
const linkHover = 'underline-offset-4 decoration-1 hover:underline focus-visible:underline';

const LinkList = ({
  items,
  className,
  linkClassName,
}: {
  items?: PatinaNavLinkItem[];
  className?: string;
  linkClassName?: string;
}): JSX.Element | null => {
  const links = (items ?? []).filter((i) => i.fields?.link?.value?.href || i.fields?.link?.value?.text);
  if (!links.length) return null;
  return (
    <ul className={cn('m-0 list-none p-0', className)}>
      {links.map((i) => (
        <li key={i.id}>
          <CompatibleLink field={i.fields!.link!} className={cn(linkHover, linkClassName)} />
        </li>
      ))}
    </ul>
  );
};

const Column = ({
  heading,
  links,
  isEditing,
}: {
  heading?: Field<string>;
  links?: PatinaNavLinkItem[];
  isEditing: boolean;
}): JSX.Element | null => {
  if (!heading?.value && !links?.length && !isEditing) return null;
  return (
    <div>
      {heading && (heading.value || isEditing) && (
        <Text tag="h3" field={heading} className={cn(sans, 'mb-2 text-[0.95rem] font-normal text-[#6b6b6b]')} />
      )}
      <LinkList
        items={links}
        className="flex flex-col gap-2"
        linkClassName={cn(serif, 'text-[1.15rem] leading-[1.3] text-[#333]')}
      />
    </div>
  );
};

const SOCIAL: { key: 'linkedinLink' | 'instagramLink' | 'facebookLink'; label: string; path: JSX.Element }[] = [
  {
    key: 'linkedinLink',
    label: 'LinkedIn',
    path: (
      <path d="M3 3h18v18H3zM7.5 10v7M7.5 7v.01M11 17v-7m0 3.5c0-2 1-3.5 3-3.5s2.5 1.5 2.5 3V17" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
  {
    key: 'instagramLink',
    label: 'Instagram',
    path: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <path d="M17.5 6.5v.01" strokeLinecap="round" />
      </>
    ),
  },
  {
    key: 'facebookLink',
    label: 'Facebook',
    path: (
      <path d="M3 3h18v18h-6v-7h2.5l.5-3h-3V9.5c0-1 .5-1.5 1.5-1.5H18V5.2c-.5-.1-1.5-.2-2.5-.2C13.3 5 12 6.4 12 8.7V11H9.5v3H12v7H3z" strokeLinejoin="round" />
    ),
  },
];

const DestinationCard = ({ d, prefix }: { d: PatinaDestinationItem; prefix: string }): JSX.Element => {
  const name = [prefix, destinationName(d)].filter(Boolean).join(' ');
  const href = d.fields?.ctaLink?.value?.href;
  const inner = (
    <>
      <div className="relative aspect-[148/107] w-full overflow-hidden rounded-[8px] bg-neutral-200">
        {d.fields?.backgroundImage && (
          <ImageWrapper
            image={d.fields.backgroundImage}
            wrapperClass="absolute inset-0"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            sizes="(min-width: 1024px) 18vw, 45vw"
            loading="lazy"
          />
        )}
      </div>
      <span className={cn(serif, 'mt-4 block text-[1.15rem] leading-[1.3] text-[#333]', href && 'group-hover:underline')}>
        {name}
      </span>
    </>
  );
  return (
    <li>
      {href ? (
        <a href={href} className="group block underline-offset-4">
          {inner}
        </a>
      ) : (
        inner
      )}
    </li>
  );
};

export const Default = (props: PatinaFooterProps): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;

  if (!fields) {
    return <NoDataFallback componentName="PatinaFooter" />;
  }

  const prefix = fields.destinationPrefix?.value ?? '';
  const destinations = (fields.destinations ?? []).filter((d) => d?.fields);
  const socials = SOCIAL.filter((s) => (fields[s.key] as LinkField | undefined)?.value?.href);

  return (
    <div
      data-component="PatinaFooter"
      id={params?.RenderingIdentifier}
      className={cn('component patina-footer w-full bg-white text-[#333]', sans, params?.styles)}
    >
      {/* Our destinations */}
      <div className={cn(rowGrid, 'px-5 py-14 sm:px-10')}>
        {fields.destinationsHeading && (
          <Text tag="h2" field={fields.destinationsHeading} className={cn(serif, 'text-[1.5rem] font-normal leading-tight')} />
        )}
        {destinations.length > 0 ? (
          <ul className="m-0 grid list-none grid-cols-2 gap-x-3 gap-y-8 p-0 lg:grid-cols-4">
            {destinations.map((d) => (
              <DestinationCard key={d.id} d={d} prefix={prefix} />
            ))}
          </ul>
        ) : (
          isEditing && <p className="is-empty-hint">Pick destinations in the &quot;destinations&quot; field.</p>
        )}
      </div>

      {/* Get to know us */}
      <div className={cn(rowGrid, 'border-t border-[#e5e5e5] px-5 pb-8 pt-8 sm:px-10')}>
        {fields.aboutHeading && (
          <Text tag="h2" field={fields.aboutHeading} className={cn(serif, 'text-[1.5rem] font-normal leading-tight')} />
        )}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:gap-4 lg:pr-[17%]">
          <Column heading={fields.column1Heading} links={fields.column1Links} isEditing={isEditing} />
          <Column heading={fields.column2Heading} links={fields.column2Links} isEditing={isEditing} />
          <div>
            <Column heading={fields.column3Heading} links={fields.column3Links} isEditing={isEditing} />
            {socials.length > 0 && (
              <ul className="m-0 mt-8 flex list-none gap-3 p-0">
                {socials.map((s) => (
                  <li key={s.key}>
                    <a
                      href={(fields[s.key] as LinkField).value.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="block text-[#8a8a8a] transition-colors hover:text-[#333]"
                    >
                      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6">
                        {s.path}
                      </svg>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Copyright + legal */}
      <div className="relative border-t border-[#e5e5e5] px-5 pb-12 pt-12 sm:px-10">
        <BackToTop />
        {fields.copyright && (fields.copyright.value || isEditing) && (
          <Text tag="p" field={fields.copyright} className="text-[0.95rem] text-[#555]" />
        )}
        <LinkList
          items={fields.legalLinks}
          className="mt-12 flex flex-wrap gap-x-8 gap-y-3"
          linkClassName="text-base text-[#555]"
        />
      </div>
    </div>
  );
};
