/* The Fibonacci drawing: a golden rectangle cut into squares, with a quarter circle in each.
   Each square is 1.618 times the one inside it. */

export type Point = [x: number, y: number];
interface Rect {
  x: number;
  y: number;
  h: number;
}
interface Arc {
  len: number;
  at: (t: number) => Point;
}
export interface Drawing {
  /** The line from the first stop to the last, STEPS points for each stretch. */
  pts: Point[];
  lens: number[];
  /** The curl inside the first stop. */
  curl: Point[];
  curlLen: number;
  squares: Point[][];
}

export const PHI = (1 + Math.sqrt(5)) / 2;
export const STEPS = 96;
/** Jobs, projects and the email point. */
export const STOPS = 11;
export const LAST = (STOPS - 1) * STEPS;

const rad = (d: number) => (d * Math.PI) / 180;

const arc = (
  x: number,
  y: number,
  r: number,
  from: number,
  to: number,
): Arc => ({
  len: Math.abs(rad(to - from)) * r,
  at: (t) => {
    const a = rad(from + (to - from) * t);
    return [x + r * Math.cos(a), y + r * Math.sin(a)];
  },
});

/** `cuts` says how many stretches each of the outer squares gets. */
const spiral = ({ x, y, h }: Rect, cuts: number[]) => {
  const out: Arc[] = [];
  let r = h;
  let cx = x + h;
  let cy = y;
  let end = 180;
  for (let i = 0; i < 10; i++) {
    const n = cuts[i] ?? 1;
    for (let j = 0; j < n; j++)
      out.unshift(arc(cx, cy, r, end - (90 * (j + 1)) / n, end - (90 * j) / n));
    end -= 90;
    const next = r / PHI;
    cx += Math.cos(rad(end)) * (r - next);
    cy += Math.sin(rad(end)) * (r - next);
    r = next;
  }
  return out;
};

/** Cuts a square off the left, bottom, right and top in turn, and keeps what is left. */
const cutSquares = ({ x, y, h }: Rect) => {
  let w = h * PHI;
  const out: Point[][] = [
    [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
      [x, y],
    ],
  ];
  for (let i = 0; i < 5; i++) {
    if (i % 4 === 0) {
      x += h;
      w -= h;
      out.push([
        [x, y],
        [x, y + h],
      ]);
    } else if (i % 4 === 1) {
      h -= w;
      out.push([
        [x, y + h],
        [x + w, y + h],
      ]);
    } else if (i % 4 === 2) {
      w -= h;
      out.push([
        [x + w, y],
        [x + w, y + h],
      ]);
    } else {
      y += w;
      h -= w;
      out.push([
        [x, y],
        [x + w, y],
      ]);
    }
  }
  return out;
};

const lengthOf = (pts: Point[]) =>
  pts
    .slice(1)
    .reduce((n, p, i) => n + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

const golden = (
  rect: Rect,
  cuts: number[],
  turn: (p: Point) => Point,
): Drawing => {
  const arcs = spiral(rect, cuts);
  const inside = arcs.length - (STOPS - 1);

  const pts = [turn(arcs[inside].at(0))];
  for (const a of arcs.slice(inside))
    for (let i = 1; i <= STEPS; i++) pts.push(turn(a.at(i / STEPS)));

  /* The curl is several arcs, so its points are spread evenly over all of them. */
  const small = arcs.slice(0, inside);
  const curlLen = small.reduce((n, a) => n + a.len, 0);
  const curl = [turn(small[0].at(0))];
  for (let i = 1; i <= STEPS; i++) {
    let d = (curlLen * i) / STEPS;
    let n = 0;
    while (n < small.length - 1 && d > small[n].len) d -= small[n++].len;
    curl.push(turn(small[n].at(Math.min(1, d / small[n].len))));
  }

  return {
    pts,
    lens: arcs
      .slice(inside)
      .map((_, i) => lengthOf(pts.slice(i * STEPS, (i + 1) * STEPS + 1))),
    curl,
    curlLen,
    squares: cutSquares(rect).map((line) => line.map(turn)),
  };
};

/** Drawn for a window 1440 wide. Upside down, so the line starts low on the page and opens upwards. */
export const DESK = golden(
  { x: -520, y: -366, h: 720 },
  [2, 2, 2, 2, 2],
  ([x, y]) => [x, -y - 12],
);

/** Phones and other narrow windows: the rectangle stands on its end, TALL_W wide, with the stops
    spread over its four outer squares so that no two are closer than a fingertip. */
export const TALL_W = 336;
export const TALL = golden(
  { x: (-TALL_W * PHI) / 2, y: -TALL_W / 2, h: TALL_W },
  [3, 3, 2, 2],
  ([x, y]) => [-y, x],
);
