'use client';

import { useCallback, useEffect, useRef, useState, type JSX } from 'react';
import { cn } from '@/lib/utils';
import { serif } from '../shared/mandai-shared.util';

export interface AnchorNavLink {
  text: string;
  /** Target element id, without "#". */
  target: string;
}

/** Space left above a target after a jump: the bar's height plus this (mandai.com values). */
const extraOffset = (): number => (window.matchMedia('(min-width: 992px)').matches ? 140 : 60);

/**
 * Yellow anchor bar: sticks to the top of the window once scrolled past, highlights the
 * section in view (scroll spy), smooth-scrolls to a section on click and keeps the active
 * link in view when the bar scrolls sideways on small screens.
 */
export const AnchorNavBar = ({
  links,
  label,
}: {
  links: AnchorNavLink[];
  label: string;
}): JSX.Element => {
  const slotRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [stuck, setStuck] = useState(false);
  const [height, setHeight] = useState(0);
  const [active, setActive] = useState(-1);

  const update = useCallback(() => {
    const slot = slotRef.current;
    const nav = navRef.current;
    if (!slot || !nav) return;
    const navH = nav.offsetHeight;
    setHeight(navH);
    setStuck(slot.getBoundingClientRect().top < 0);
    const line = navH + extraOffset() + 1;
    let current = -1;
    links.forEach((l, i) => {
      const el = document.getElementById(l.target);
      if (el && el.getBoundingClientRect().top <= line) current = i;
    });
    setActive(current);
  }, [links]);

  useEffect(() => {
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [update]);

  // Keep the active link visible when the list scrolls sideways (small screens).
  useEffect(() => {
    const list = listRef.current;
    const item = active >= 0 ? (list?.children[active] as HTMLElement | undefined) : undefined;
    if (!list || !item || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({
      left: item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2,
      behavior: 'smooth',
    });
  }, [active]);

  const jump = (e: React.MouseEvent<HTMLAnchorElement>, target: string): void => {
    const el = document.getElementById(target);
    if (!el) return;
    e.preventDefault();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const navH = navRef.current?.offsetHeight ?? 0;
    const top = el.getBoundingClientRect().top + window.scrollY - navH - extraOffset();
    window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
    history.pushState(null, '', `#${target}`);
  };

  return (
    <div ref={slotRef} style={stuck ? { height } : undefined}>
      <nav
        ref={navRef}
        aria-label={label}
        className={cn('w-full bg-[#fc0]', stuck ? 'fixed inset-x-0 top-0 z-10' : 'relative')}
      >
        <ul
          ref={listRef}
          className={cn(
            'm-0 list-none overflow-hidden whitespace-nowrap p-0 text-center text-[0px]',
            // As on mandai.com: swipeable only on touch screens, with a 5px scrollbar.
            '[@media(pointer:coarse)]:overflow-x-auto [&::-webkit-scrollbar]:h-[5px] [&::-webkit-scrollbar-thumb]:shadow-[inset_0_0_1px_rgba(0,0,0,0.5)]'
          )}
        >
          {links.map((l, i) => (
            <li
              key={l.target + i}
              className="mt-[5px] inline-block p-[25px] align-middle text-base leading-6 min-[992px]:pb-[26px]"
            >
              <a
                href={`#${l.target}`}
                aria-current={i === active ? 'location' : undefined}
                onClick={(e) => jump(e, l.target)}
                className={cn(
                  serif,
                  'border-b-2 text-[16.288px] font-bold leading-[1.2] text-[#003400] no-underline transition-colors duration-300 min-[992px]:text-[20.72px]',
                  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#003400]',
                  i === active
                    ? 'border-[#003400]'
                    : 'border-transparent [@media(hover:hover)]:hover:border-[#003400]'
                )}
              >
                {l.text}
              </a>
            </li>
          ))}
        </ul>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/5 bg-[linear-gradient(to_right,rgba(255,204,0,0)_0,#fc0_100%)] max-[1024px]:block"
        />
      </nav>
    </div>
  );
};
