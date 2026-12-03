import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import type { MandaiMastheadCarouselProps } from '@/components/mandai/mandai-masthead-carousel/mandai-masthead-carousel.props';

jest.mock('lucide-react', () => ({
  ChevronLeft: () => <svg data-testid="icon-prev" />,
  ChevronRight: () => <svg data-testid="icon-next" />,
  Pause: () => <svg data-testid="icon-pause" />,
  Play: () => <svg data-testid="icon-play" />,
  Volume2: () => <svg data-testid="icon-volume" />,
  VolumeX: () => <svg data-testid="icon-mute" />,
}));

jest.mock('../../utils/NoDataFallback', () => ({
  NoDataFallback: ({ componentName }: { componentName: string }) => (
    <div data-testid="no-data-fallback">{componentName}</div>
  ),
}));

jest.mock('@sitecore-content-sdk/nextjs', () => ({
  Text: ({
    field,
    tag: Tag = 'span',
    className,
  }: {
    field?: { value?: string };
    tag?: string;
    className?: string;
  }) =>
    // Like Page builder: an empty field still renders, with a placeholder.
    field ? React.createElement(Tag, { className }, field.value || '[No text in field]') : null,
}));

jest.mock('@/components/content-sdk/CompatibleLink', () => ({
  CompatibleLink: ({
    field,
    className,
  }: {
    field?: { value?: { href?: string; text?: string } };
    className?: string;
  }) => (
    <a href={field?.value?.href} className={className}>
      {field?.value?.text}
    </a>
  ),
}));

jest.mock('@/components/image/ImageWrapper.dev', () => ({
  Default: ({
    image,
    priority,
  }: {
    image?: { value?: { src?: string; alt?: string } };
    priority?: boolean;
  }) =>
    image?.value?.src ? (
      <img
        src={image.value.src}
        alt={image.value.alt ?? ''}
        data-priority={priority ? 'high' : 'auto'}
      />
    ) : null,
}));

const img = (src: string, alt = '') => ({ value: { src, alt, width: 1920, height: 1080 } });
const text = (value: string) => ({ value });
const checked = { value: true };
const link = (href: string, linkText = '') => ({ value: { href, text: linkText } });

const imageSlide = (id: string, heading: string, extra = {}) => ({
  id,
  fields: {
    heading: text(heading),
    subheading: text(`${heading} sub`),
    ctaLink: link(`/${id}`, `Book ${id}`),
    desktopImage: img(`/d-${id}.jpg`, `${heading} desktop`),
    mobileImage: img(`/m-${id}.jpg`, `${heading} mobile`),
    ...extra,
  },
});

const makeProps = (
  fields: MandaiMastheadCarouselProps['fields'] | undefined,
  mode: { isEditing?: boolean; isPreview?: boolean } = {}
): MandaiMastheadCarouselProps =>
  ({
    rendering: { componentName: 'MandaiMastheadCarousel' },
    params: { RenderingIdentifier: 'masthead-1' },
    page: { mode: { isEditing: false, isPreview: false, ...mode } },
    fields,
  }) as unknown as MandaiMastheadCarouselProps;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let Mod: any;

beforeAll(async () => {
  window.matchMedia = jest.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  }));
  Mod = await import('@/components/mandai/mandai-masthead-carousel/MandaiMastheadCarousel');
});

describe('MandaiMastheadCarousel', () => {
  it('shows the datasource fallback when there are no fields', () => {
    render(<Mod.Default {...makeProps(undefined)} />);
    expect(screen.getByTestId('no-data-fallback')).toHaveTextContent('MandaiMastheadCarousel');
  });

  it('renders image slides with heading, sub heading and CTA, only the first visible', () => {
    render(
      <Mod.Default
        {...makeProps({ slides: [imageSlide('a', 'Zoo'), imageSlide('b', 'Bird Paradise')] })}
      />
    );

    expect(screen.getByRole('heading', { name: 'Zoo' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Book a' })).toHaveAttribute('href', '/a');

    const slides = screen
      .getAllByRole('group', { hidden: true })
      .filter((el) => el.getAttribute('aria-roledescription') === 'slide');
    expect(slides).toHaveLength(2);
    expect(slides[0]).toHaveAttribute('aria-hidden', 'false');
    expect(slides[1]).toHaveAttribute('aria-hidden', 'true');
  });

  it('moves between slides with the dots and the arrows', () => {
    render(
      <Mod.Default
        {...makeProps({
          slides: [imageSlide('a', 'One'), imageSlide('b', 'Two'), imageSlide('c', 'Three')],
        })}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Go to slide 3' }));
    expect(screen.getByRole('button', { name: 'Go to slide 3' })).toHaveAttribute(
      'aria-current',
      'true'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(screen.getByRole('button', { name: 'Go to slide 1' })).toHaveAttribute(
      'aria-current',
      'true'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Previous slide' }));
    expect(screen.getByRole('button', { name: 'Go to slide 3' })).toHaveAttribute(
      'aria-current',
      'true'
    );
  });

  it('hides arrows and dots for a single slide', () => {
    render(<Mod.Default {...makeProps({ slides: [imageSlide('a', 'Only')] })} />);
    expect(screen.queryByRole('button', { name: 'Next slide' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Go to slide 1' })).not.toBeInTheDocument();
  });

  it('caps the live carousel at five slides', () => {
    const slides = Array.from({ length: 7 }, (_, i) => imageSlide(`s${i}`, `Slide ${i}`));
    render(<Mod.Default {...makeProps({ slides })} />);
    expect(screen.getByRole('button', { name: 'Go to slide 5' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Go to slide 6' })).not.toBeInTheDocument();
  });

  it('gives high priority only to the first image slide with the box ticked', () => {
    render(
      <Mod.Default
        {...makeProps({
          slides: [
            imageSlide('a', 'First'),
            imageSlide('b', 'Second', { highFetchPriority: checked }),
            imageSlide('c', 'Third', { highFetchPriority: checked }),
          ],
        })}
      />
    );
    const high = screen
      .getAllByRole('img', { hidden: true })
      .filter((el) => el.getAttribute('data-priority') === 'high');
    expect(high.map((el) => el.getAttribute('src'))).toEqual(['/d-b.jpg', '/m-b.jpg']);
  });

  it('works out the media type from the filled fields', async () => {
    const { mediaTypeOf } = await import(
      '@/components/mandai/mandai-masthead-carousel/masthead-media.util'
    );
    expect(mediaTypeOf({ desktopImage: img('/x.jpg') })).toBe('image');
    expect(mediaTypeOf({ desktopVideo: link('/-/media/v.mp4') })).toBe('video');
    expect(mediaTypeOf({ youtubeUrl: text('https://www.youtube.com/embed/abc') })).toBe('youtube');
    expect(
      mediaTypeOf({ vimeoVideoId: text('123'), youtubeUrl: text('https://youtube.com/embed/x') })
    ).toBe('vimeo');
  });

  it('renders video slides without the text block, as AEM did', () => {
    render(
      <Mod.Default
        {...makeProps({
          slides: [
            {
              id: 'v',
              fields: {
                heading: text('Hidden heading'),
                vimeoVideoId: text('76979871'),
                showSoundButton: checked,
              },
            },
          ],
        })}
      />
    );
    expect(screen.queryByText('Hidden heading')).not.toBeInTheDocument();
    expect(screen.getByTitle('Vimeo video')).toHaveAttribute(
      'src',
      expect.stringContaining('player.vimeo.com/video/76979871')
    );
    expect(screen.getByRole('button', { name: 'Sound on' })).toBeInTheDocument();
  });

  it('parses Sitecore datetimes in both formats', async () => {
    const { parseSitecoreDate } = await import(
      '@/components/mandai/mandai-masthead-carousel/masthead-media.util'
    );
    const expected = Date.UTC(2026, 11, 31, 16, 0, 0);
    expect(parseSitecoreDate('20261231T160000Z')).toBe(expected);
    expect(parseSitecoreDate('2026-12-31T16:00:00Z')).toBe(expected);
    expect(parseSitecoreDate('')).toBeNull();
    expect(parseSitecoreDate('not a date')).toBeNull();
  });

  it('counts down to the end date', () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-12-30T16:00:00Z'));
    render(
      <Mod.Default
        {...makeProps({
          slides: [
            imageSlide('a', 'Countdown', {
              showCountdown: checked,
              countdownEnd: text('20261231T170102Z'),
              countdownDescription: text('Until opening'),
            }),
          ],
        })}
      />
    );
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(screen.getByRole('timer')).toHaveTextContent(/1\s*Days/);
    expect(screen.getByRole('timer')).toHaveTextContent(/1\s*Hours/);
    expect(screen.getByText('Until opening')).toBeInTheDocument();
    jest.useRealTimers();
  });

  it('stacks every slide in Page builder so all fields can be edited', () => {
    render(
      <Mod.Default
        {...makeProps(
          { slides: [imageSlide('a', 'One'), imageSlide('b', 'Two')] },
          { isEditing: true }
        )}
      />
    );
    expect(screen.getByRole('heading', { name: 'One' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Two' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Next slide' })).not.toBeInTheDocument();
    expect(screen.getByText(/Slide 1 of 2/)).toBeInTheDocument();
  });

  it('shows the empty countdown description in Page builder only when the countdown is on', () => {
    const { rerender } = render(
      <Mod.Default
        {...makeProps(
          { slides: [imageSlide('a', 'Off', { countdownDescription: text('') })] },
          { isEditing: true }
        )}
      />
    );
    expect(screen.queryByText('[No text in field]')).not.toBeInTheDocument();

    rerender(
      <Mod.Default
        {...makeProps(
          {
            slides: [
              imageSlide('a', 'On', { showCountdown: checked, countdownDescription: text('') }),
            ],
          },
          { isEditing: true }
        )}
      />
    );
    expect(screen.getByText('[No text in field]')).toBeInTheDocument();
  });

  it('shows a filled countdown description even with the countdown off, as AEM did', () => {
    render(
      <Mod.Default
        {...makeProps({
          slides: [imageSlide('a', 'Text', { countdownDescription: text('Opening soon') })],
        })}
      />
    );
    expect(screen.getByText('Opening soon')).toBeInTheDocument();
  });

  it('exports the two height variants', () => {
    expect(typeof Mod.Default).toBe('function');
    expect(typeof Mod.ThreeQuarterHeight).toBe('function');
  });
});
