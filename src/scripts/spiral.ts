import { bind, play, setEnabled, setVolume } from 'cuelume';
import { DESK, LAST, STEPS, TALL, type Drawing, type Point } from './golden';

const root = document.documentElement;
const find = <T extends Element>(q: string) => document.querySelector<T>(q)!;

const stage = find<HTMLElement>('.stage');
const drawingEl = find<SVGElement>('.drawing');
const middle = find<HTMLElement>('.middle');
const home = middle.firstElementChild!;
const toggle = find<HTMLElement>('.toggle');
const points = [...stage.querySelectorAll<HTMLElement>('.point')];
const paths = {
  squares: find('.squares'),
  curl: find('.curl'),
  trail: find('.trail'),
  walked: find('.walked'),
};

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (n: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, n));

/* A critically damped spring: it never bounces, and it keeps its speed when the goal changes
   halfway. `response` is roughly the seconds it takes to arrive. */
type Spring = [value: number, speed: number];
const spring = (s: Spring, goal: number, response: number, dt: number) => {
  const w = (2 * Math.PI) / response;
  const d = s[0] - goal;
  const c = s[1] + w * d;
  const e = Math.exp(-w * dt);
  s[0] = goal + (d + c * dt) * e;
  s[1] = (s[1] - w * c * dt) * e;
};
/** True once it has arrived, and it then sits exactly on the goal. */
const settle = (s: Spring, goal: number, near: number) => {
  if (Math.abs(s[0] - goal) > near || Math.abs(s[1]) > near * 12) return false;
  s[0] = goal;
  s[1] = 0;
  return true;
};

/* What the visitor asked for. */
let open = '';
let dotted = false;
/* What is on screen right now: how solid the line is, how far the dark line has walked, and how
   visible the text is. Everything moves from here. */
const fill: Spring = [1, 0];
const walk: Spring = [0, 0];
const text: Spring = [1, 0];
let shown = '';
let frame = 0;

/* Set by measure(), in pixels. */
let drawing: Drawing = DESK;
let u = 1;
let icon = 24;
let pts: Point[] = [];
let curl: Point[] = [];

const xy = (p: Point) => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
const between = (on: Point[], f: number): Point => {
  const i = Math.floor(f);
  const a = on[i];
  const b = on[Math.min(on.length - 1, i + 1)];
  return [mix(a[0], b[0], f - i), mix(a[1], b[1], f - i)];
};

/** Places everything for this window. The sizes come from the CSS. */
const measure = () => {
  const css = getComputedStyle(root);
  const px = (name: string) => parseFloat(css.getPropertyValue(name));
  const tall = px('--tall') === 1;
  const w = stage.clientWidth;
  if (!w) return;
  u = px('--u');
  icon = px('--icon');
  drawing = tall ? TALL : DESK;
  const cy = stage.clientHeight / 2 + (tall ? 4 : 0);
  const place = ([x, y]: Point): Point => [w / 2 + x * u, cy + y * u];
  pts = drawing.pts.map(place);
  curl = drawing.curl.map(place);
  paths.squares.setAttribute(
    'd',
    drawing.squares
      .map((l) => 'M' + l.map((p) => xy(place(p))).join('L'))
      .join(''),
  );

  points.forEach((el, i) => {
    const [x, y] = pts[i * STEPS];
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    /* A name sits centred above its icon. When another icon is right above, it moves to the free
       side, and near the edge of a narrow window it opens inwards. */
    const above = points
      .map((_, j) => pts[j * STEPS])
      .find((o) => y - o[1] > 20 && y - o[1] < 74 && Math.abs(o[0] - x) < 60);
    const side = tall && Math.min(x, w - x) < 90;
    const tip = el.querySelector<HTMLElement>('.tip')!.style;
    if (!side && !above) {
      tip.cssText = '';
      return;
    }
    const left = side ? x > w / 2 : above![0] > x;
    const edge = side ? (left ? 20 : -20) : above![0] - x + (left ? -16 : 16);
    tip.left = 22 + edge + 'px';
    tip.setProperty('--x', left ? '-100%' : '0%');
    tip.transformOrigin =
      (left ? `calc(100% - ${edge}px)` : -edge + 'px') + ' 100%';
  });
  paint();
  stage.classList.add('ready');
};

/** Draws the line and the text as they are at this moment. */
const paint = () => {
  if (!pts.length) return;
  const f = clamp(fill[0], 0, 1);
  /* The line stops just short of each icon, and dots stop a bit sooner. */
  const solid = icon * 0.92;
  const dots = solid + 5;
  const clear = mix(dots, solid, f);
  const covered = (p: Point) =>
    points.some((_, i) => {
      const m = pts[i * STEPS];
      return Math.hypot(p[0] - m[0], p[1] - m[1]) < clear;
    });
  /** Finds exactly where that distance is reached. */
  const edge = (on: number, off: number) => {
    for (let n = 0; n < 6; n++) {
      const m = (on + off) / 2;
      if (covered(between(pts, m))) off = m;
      else on = m;
    }
    return on;
  };
  /* The stretches of line left to draw, as [from, to] along the spiral. */
  type Run = [from: number, to: number];
  const runs: Run[] = [];
  for (let i = 0, from = -1; i <= LAST + 1; i++) {
    const off = i > LAST || covered(pts[i]);
    if (!off && from < 0) from = i;
    if (off && from >= 0) {
      if (i - from > 8)
        runs.push([
          from ? edge(from, from - 1) : 0,
          i > LAST ? LAST : edge(i - 1, i),
        ]);
      from = -1;
    }
  }
  /* A dotted line is the same line cut into even pieces, each shrunk to a dot. While it turns
     solid the pieces grow until they meet. */
  const cut = ([from, to]: Run, every: number): Run[] => {
    if (f === 1) return [[from, to]];
    const out: Run[] = [];
    const half = (f * every) / 2;
    for (let at = from; at <= to + every / 4; at += every) {
      const m = Math.min(at, to);
      out.push([Math.max(from, m - half), Math.min(to, m + half)]);
    }
    return out;
  };
  /* As many dots as fit evenly between two icons. */
  const every = (i: number) => {
    const len = drawing.lens[i] * u;
    const room = Math.max(1, len - 2 * dots);
    return (STEPS * room) / len / Math.max(1, Math.round(room / (icon * 0.75)));
  };
  const draw = (list: Run[], to: number, on: Point[]) =>
    list
      .filter(([from]) => from <= to)
      .map(([from, end]) => {
        const stop = Math.min(end, to);
        const out = [xy(between(on, from))];
        for (let i = Math.floor(from) + 1; i < stop; i++) out.push(xy(on[i]));
        return 'M' + out.join('L') + 'L' + xy(between(on, stop));
      })
      .join('');

  const pieces = runs.flatMap((run) =>
    cut(run, every(Math.floor((run[0] + run[1]) / 2 / STEPS))),
  );
  /* Dots sit closer together in the tight curl. */
  const curlLen = drawing.curlLen * u;
  const curlEnd = STEPS * (1 - clear / curlLen);
  const curlDots = Math.round((curlLen - clear) / (icon / 2));
  paths.curl.setAttribute(
    'd',
    draw(cut([0, curlEnd], curlEnd / curlDots), STEPS, curl),
  );
  paths.trail.setAttribute('d', draw(pieces, LAST, pts));
  paths.walked.setAttribute(
    'd',
    walk[0] > 0.5 ? draw(pieces, walk[0], pts) : '',
  );
  drawingEl.style.strokeWidth = mix(icon / 6, 1.5, f).toFixed(2);

  middle.style.setProperty('--t', clamp(text[0], 0, 1).toFixed(3));
  middle.setAttribute('aria-busy', String(text[0] !== 1));
};

/** Swaps the middle text. An item's words come from its entry in the list. */
const show = (id: string) => {
  shown = id;
  if (!id) return middle.replaceChildren(home);
  const copy = document.getElementById(id)!.cloneNode(true) as Element;
  copy.removeAttribute('id');
  middle.replaceChildren(copy);
};

/** Moves everything on by dt seconds. False once it is all still. */
const step = (dt: number) => {
  const solid = dotted ? 0 : 1;
  const stop =
    Math.max(
      0,
      points.findIndex((p) => p.dataset.id === open),
    ) * STEPS;
  spring(fill, solid, 0.5, dt);
  spring(walk, stop, 0.5, dt);
  /* The old text dissolves first, and the new text takes its place once it can no longer be
     seen. Going back to the same item halfway simply brings it back. */
  const leaving = shown !== open;
  spring(text, leaving ? 0 : 1, leaving ? 0.28 : 0.55, dt);
  if (leaving && text[0] < 0.05) {
    show(open);
    text[1] = 0;
  }
  const still = [
    settle(fill, solid, 0.002),
    settle(walk, stop, 0.5),
    !leaving && settle(text, 1, 0.002),
  ];
  return still.includes(false);
};

const run = () => {
  if (calm.matches) {
    /* Reduced motion: no travel, just a short fade. */
    const before = { fill: fill[0], shown };
    while (step(1));
    paint();
    const fade = [{ opacity: 0 }, { opacity: 1 }];
    if (before.fill !== fill[0]) drawingEl.animate(fade, 200);
    if (before.shown !== shown) middle.animate(fade, 200);
    return;
  }
  if (frame) return;
  let last: number | undefined;
  const tick = (time: number) => {
    /* A slow frame pauses the motion instead of making it jump. */
    const moving = step(clamp(time - (last ?? time - 16), 1, 50) / 1000);
    last = time;
    paint();
    frame = moving ? requestAnimationFrame(tick) : 0;
  };
  frame = requestAnimationFrame(tick);
};

const go = (id: string) => {
  open = id;
  stage.classList.remove('hint');
  for (const p of points)
    p.setAttribute('aria-pressed', String(p.dataset.id === id));
  run();
};

/* An opened point closes with Escape, a second click on its icon, or a click on empty space. */
stage.addEventListener('click', (e) => {
  const at = e.target as Element;
  const point = at.closest<HTMLElement>('.point');
  if (point) go(point.dataset.id === open ? '' : point.dataset.id!);
  else if (open && !at.closest('button, a, .middle')) {
    play('tap');
    go('');
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !open || root.dataset.view !== 'spiral') return;
  points.find((p) => p.dataset.id === open)?.focus({ preventScroll: true });
  play('tap');
  go('');
});
toggle.addEventListener('click', () => {
  dotted = !dotted;
  toggle.setAttribute('aria-checked', String(dotted));
  run();
});

/** Fades the whole page from one state to the next, where the browser can. */
const swap = (change: () => void) => {
  if (!document.startViewTransition) return change();
  document.startViewTransition(change).ready.catch(() => {});
};

const viewButton = find<HTMLElement>('#view');
viewButton.addEventListener('click', () =>
  swap(() => {
    const list = root.dataset.view === 'spiral';
    root.dataset.view = list ? 'list' : 'spiral';
    viewButton.textContent = list ? 'Spiral' : 'List';
    scrollTo(0, 0);
    measure();
  }),
);

const remember = (name: string, value: string) => {
  try {
    localStorage[name] = value;
  } catch {
    /* Storage can be blocked. The choice then lasts until the page closes. */
  }
};

const themeButton = find('#theme');
const showTheme = () => {
  const dark = root.dataset.theme === 'dark';
  themeButton.setAttribute('aria-pressed', String(dark));
  find('meta[name="theme-color"]').setAttribute(
    'content',
    dark ? '#121418' : '#f6f7f8',
  );
};
themeButton.addEventListener('click', () =>
  swap(() => {
    const dark = root.dataset.theme !== 'dark';
    /* The circles must change with the page, so their own color fade is off for this step.
       Reading a size makes the browser apply the new colors before the fade comes back. */
    root.dataset.still = '';
    if (dark) root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    void root.offsetWidth;
    delete root.dataset.still;
    remember('theme', dark ? 'dark' : 'light');
    showTheme();
  }),
);
showTheme();

/* Cuelume plays a sound for everything marked data-cuelume-* in the page. */
const soundButton = find('#sound');
const showSound = () => {
  const on = root.dataset.sound !== 'off';
  setEnabled(on);
  soundButton.setAttribute('aria-pressed', String(on));
};
soundButton.addEventListener('click', () => {
  const on = root.dataset.sound === 'off';
  root.dataset.sound = on ? 'on' : 'off';
  remember('sound', root.dataset.sound);
  showSound();
  play('toggle');
});
showSound();
setVolume(0.5);
bind();

/* temi.codes/#melofy opens Melofy. The old project addresses lead here too. */
const fromHash = () => {
  const id = location.hash.slice(1);
  if (points.some((p) => p.dataset.id === id)) go(id);
};
addEventListener('hashchange', fromHash);
new ResizeObserver(measure).observe(stage);
fromHash();
