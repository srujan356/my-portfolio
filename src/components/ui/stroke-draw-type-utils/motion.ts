export function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const sample = (t: number, a1: number, a2: number) =>
    ((1 - 3 * a2 + 3 * a1) * t + (3 * a2 - 6 * a1)) * t * t + (3 * a1) * t;

  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 5; i++) {
      const current = sample(t, x1, x2) - x;
      const slope =
        3 * (1 - 3 * x2 + 3 * x1) * t * t + 2 * (3 * x2 - 6 * x1) * t + 3 * x1;
      if (Math.abs(slope) < 1e-6) break;
      t -= current / slope;
      t = Math.max(0, Math.min(1, t));
    }
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 8; i++) {
      if (sample(t, x1, x2) < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return sample(t, y1, y2);
  };
}
