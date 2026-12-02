'use client';

import type { JSX } from 'react';
import { useEffect, useId, useRef, useState } from 'react';
import NextLink from 'next/link';
import { Text } from '@sitecore-content-sdk/nextjs';
import { cn } from '@/lib/utils';
import { NoDataFallback } from '@/utils/NoDataFallback';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import { ChevronIcon, caps, destinationName, sans, serif } from '../shared/patina-shared.util';
import type { PatinaHeaderProps } from './patina-header.props';

/**
 * PatinaHeader
 * Patina's top bar (MENU · logo · BOOK) and full-screen menu: an optional expandable
 * destinations entry with image cards, the main links, and a promo (e.g. Imprints).
 *
 * Variants:
 * - Default     -> brand site: always-white bar (Header partial design).
 * - Destination -> destination pages (e.g. Maldives): transparent over the hero with a
 *                  PATINA lockup + subtitle, turning white with BOOK once you scroll past
 *                  the hero; the menu adds links back to the brand site and to reserve.
 */

type Variant = 'brand' | 'destination';

const pill = cn(
  caps,
  'inline-flex h-11 items-center rounded-full bg-white px-6 text-[#333] shadow-[0_2px_10px_rgba(0,0,0,0.12)] transition-colors hover:bg-[#f2efea]',
  'focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#333]'
);

const MenuIcon = ({ open }: { open: boolean }): JSX.Element => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75">
    {open ? (
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
    ) : (
      <path d="M3 6h18M3 12h18M3 18h18" strokeLinecap="round" />
    )}
  </svg>
);

/** True once the page has scrolled most of the way past a full-screen hero. */
const useScrolledPastHero = (enabled: boolean): boolean => {
  const [past, setPast] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    const update = () => setPast(window.scrollY > window.innerHeight * 0.75);
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [enabled]);
  return past;
};

const PatinaHeaderBase = ({ props, variant }: { props: PatinaHeaderProps; variant: Variant }): JSX.Element => {
  const { fields, params, page } = props;
  const isEditing = page?.mode?.isEditing ?? false;
  const isDestination = variant === 'destination';
  const [open, setOpen] = useState(false);
  const [destOpen, setDestOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const uid = useId();
  const menuId = `${uid}-menu`;
  const destId = `${uid}-destinations`;
  const scrolled = useScrolledPastHero(isDestination && !isEditing);

  // Lock page scroll, close on Escape, move focus into the menu and back out again.
  useEffect(() => {
    if (!open) return;
    const toggle = toggleRef.current;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    menuRef.current?.querySelector<HTMLElement>('a, button')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
      toggle?.focus();
    };
  }, [open]);

  if (!fields) {
    return <NoDataFallback componentName="PatinaHeader" />;
  }

  const {
    logo,
    bookLink,
    contactLink,
    destinationsLabel,
    menuLinks,
    promoWordmark,
    promoTagline,
    promoLink,
    subtitle,
    homeLink,
    brandLink,
    reserveLink,
  } = fields;
  const destinations = (fields.destinations ?? []).filter((d) => d?.fields);
  const links = (menuLinks ?? []).filter((l) => l.fields?.link?.value?.href || isEditing);
  const promoCards = (fields.promoCards ?? []).filter((c) => c?.fields?.image?.value?.src).slice(0, 3);
  const has = (l?: { value?: { href?: string } }) => Boolean(l) && (isEditing || Boolean(l?.value?.href));
  const close = () => setOpen(false);

  // Destination header is transparent over the hero until scrolled, opened or edited.
  const solid = !isDestination || isEditing || open || scrolled;
  const homeHref = (isDestination && homeLink?.value?.href) || '/';

  const lockup = isDestination && !solid;
  const logoEl = logo && (isEditing || logo.value?.src) && (
    <NextLink
      href={homeHref}
      prefetch={false}
      aria-label="Patina Hotels & Resorts home"
      onClick={close}
      className="flex flex-col items-center text-white"
    >
      <ImageWrapper
        image={logo}
        wrapperClass={cn('transition-all duration-300', lockup ? 'h-8 w-8' : 'h-10 w-10')}
        className={cn('h-full w-full object-contain', lockup && 'brightness-0 invert')}
        priority
      />
      {lockup && (
        <span aria-hidden="true" className={cn(sans, 'mt-2 flex flex-col items-center leading-none')}>
          <span className="pl-[0.4em] text-[1.35rem] tracking-[0.4em]">PATINA</span>
          {subtitle?.value && (
            <span className="mt-1.5 pl-[0.3em] text-[0.55rem] uppercase tracking-[0.3em]">{subtitle.value}</span>
          )}
        </span>
      )}
    </NextLink>
  );

  const menuButton = (
    <button
      ref={toggleRef}
      type="button"
      aria-expanded={open}
      aria-controls={menuId}
      onClick={() => setOpen((o) => !o)}
      className={cn(sans, caps, 'group inline-flex items-center gap-3 py-2', solid ? 'text-[#333]' : 'text-white')}
    >
      <MenuIcon open={open} />
      <span className={cn(open && 'underline decoration-1 underline-offset-[6px]')}>{open ? 'Close' : 'Menu'}</span>
    </button>
  );

  const bar = (
    <div
      className={cn(
        'relative z-50 transition-colors duration-300',
        solid ? 'bg-white' : 'bg-transparent',
        // Destination bar floats over the hero (not in Page builder, where it stays in flow).
        isDestination && !isEditing && 'fixed inset-x-0 top-0'
      )}
    >
      <div
        className={cn(
          'relative mx-auto flex items-center justify-between px-5 transition-[height] duration-300 sm:px-[78px]',
          lockup ? 'h-[96px] items-start pt-5' : 'h-[72px]'
        )}
      >
        <div className="flex flex-1 items-center">{menuButton}</div>
        <div className="flex items-center justify-center">{logoEl}</div>
        <div className={cn(sans, 'flex flex-1 items-center justify-end gap-5')}>
          {open && has(contactLink) && contactLink && (
            <CompatibleLink field={contactLink} onClick={close} className={cn(caps, 'hidden text-[#333] hover:underline sm:inline')} />
          )}
          {solid && has(bookLink) && bookLink && <CompatibleLink field={bookLink} className={pill} />}
        </div>
      </div>
    </div>
  );

  const secondary = isDestination && (has(brandLink) || has(reserveLink)) && (
    <div className={cn(sans, 'mt-14 flex flex-col items-center gap-5 text-center')}>
      {has(reserveLink) && reserveLink && (
        <CompatibleLink field={reserveLink} onClick={close} className={cn(serif, 'text-[1.5rem] text-[#333] hover:underline')} />
      )}
      {has(brandLink) && brandLink && (
        <CompatibleLink field={brandLink} onClick={close} className={cn(caps, 'text-[#6b6b6b] hover:underline')} />
      )}
    </div>
  );

  return (
    <div
      data-component="PatinaHeader"
      data-variant={variant}
      data-solid={solid}
      id={params?.RenderingIdentifier}
      className={cn('component patina-header relative z-50 w-full', !isDestination && 'bg-white', params?.styles)}
    >
      {bar}
      {/* The layout's header wrapper pulls the page up 38px on mobile; cancel it so the
          floating destination bar sits exactly over the top of the hero. */}
      {isDestination && !isEditing && <div aria-hidden="true" className="h-[38px] lg:hidden" />}

      <div
        id={menuId}
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        hidden={!open}
        className="fixed inset-x-0 bottom-0 top-[72px] z-40 overflow-y-auto bg-white"
      >
        <nav aria-label="Main" className="mx-auto flex min-h-full max-w-[1100px] flex-col items-center px-5 pb-16 pt-[12vh]">
          <ul className={cn(serif, 'm-0 flex list-none flex-col items-center gap-[0.55rem] p-0 text-center text-[1.5rem] leading-[1.6] text-[#333]')}>
            {destinations.length > 0 && (
              <li className="flex flex-col items-center">
                <button
                  type="button"
                  aria-expanded={destOpen}
                  aria-controls={destId}
                  onClick={() => setDestOpen((o) => !o)}
                  className={cn('inline-flex items-center gap-2 hover:underline', destOpen && 'text-[#9a7b55] underline underline-offset-4')}
                >
                  {destinationsLabel?.value || 'Destinations'}
                  <ChevronIcon className={cn('h-1.5 w-2.5 transition-transform', destOpen && 'rotate-180')} />
                </button>
                <ul id={destId} hidden={!destOpen} className="m-0 mb-6 mt-8 grid list-none grid-cols-2 gap-x-4 gap-y-6 p-0 sm:grid-cols-4">
                  {destinations.map((d) => {
                    const href = d.fields?.ctaLink?.value?.href;
                    const card = (
                      <>
                        <span className="relative block aspect-square w-[148px] max-w-[40vw] overflow-hidden rounded-[8px] bg-neutral-200">
                          {d.fields?.backgroundImage && (
                            <ImageWrapper
                              image={d.fields.backgroundImage}
                              wrapperClass="absolute inset-0"
                              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                              sizes="148px"
                              loading="lazy"
                            />
                          )}
                        </span>
                        <span className="mt-3 block text-left text-base">{destinationName(d)}</span>
                      </>
                    );
                    return (
                      <li key={d.id}>
                        {href ? (
                          <a href={href} onClick={close} className="group block">
                            {card}
                          </a>
                        ) : (
                          <span className="block">{card}</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </li>
            )}
            {links.map((l) => (
              <li key={l.id}>
                <CompatibleLink field={l.fields!.link!} onClick={close} className="underline-offset-4 decoration-1 hover:underline" />
              </li>
            ))}
          </ul>

          {secondary}

          {(promoWordmark?.value || isEditing) && promoWordmark && (
            <div className="mt-24 flex flex-col items-center text-center text-[#333]">
              {promoLink?.value?.href && !isEditing ? (
                <a href={promoLink.value.href} onClick={close} className="group flex flex-col items-center">
                  <span className={cn(serif, 'text-[3rem] uppercase leading-none tracking-[-0.04em]')}>{promoWordmark.value}</span>
                  {promoTagline?.value && <span className={cn(sans, 'mt-3 text-base text-[#8a8a8a] group-hover:underline')}>{promoTagline.value}</span>}
                </a>
              ) : (
                <>
                  <Text tag="span" field={promoWordmark} className={cn(serif, 'text-[3rem] uppercase leading-none tracking-[-0.04em]')} />
                  {promoTagline && <Text tag="span" field={promoTagline} className={cn(sans, 'mt-3 text-base text-[#8a8a8a]')} />}
                </>
              )}
              {promoCards.length > 0 && (
                <div aria-hidden="true" className="relative mt-10 h-[200px] w-[300px]">
                  {promoCards.map((c, i) => {
                    const fan = [
                      'left-0 top-10 -rotate-[8deg]',
                      'left-[60px] top-4 rotate-[-2deg]',
                      'left-[120px] top-0 rotate-[12deg]',
                    ][i];
                    return (
                      <span key={c.id} className={cn('absolute block h-[150px] w-[180px] overflow-hidden rounded-[10px] shadow-lg', fan)} style={{ zIndex: i }}>
                        <ImageWrapper image={c.fields.image} wrapperClass="absolute inset-0" className="h-full w-full object-cover" sizes="180px" loading="lazy" />
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </nav>
      </div>
    </div>
  );
};

export const Default = (props: PatinaHeaderProps): JSX.Element => <PatinaHeaderBase props={props} variant="brand" />;

export const Destination = (props: PatinaHeaderProps): JSX.Element => (
  <PatinaHeaderBase props={props} variant="destination" />
);
