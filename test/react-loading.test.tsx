import { act, render } from '@testing-library/react';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ReactLoading, { ReactLoading as Named, type LoadingType } from '../src';

const types: LoadingType[] = [
  'blank',
  'balls',
  'bars',
  'bubbles',
  'cubes',
  'cylon',
  'spin',
  'spinningBubbles',
  'spokes',
];

const stretch = new Set<LoadingType>([
  'balls',
  'bars',
  'bubbles',
  'cubes',
  'cylon',
]);

function expectFill(element: HTMLElement, color: string) {
  const probe = document.createElement('div');
  probe.style.fill = color;
  expect(element.style.fill).toBe(probe.style.fill);
}

afterEach(() => {
  vi.useRealTimers();
});

describe('ReactLoading', () => {
  it('exports the same component as the default and the named export', () => {
    expect(Named).toBe(ReactLoading);
  });

  it('renders the balls default in a 64 by 64 box with a white fill', () => {
    const { container } = render(<ReactLoading />);
    const div = container.firstElementChild as HTMLDivElement;
    const svg = div.querySelector('svg');

    expect(div.tagName).toBe('DIV');
    expectFill(div, '#fff');
    expect(div.style.height).toBe('64px');
    expect(div.style.width).toBe('64px');
    expect(svg).toHaveAttribute('class', 'icon-loading');
    expect(svg).toHaveAttribute('width', '64');
    expect(svg).toHaveAttribute('height', '64');
    expect(svg?.querySelector('script')).toBeNull();
    expect(container.innerHTML).not.toContain('dangerouslySetInnerHTML');
  });

  it('puts the ref on the wrapper div and passes other div props through', () => {
    const ref = createRef<HTMLDivElement>();
    const onClick = vi.fn();
    const { container } = render(
      <ReactLoading
        ref={ref}
        className="some-class"
        id="loader"
        aria-label="Loading"
        onClick={onClick}
      />,
    );
    const div = container.firstElementChild as HTMLDivElement;

    expect(ref.current).toBe(div);
    expect(div.className).toBe('some-class');
    expect(div.id).toBe('loader');
    expect(div.getAttribute('aria-label')).toBe('Loading');
    div.click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('merges a caller style with fill, height and width', () => {
    const { container } = render(
      <ReactLoading color="#0af" style={{ marginTop: '4px' }} />,
    );
    const div = container.firstElementChild as HTMLDivElement;

    expectFill(div, '#0af');
    expect(div.style.height).toBe('64px');
    expect(div.style.width).toBe('64px');
    expect(div.style.marginTop).toBe('4px');
  });

  it('lets a caller style override one of those properties without dropping the others', () => {
    const { container } = render(
      <ReactLoading style={{ fill: 'red', height: 10 }} />,
    );
    const div = container.firstElementChild as HTMLDivElement;
    const svg = div.querySelector('svg');

    expect(div.style.fill).toBe('red');
    expect(div.style.height).toBe('10px');
    expect(div.style.width).toBe('64px');
    expect(svg).toHaveAttribute('height', '10');
    expect(svg).toHaveAttribute('width', '64');
  });

  it('applies height and width independently on the svg', () => {
    const { container } = render(<ReactLoading height={20} width={120} />);
    const div = container.firstElementChild as HTMLDivElement;
    const svg = div.querySelector('svg');

    expect(div.style.height).toBe('20px');
    expect(div.style.width).toBe('120px');
    expect(svg).toHaveAttribute('height', '20');
    expect(svg).toHaveAttribute('width', '120');
  });

  it('treats a numeric string as pixels and a percentage as a wrapper size', () => {
    const { container } = render(
      <ReactLoading height="20%" width="48" type="bars" />,
    );
    const div = container.firstElementChild as HTMLDivElement;
    const svg = div.querySelector('svg');

    expect(div.style.height).toBe('20%');
    expect(div.style.width).toBe('48px');
    expect(svg).toHaveAttribute('height', '100%');
    expect(svg).toHaveAttribute('width', '48');
  });

  it('accepts a zero size', () => {
    const { container } = render(<ReactLoading height={0} width={0} />);
    const div = container.firstElementChild as HTMLDivElement;

    expect(div.style.height).toBe('0px');
    expect(div.style.width).toBe('0px');
  });

  it.each(types)(
    'sizes %s without letterboxing linear drawings or stretching circular ones',
    (type) => {
      const { container } = render(
        <ReactLoading type={type} height={20} width={120} />,
      );
      const svg = container.querySelector('svg');
      const aspect = stretch.has(type) ? 'none' : 'xMidYMid meet';

      expect(svg).toHaveAttribute('preserveAspectRatio', aspect);
      expect(svg).toHaveAttribute('viewBox', '0 0 32 32');
      expect(svg).toHaveAttribute('width', '120');
      expect(svg).toHaveAttribute('height', '20');
    },
  );

  it.each(types)('snapshots %s', (type) => {
    const { container } = render(
      <ReactLoading type={type} color="#fff" height={64} width={64} />,
    );
    expect(container.querySelector('svg')?.outerHTML).toMatchSnapshot();
  });

  it('draws blank when the type is not one of the nine', () => {
    const { container } = render(<ReactLoading type={'nope' as LoadingType} />);
    expect(container.querySelector('svg')).toHaveAttribute(
      'class',
      'icon-blank',
    );
  });

  it('shows the chosen type immediately when delay is 0', () => {
    const { container } = render(<ReactLoading delay={0} type="spin" />);
    expect(container.querySelector('svg')).not.toHaveAttribute(
      'class',
      'icon-blank',
    );
    expect(container.querySelectorAll('path').length).toBeGreaterThan(0);
  });

  it('does not delay a negative delay', () => {
    const { container } = render(<ReactLoading delay={-10} type="cubes" />);
    expect(container.querySelectorAll('path').length).toBeGreaterThan(0);
  });

  it('renders blank until the delay has passed, then the chosen type', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const { container } = render(<ReactLoading delay={500} type="bars" />);

    expect(container.querySelector('svg')).toHaveAttribute(
      'class',
      'icon-blank',
    );

    act(() => {
      vi.advanceTimersByTime(499);
    });
    expect(container.querySelector('svg')).toHaveAttribute(
      'class',
      'icon-blank',
    );

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(container.querySelector('svg')).not.toHaveAttribute(
      'class',
      'icon-blank',
    );
    expect(container.querySelectorAll('path').length).toBeGreaterThan(0);
  });

  it('clears the delay timer on unmount', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const clear = vi.spyOn(globalThis, 'clearTimeout');
    const { unmount } = render(<ReactLoading delay={500} type="spin" />);

    unmount();
    expect(clear).toHaveBeenCalled();
    clear.mockRestore();
  });

  it('restarts the delay when the delay prop changes', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const { container, rerender } = render(
      <ReactLoading delay={0} type="spin" />,
    );
    expect(container.querySelectorAll('path').length).toBeGreaterThan(0);

    rerender(<ReactLoading delay={300} type="spin" />);
    expect(container.querySelector('svg')).toHaveAttribute(
      'class',
      'icon-blank',
    );

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(container.querySelectorAll('path').length).toBeGreaterThan(0);

    rerender(<ReactLoading delay={0} type="cylon" />);
    expect(container.querySelectorAll('path').length).toBeGreaterThan(0);
  });
});

describe('server render', () => {
  it.each(types)('renders %s as an svg element', (type) => {
    const html = renderToString(
      <ReactLoading type={type} color="#000" height={32} width={48} />,
    );

    expect(html).toContain('<svg');
    expect(html).toContain('</svg>');
    expect(html).toContain('width="48"');
    expect(html).toContain('height="32"');
    expect(html).not.toContain('dangerouslySetInnerHTML');
    expect(html).not.toContain('<script');
  });

  it('renders blank during a delay because the timer has not run', () => {
    const html = renderToString(<ReactLoading delay={1000} type="spin" />);
    expect(html).toContain('icon-blank');
    expect(html).not.toContain('animateTransform');
  });

  it('renders the chosen type when there is no delay', () => {
    const html = renderToString(<ReactLoading type="spokes" />);
    expect(html).toContain('animate');
    expect(html).not.toContain('icon-blank');
  });
});
