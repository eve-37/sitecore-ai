import type { CSSProperties, JSX } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import { hasValue, linkHref, serif, type MandaiCardItem } from './mandai-shared.util';

/**
 * Rounded image card with the title over a dark gradient at the bottom
 * ("What's New" and "Mandai-Exclusive Experiences" on mandai.com). As on mandai.com the
 * card shows only its title and has no hover effect; the text field is editable in Page builder.
 * The title is optional: without one (e.g. mandai.com's "Be a Friend of Mandai" card, whose
 * image already carries the words) the card is just the image, with no dark gradient.
 */
export const MandaiImageCard = ({
  card,
  isEditing,
  className,
  sizes = '(min-width: 768px) 460px, 85vw',
}: {
  card: MandaiCardItem;
  isEditing: boolean;
  className?: string;
  sizes?: string;
}): JSX.Element => {
  const f = card.fields ?? {};
  const href = linkHref(f.link);
  const hasTitle = hasValue(f.title);
  // Accessible name for a title-less linked card: image alt, else the link text.
  const alt = f.image?.value?.alt;
  const label = hasTitle
    ? undefined
    : (typeof alt === 'string' && alt) || f.link?.value?.text || undefined;

  const body = (
    <>
      <ImageWrapper
        image={f.image}
        wrapperClass="absolute inset-0"
        className="h-full w-full object-cover"
        sizes={sizes}
      />
      {hasTitle && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-[linear-gradient(180deg,rgba(0,0,0,0)_0%,rgba(0,0,0,0.8)_100%)]"
        />
      )}
      <div className="absolute inset-x-0 bottom-0 px-[15px] pb-5 md:px-[25px] md:pb-[35px]">
        {(isEditing || hasTitle) && f.title && (
          <Text
            tag="h3"
            field={f.title}
            className={cn(
              serif,
              'm-0 text-[20px] font-bold leading-[1.2] text-[#fbebce] md:text-[26px]'
            )}
          />
        )}
        {isEditing && f.text && (
          <Text
            tag="p"
            field={f.text}
            className={cn(serif, 'mb-0 mt-1 text-base leading-snug text-[#fbebce]')}
          />
        )}
      </div>
    </>
  );

  const shell = cn(
    'group relative block aspect-[3/2] w-full overflow-hidden rounded-[12px] bg-[#1d3d1d] md:rounded-[20px]',
    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#fc0]',
    className
  );

  if (isEditing) {
    return (
      <div className={shell}>
        {body}
        {f.link && (
          <div className="absolute right-3 top-3 rounded bg-white/[85%] px-2 py-1 text-xs text-black">
            Link: <CompatibleLink field={f.link} />
          </div>
        )}
      </div>
    );
  }

  return href ? (
    <a
      href={href}
      aria-label={label}
      target={f.link?.value?.target || undefined}
      rel={f.link?.value?.target === '_blank' ? 'noopener noreferrer' : undefined}
      className={shell}
    >
      {body}
    </a>
  ) : (
    <div className={shell}>{body}</div>
  );
};

/**
 * Feature card from mandai.com's "A Wilder Way to Eat and Shop" and "Meet our animal
 * residents" carousels: rounded image, dark gradient over the lower half and the title at the
 * bottom. When the card has a text, hovering (mouse only) or keyboard focus slides the title
 * up over 0.4s and reveals the text under it. 3:2 on mobile; on desktop the card takes the
 * image's own proportions (e.g. 709 x 523 animal photos).
 */
export const MandaiRevealCard = ({
  card,
  isEditing,
  sizes = '(min-width: 768px) 560px, 80vw',
}: {
  card: MandaiCardItem;
  isEditing: boolean;
  sizes?: string;
}): JSX.Element => {
  const f = card.fields ?? {};
  const href = linkHref(f.link);
  const hasTitle = hasValue(f.title);
  const hasText = hasValue(f.text);
  const w = Number(f.image?.value?.width) || 3;
  const h = Number(f.image?.value?.height) || 2;
  const alt = f.image?.value?.alt;
  const label = hasTitle
    ? undefined
    : (typeof alt === 'string' && alt) || f.link?.value?.text || undefined;

  const body = (
    <>
      <ImageWrapper
        image={f.image}
        wrapperClass="absolute inset-0"
        className="h-full w-full object-cover"
        sizes={sizes}
      />
      {(hasTitle || hasText) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(180deg,rgba(0,0,0,0)_0%,rgba(0,0,0,0.8)_100%)]"
        />
      )}
      <div className="absolute inset-x-0 bottom-0 px-[15px] pb-5 md:p-[25px]">
        {(isEditing || hasTitle) && f.title && (
          <Text
            tag="h3"
            field={f.title}
            className={cn(
              serif,
              'm-0 pb-[10px] text-[20px] font-bold leading-[1.2] text-[#fbebce] md:text-[26px] md:leading-6'
            )}
          />
        )}
        {(isEditing || hasText) && f.text && (
          <div
            className={cn(
              'grid',
              isEditing
                ? 'grid-rows-[1fr]'
                : 'grid-rows-[0fr] motion-safe:transition-[grid-template-rows] motion-safe:duration-[400ms] group-focus-visible:grid-rows-[1fr] [@media(hover:hover)]:group-hover:grid-rows-[1fr]'
            )}
          >
            <div className="min-h-0 overflow-hidden">
              <Text
                tag="p"
                field={f.text}
                className={cn(
                  serif,
                  'm-0 hidden pb-[5px] text-[20px] leading-6 text-[#fbebce] md:block'
                )}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );

  const shell = cn(
    'group relative block w-full overflow-hidden rounded-[12px] bg-[#1d3d1d] md:rounded-[20px]',
    'aspect-[3/2] md:aspect-[var(--card-ratio)]',
    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#003400]'
  );
  const style = { '--card-ratio': `${w} / ${h}` } as CSSProperties;

  if (isEditing) {
    return (
      <div className={shell} style={style}>
        {body}
        {f.link && (
          <div className="absolute right-3 top-3 rounded bg-white/[85%] px-2 py-1 text-xs text-black">
            Link: <CompatibleLink field={f.link} />
          </div>
        )}
      </div>
    );
  }

  return href ? (
    <a
      href={href}
      aria-label={label}
      target={f.link?.value?.target || undefined}
      rel={f.link?.value?.target === '_blank' ? 'noopener noreferrer' : undefined}
      className={shell}
      style={style}
    >
      {body}
    </a>
  ) : (
    <div className={shell} style={style}>
      {body}
    </div>
  );
};
