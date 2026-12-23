/** The two colour themes. One number, from 0 (blue) to 1 (red, the opening theme), drives the page, the 3D models and the background together. */
export type Theme = "blue" | "red";
const KEY = "mkg-theme", SECONDS = 1.8;

let value = 0, frame = 0;
const listeners = new Set<() => void>();

/** How far the page is from blue to red right now. */
export const themeMix = () => value;
export const onTheme = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };

function show(x: number) {
  value = x;
  document.documentElement.style.setProperty("--t", x.toFixed(4));
  listeners.forEach((f) => f());
}

/** Runs before the first paint, so a returning visitor never sees the other theme flash. A link can also ask for one with ?theme=blue. */
export const themeScript = `try{var t=new URLSearchParams(location.search).get("theme")||localStorage.getItem("${KEY}");if(t!=="blue")document.documentElement.style.setProperty("--t","1")}catch(e){}`;

/** Takes over from the script above and reports the theme it chose. */
export function startTheme(): Theme {
  const red = document.documentElement.style.getPropertyValue("--t") === "1";
  show(red ? 1 : 0);
  return red ? "red" : "blue";
}

export function changeTheme(to: Theme) {
  cancelAnimationFrame(frame);
  try { localStorage.setItem(KEY, to); } catch { /* Private windows may refuse storage. The theme still changes. */ }
  const from = value, goal = to === "red" ? 1 : 0;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return show(goal);
  const begun = performance.now();
  const next = (now: number) => {
    const u = Math.min(1, Math.max(0, (now - begun) / 1000 / SECONDS));
    show(from + (goal - from) * u * u * (3 - 2 * u));
    if (u < 1) frame = requestAnimationFrame(next);
  };
  frame = requestAnimationFrame(next);
}
