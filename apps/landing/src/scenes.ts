/**
 * The ready-made Warp scenes on /teachers/, in the order a linear algebra course
 * meets them. `rows` is the scene itself, in the format of Warp's share links
 * (src/persist.ts in the Warp repo).
 *
 * Each has a picture at public/teachers/<id>.webp, cropped from the graph side
 * of the scene. Retake it if the matrix changes.
 */
type Row =
  | { k: "m"; n: string; c: string[] }
  | { k: "v"; n: string; c: string[]; sh: boolean }
  | { k: "e"; s: string; sh: boolean };

export interface Scene {
  id: string;
  topic: string;
  title: string;
  ask: string;
  see: string;
  url: string;
}

const m = (n: string, ...c: number[]): Row => ({ k: "m", n, c: c.map(String) });
const v = (n: string, ...c: number[]): Row => ({ k: "v", n, c: c.map(String), sh: true });
const e = (s: string): Row => ({ k: "e", s, sh: true });

interface Options {
  mode?: "2d" | "3d";
  /** Index of the row whose matrix warps the plane; null for none. */
  active?: number | null;
  /** Gridlines only: no basis vectors or unit square. */
  gridOnly?: boolean;
}

function sceneUrl(rows: Row[], { mode = "2d", active = 0, gridOnly }: Options = {}) {
  const blank = { rows: [e("")], active: null };
  const doc = { rows, active, ...(gridOnly ? { g: true } : {}) };
  const json = JSON.stringify({
    v: 1,
    mode,
    d2: mode === "2d" ? doc : blank,
    d3: mode === "3d" ? doc : blank,
  });
  const bytes = String.fromCharCode(...new TextEncoder().encode(json));
  const hash = btoa(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `https://warp.us.com/#s=${hash}`;
}

export const SCENES: Scene[] = [
  {
    id: "columns",
    topic: "Matrices as transformations",
    title: "The columns tell you everything",
    ask: "Using only the columns of M, where does (1, 1) land?",
    see: "The blue and green arrows land on the two columns. The vector (1, 1) rides along to their sum, (1, 2).",
    url: sceneUrl([m("M", 2, -1, 1, 1), v("v", 1, 1)]),
  },
  {
    id: "order",
    topic: "Matrix multiplication",
    title: "Order matters",
    ask: "Rotate then shear, or shear then rotate. Do you end up in the same place?",
    see: "A = R·S shears first. B = S·R rotates first. Play A, then click the circle beside B: the two grids don’t match.",
    url: sceneUrl([m("R", 0, -1, 1, 0), m("S", 1, 1, 0, 1), e("A = R·S"), e("B = S·R")], { active: 2 }),
  },
  {
    id: "area",
    topic: "Determinants",
    title: "The determinant is an area",
    ask: "Double the top row of M. What happens to the shaded area?",
    see: "The unit square becomes a parallelogram of area 6. Double the row and both the area and det(M) become 12.",
    url: sceneUrl([m("M", 3, 1, 0, 2), e("det(M)")]),
  },
  {
    id: "flip",
    topic: "Determinants",
    title: "A negative determinant",
    ask: "The square still has area 1. Why is the determinant −1?",
    see: "The plane flattens to a line halfway through, then opens up again with blue and green on opposite sides.",
    url: sceneUrl([m("M", 0, 1, 1, 0), e("det(M)")]),
  },
  {
    id: "collapse",
    topic: "Null space and invertibility",
    title: "When the plane collapses",
    ask: "Which vectors does M send to zero?",
    see: "The whole plane lands on one line. The vector (1, −2) goes to the origin, and Warp reports that M has no inverse.",
    url: sceneUrl([m("M", 2, 1, 4, 2), v("v", 1, -2), e("det(M)"), e("inv(M)")]),
  },
  {
    id: "volume",
    topic: "Determinants in 3D",
    title: "From area to volume",
    ask: "What is the volume of the slanted box, and why doesn’t the slant change it?",
    see: "The unit cube becomes a slanted box of volume 2. Drag to look at it from any side.",
    url: sceneUrl([m("M", 2, 1, 0, 0, 1, 1, 0, 0, 1), e("det(M)")], { mode: "3d" }),
  },
  {
    id: "projection",
    topic: "Orthogonality",
    title: "The closest point on a line",
    ask: "Which point on the line through w is closest to v?",
    see: "The projection p = (2, 1). What’s left over, r, meets w at a right angle, so dot(r, w) = 0. A first step toward least squares.",
    url: sceneUrl([v("v", 1, 3), v("w", 4, 2), e("p = proj(v, w)"), e("r = v - p"), e("dot(r, w)")], { active: null }),
  },
  {
    id: "eigen",
    topic: "Eigenvectors",
    title: "The directions that hold still",
    ask: "Change v until it stays on its own line. Which directions work?",
    see: "Two dashed lines keep their direction. Vectors along (1, 1) triple in length, and vectors along (1, −1) don’t change.",
    url: sceneUrl([m("M", 2, 1, 1, 2), v("v", 1, 0), e("eigen(M)")]),
  },
  {
    id: "rotation",
    topic: "Complex eigenvalues",
    title: "A matrix with no real eigenvectors",
    ask: "Can you find a vector that keeps its direction?",
    see: "Every vector turns by about 53°, so none does. Warp reports λ = 0.6 ± 0.8i.",
    url: sceneUrl([m("M", 0.6, -0.8, 0.8, 0.6), e("eigen(M)")]),
  },
  {
    id: "svd",
    topic: "Singular values",
    title: "Every matrix makes an ellipse",
    ask: "In which direction does the circle stretch the most?",
    see: "The unit circle becomes an ellipse with half-axes 3 and 1, the singular values. Their product, 3, equals the determinant.",
    url: sceneUrl([m("M", 1.92, 0.44, 1.56, 1.92), e("circle()"), e("svd(M)"), e("det(M)")], { gridOnly: true }),
  },
];

/** Paste-ready HTML for a course page. */
export const embedCode = (s: Scene) =>
  `<iframe src="${s.url}" title="${s.title} (Warp)" width="100%" height="460" style="border:0" loading="lazy"></iframe>`;
