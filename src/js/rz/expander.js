// Expanders (<details>): how long one takes to slide open or shut. Short answers keep the theme's 220ms; longer ones
// take a little longer so they don't whip past, up to 400ms.
export function expanderDuration(distancePx) {
  const d = Number.isFinite(distancePx) && distancePx > 0 ? distancePx : 0;
  return Math.round(Math.min(400, 220 + Math.max(0, d - 120) * 0.3));
}
