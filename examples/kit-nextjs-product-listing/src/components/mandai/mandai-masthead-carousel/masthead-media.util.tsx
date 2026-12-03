'use client';

import type { JSX } from 'react';
import { useEffect, useRef, useState } from 'react';
import type { Field, ImageField, LinkField } from '@sitecore-content-sdk/nextjs';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Default as ImageWrapper } from '@/components/image/ImageWrapper.dev';
import type {
  MandaiMastheadMediaType,
  MandaiMastheadSlideFields,
} from './mandai-masthead-carousel.props';

/*
 * Media pieces for MandaiMastheadCarousel. `.util.tsx` keeps this file out of the
 * Sitecore component map.
 */

/** AEM's `isMobile()` breakpoint (max-width: 992px). */
export const MOBILE_QUERY = '(max-width: 992px)';

/* ----------------------------------------------------------------------------------------
 * Field helpers
 * ------------------------------------------------------------------------------------- */

export const isChecked = (field?: Field<boolean>): boolean => {
  const v = field?.value as unknown;
  return v === true || v === 1 || v === '1' || v === 'true';
};

export const textValue = (field?: Field<string>): string => (field?.value ?? '').toString().trim();

export const intValue = (field: Field<string | number> | undefined, fallback: number): number => {
  const n = Number.parseInt(String(field?.value ?? ''), 10);
  return Number.isFinite(n) ? n : fallback;
};

export const linkHref = (link?: LinkField): string => link?.value?.href?.trim() ?? '';

export const hasImage = (image?: ImageField): boolean => Boolean(image?.value?.src);

/**
 * AEM had an explicit "Media Type" select. In Sitecore every field is visible at once, so
 * the type comes from which fields are filled: Vimeo -> YouTube -> MP4 -> image.
 */
export const mediaTypeOf = (f: MandaiMastheadSlideFields): MandaiMastheadMediaType => {
  if (textValue(f.vimeoVideoId) || textValue(f.vimeoMobileVideoId)) return 'vimeo';
  if (textValue(f.youtubeUrl)) return 'youtube';
  if (linkHref(f.desktopVideo) || linkHref(f.mobileVideo)) return 'video';
  return 'image';
};

/** Sitecore Datetime arrives as ISO ("2026-12-31T16:00:00Z") or raw ("20261231T160000Z"). */
export const parseSitecoreDate = (raw?: string): number | null => {
  if (!raw) return null;
  const compact = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z?$/.exec(raw.trim());
  const iso = compact
    ? `${compact[1]}-${compact[2]}-${compact[3]}T${compact[4]}:${compact[5]}:${compact[6]}Z`
    : raw;
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? null : ms;
};

/** True when the viewport matches AEM's mobile breakpoint. False on the server. */
export const useIsMobile = (): boolean => {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return isMobile;
};

/* ----------------------------------------------------------------------------------------
 * Images
 * ------------------------------------------------------------------------------------- */

const coverImg = 'h-full w-full object-cover';

/**
 * Desktop image from 1025px up, mobile image below (AEM's <picture> breakpoint).
 * If only one image is set it is used at every width.
 */
export const ResponsiveImage = ({
  desktop,
  mobile,
  priority,
  className,
}: {
  desktop?: ImageField;
  mobile?: ImageField;
  priority?: boolean;
  className?: string;
}): JSX.Element | null => {
  const hasDesktop = hasImage(desktop);
  const hasMobile = hasImage(mobile);
  if (!hasDesktop && !hasMobile) return null;
  const loading = priority ? 'eager' : undefined;

  if (hasDesktop && hasMobile) {
    return (
      <>
        <ImageWrapper
          image={desktop}
          priority={priority}
          loading={loading}
          sizes="100vw"
          wrapperClass={cn('absolute inset-0 hidden min-[1025px]:block', className)}
          className={coverImg}
        />
        <ImageWrapper
          image={mobile}
          priority={priority}
          loading={loading}
          sizes="100vw"
          wrapperClass={cn('absolute inset-0 min-[1025px]:hidden', className)}
          className={coverImg}
        />
      </>
    );
  }

  return (
    <ImageWrapper
      image={hasDesktop ? desktop : mobile}
      priority={priority}
      loading={loading}
      sizes="100vw"
      wrapperClass={cn('absolute inset-0', className)}
      className={coverImg}
    />
  );
};

/* ----------------------------------------------------------------------------------------
 * Video controls (top-right sound and play buttons)
 * ------------------------------------------------------------------------------------- */

const controlBtn =
  'pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white transition-colors hover:bg-black/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fc0]';

export const VideoControls = ({
  showSound,
  showPlay,
  muted,
  playing,
  onToggleSound,
  onTogglePlay,
  hideOnMobile,
}: {
  showSound: boolean;
  showPlay: boolean;
  muted: boolean;
  playing: boolean;
  onToggleSound: () => void;
  onTogglePlay: () => void;
  hideOnMobile?: boolean;
}): JSX.Element | null => {
  if (!showSound && !showPlay) return null;
  return (
    <div
      className={cn(
        'absolute right-[50px] top-5 z-[5] flex flex-col gap-[15px] max-[1200px]:right-4 max-[1024px]:right-5 max-[992px]:gap-5',
        hideOnMobile && 'max-[992px]:hidden'
      )}
    >
      {showSound && (
        <button
          type="button"
          className={controlBtn}
          onClick={onToggleSound}
          aria-label={muted ? 'Sound on' : 'Sound off'}
        >
          {muted ? (
            <VolumeX aria-hidden="true" className="h-5 w-5" />
          ) : (
            <Volume2 aria-hidden="true" className="h-5 w-5" />
          )}
        </button>
      )}
      {showPlay && (
        <button
          type="button"
          className={controlBtn}
          onClick={onTogglePlay}
          aria-label={playing ? 'Pause video' : 'Play video'}
        >
          {playing ? (
            <Pause aria-hidden="true" className="h-5 w-5" />
          ) : (
            <Play aria-hidden="true" className="h-5 w-5" />
          )}
        </button>
      )}
    </div>
  );
};

/** Iframe sized to cover the slide at 16:9, like AEM's screen-tall / screen-wide classes. */
const coverIframe =
  'pointer-events-none absolute left-1/2 top-1/2 aspect-video min-h-full w-[max(100%,calc(var(--masthead-h)*16/9))] -translate-x-1/2 -translate-y-1/2 border-0';

/* ----------------------------------------------------------------------------------------
 * MP4 video
 * ------------------------------------------------------------------------------------- */

export const Mp4Video = ({
  fields,
  isActive,
}: {
  fields: MandaiMastheadSlideFields;
  isActive: boolean;
}): JSX.Element => {
  const ref = useRef<HTMLVideoElement>(null);
  const isMobile = useIsMobile();
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);

  const desktopSrc = linkHref(fields.desktopVideo);
  const mobileSrc = linkHref(fields.mobileVideo);
  // AEM "no-mobile-src": on mobile, show the mobile image instead of a video.
  const useMobileImage = isMobile && !mobileSrc && hasImage(fields.mobileImage);
  const src = isMobile ? mobileSrc || desktopSrc : desktopSrc || mobileSrc;

  // Play the active slide, pause and mute the others (AEM beforeChange handler).
  useEffect(() => {
    const video = ref.current;
    if (!video || useMobileImage) return;
    if (isActive) {
      video
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    } else {
      video.pause();
      video.muted = true;
      setMuted(true);
      setPlaying(false);
    }
  }, [isActive, src, useMobileImage]);

  const toggleSound = () => {
    const video = ref.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };
  const togglePlay = () => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      video
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  return (
    <>
      {useMobileImage ? (
        <ResponsiveImage mobile={fields.mobileImage} />
      ) : (
        <video
          ref={ref}
          key={src}
          className="absolute inset-0 h-full w-full object-cover"
          src={src || undefined}
          loop
          muted
          autoPlay={isActive}
          playsInline
          preload="metadata"
        />
      )}
      <VideoControls
        showSound={isChecked(fields.showSoundButton)}
        showPlay={isChecked(fields.showPlayButton)}
        muted={muted}
        playing={playing}
        onToggleSound={toggleSound}
        onTogglePlay={togglePlay}
        hideOnMobile={!mobileSrc && hasImage(fields.mobileImage)}
      />
    </>
  );
};

/* ----------------------------------------------------------------------------------------
 * YouTube
 * ------------------------------------------------------------------------------------- */

const youtubeCommand = (iframe: HTMLIFrameElement | null, func: string) =>
  iframe?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*');

export const YouTubeVideo = ({ fields }: { fields: MandaiMastheadSlideFields }): JSX.Element => {
  const ref = useRef<HTMLIFrameElement>(null);
  const [muted, setMuted] = useState(true);
  const url = textValue(fields.youtubeUrl).split('?')[0];
  const src = `${url}?autoplay=1&mute=1&playsinline=1&enablejsapi=1&loop=1&controls=0`;

  const toggleSound = () => {
    youtubeCommand(ref.current, muted ? 'unMute' : 'mute');
    setMuted(!muted);
  };

  return (
    <>
      <iframe
        ref={ref}
        src={src}
        title="YouTube video"
        className={coverIframe}
        allow="autoplay; fullscreen; encrypted-media"
        allowFullScreen
      />
      <VideoControls
        showSound={isChecked(fields.showSoundButton)}
        showPlay={false}
        muted={muted}
        playing
        onToggleSound={toggleSound}
        onTogglePlay={() => undefined}
      />
    </>
  );
};

/* ----------------------------------------------------------------------------------------
 * Vimeo (background player, controlled with Vimeo's postMessage API)
 * ------------------------------------------------------------------------------------- */

const vimeoCommand = (iframe: HTMLIFrameElement | null, method: string, value?: number) =>
  iframe?.contentWindow?.postMessage(
    JSON.stringify(value === undefined ? { method } : { method, value }),
    '*'
  );

const vimeoSrc = (id: string, loop: boolean) =>
  `https://player.vimeo.com/video/${encodeURIComponent(id)}?autoplay=1&loop=${loop ? 1 : 0}&muted=1&background=1&title=0&byline=0&portrait=0&controls=0&playsinline=1&autopause=0`;

export const VimeoVideo = ({
  fields,
  isActive,
}: {
  fields: MandaiMastheadSlideFields;
  isActive: boolean;
}): JSX.Element => {
  const isMobile = useIsMobile();
  const desktopRef = useRef<HTMLIFrameElement>(null);
  const mobileRef = useRef<HTMLIFrameElement>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);

  const desktopId = textValue(fields.vimeoVideoId);
  const mobileId = textValue(fields.vimeoMobileVideoId);
  const loop = isChecked(fields.vimeoLoop);
  const mobileFallback = !mobileId && hasImage(fields.mobileImage);
  const current = () => (isMobile && mobileId ? mobileRef.current : desktopRef.current);

  // Pause and mute when the slide leaves, play when it comes back.
  useEffect(() => {
    const iframe = isMobile && mobileId ? mobileRef.current : desktopRef.current;
    if (isActive) {
      vimeoCommand(iframe, 'play');
      setPlaying(true);
    } else {
      vimeoCommand(iframe, 'pause');
      vimeoCommand(iframe, 'setVolume', 0);
      setPlaying(false);
      setMuted(true);
    }
  }, [isActive, isMobile, mobileId]);

  const toggleSound = () => {
    vimeoCommand(current(), 'setVolume', muted ? 1 : 0);
    setMuted(!muted);
  };
  const togglePlay = () => {
    vimeoCommand(current(), playing ? 'pause' : 'play');
    setPlaying(!playing);
  };

  return (
    <>
      {desktopId && (
        <iframe
          ref={desktopRef}
          src={vimeoSrc(desktopId, loop)}
          title="Vimeo video"
          className={cn(coverIframe, mobileId || mobileFallback ? 'max-[992px]:hidden' : '')}
          allow="autoplay; fullscreen"
          allowFullScreen
        />
      )}
      {mobileId && (
        <iframe
          ref={mobileRef}
          src={vimeoSrc(mobileId, loop)}
          title="Vimeo video"
          className={cn(coverIframe, desktopId ? 'min-[993px]:hidden' : '')}
          allow="autoplay; fullscreen"
          allowFullScreen
        />
      )}
      {mobileFallback && (
        <div className="min-[993px]:hidden">
          <ResponsiveImage mobile={fields.mobileImage} />
        </div>
      )}
      {(desktopId || mobileId) && (
        <VideoControls
          showSound={isChecked(fields.showSoundButton)}
          showPlay={isChecked(fields.showPlayButton)}
          muted={muted}
          playing={playing}
          onToggleSound={toggleSound}
          onTogglePlay={togglePlay}
          hideOnMobile={mobileFallback}
        />
      )}
    </>
  );
};

/* ----------------------------------------------------------------------------------------
 * Countdown timer
 * ------------------------------------------------------------------------------------- */

type Remaining = { days: number; hours: number; minutes: number; seconds: number };

const remainingUntil = (end: number): Remaining => {
  const d = Math.max(0, end - Date.now());
  return {
    days: Math.floor(d / 86_400_000),
    hours: Math.floor((d % 86_400_000) / 3_600_000),
    minutes: Math.floor((d % 3_600_000) / 60_000),
    seconds: Math.floor((d % 60_000) / 1000),
  };
};

/**
 * Counts down to `end`. At zero it sends the visitor to `redirectHref`, on the live site
 * only (AEM `data-mode="publish"`), never in Page builder or Preview.
 */
export const Countdown = ({
  end,
  redirectHref,
  allowRedirect,
  centered,
}: {
  end: number;
  redirectHref: string;
  allowRedirect: boolean;
  centered: boolean;
}): JSX.Element => {
  // Filled in after mount so the server and client markup match.
  const [left, setLeft] = useState<Remaining | null>(null);

  useEffect(() => {
    const tick = () => {
      const next = remainingUntil(end);
      setLeft(next);
      if (end - Date.now() <= 0) {
        window.clearInterval(id);
        if (allowRedirect && redirectHref) window.location.assign(redirectHref);
      }
    };
    const id = window.setInterval(tick, 1000);
    tick();
    return () => window.clearInterval(id);
  }, [end, redirectHref, allowRedirect]);

  const units: Array<[keyof Remaining, string]> = [
    ['days', 'Days'],
    ['hours', 'Hours'],
    ['minutes', 'Mins'],
    ['seconds', 'Secs'],
  ];

  return (
    <div className="mb-[1.875rem] max-[1440px]:mb-5" role="timer" aria-live="off">
      <ul
        className={cn(
          'm-0 flex list-none p-0',
          centered ? 'justify-center' : 'justify-start max-[991px]:justify-center'
        )}
      >
        {units.map(([key, label]) => (
          <li
            key={key}
            className="mr-5 flex flex-col items-center text-center text-[2.375rem] font-bold leading-[2.625rem] text-[#fc0] last:mr-0 max-[1440px]:text-[1.875rem] max-[1440px]:leading-[2.125rem] max-[992px]:mr-[1.125rem] max-[992px]:text-[1.313rem] max-[992px]:leading-[1.563rem]"
          >
            <span className="mb-[5px] inline-block h-20 w-[5.938rem] bg-white text-[2.625rem] leading-[5rem] text-black max-[1440px]:h-[4.375rem] max-[1440px]:w-[5.313rem] max-[1440px]:text-[2.125rem] max-[1440px]:leading-[4.375rem] max-[992px]:h-[2.813rem] max-[992px]:w-[3.438rem] max-[992px]:text-[1.563rem] max-[992px]:leading-[2.813rem]">
              {left ? left[key] : ' '}
            </span>
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
};
