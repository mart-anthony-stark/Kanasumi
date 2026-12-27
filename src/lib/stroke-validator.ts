import type { StrokePoint, StrokeValidationResult } from '@/types/kana';

const SAMPLE_COUNT = 24;

/**
 * Samples an SVG path string into N evenly-spaced points in 0..100 space.
 * Uses browser SVGPathElement when available, with a lightweight fallback parser.
 */
export function sampleSvgPath(pathD: string, count = SAMPLE_COUNT): StrokePoint[] {
  if (typeof document !== 'undefined') {
    try {
      const svgNS = 'http://www.w3.org/2000/svg';
      const path = document.createElementNS(svgNS, 'path');
      path.setAttribute('d', pathD);
      const totalLength = path.getTotalLength();
      if (totalLength > 0) {
        const pts: StrokePoint[] = [];
        for (let i = 0; i < count; i++) {
          const pt = path.getPointAtLength((i / (count - 1)) * totalLength);
          pts.push({ x: pt.x, y: pt.y });
        }
        return pts;
      }
    } catch {
      // Fall through to regex fallback
    }
  }

  const nums = pathD.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [25, 25, 75, 75];
  const rawPts: StrokePoint[] = [];
  for (let i = 0; i + 1 < nums.length; i += 2) {
    rawPts.push({ x: nums[i], y: nums[i + 1] });
  }
  return resamplePoints(rawPts, count);
}

/** Resamples a polyline to exactly `count` equidistant points */
export function resamplePoints(points: StrokePoint[], count = SAMPLE_COUNT): StrokePoint[] {
  if (points.length === 0) return [];
  if (points.length === 1) return Array.from({ length: count }, () => ({ ...points[0] }));

  let totalLen = 0;
  const dists = [0];
  for (let i = 1; i < points.length; i++) {
    const d = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    totalLen += d;
    dists.push(totalLen);
  }

  if (totalLen < 1e-3) {
    return Array.from({ length: count }, () => ({ ...points[0] }));
  }

  const resampled: StrokePoint[] = [];
  for (let i = 0; i < count; i++) {
    const target = (i / (count - 1)) * totalLen;
    let segIdx = 1;
    while (segIdx < dists.length - 1 && dists[segIdx] < target) {
      segIdx++;
    }
    const prevD = dists[segIdx - 1];
    const nextD = dists[segIdx];
    const t = nextD === prevD ? 0 : (target - prevD) / (nextD - prevD);
    const p0 = points[segIdx - 1];
    const p1 = points[segIdx];
    resampled.push({
      x: p0.x + (p1.x - p0.x) * t,
      y: p0.y + (p1.y - p0.y) * t,
    });
  }
  return resampled;
}

/** Computes mean Euclidean distance + start-to-end direction alignment between two strokes */
function compareStrokes(userPts: StrokePoint[], refPts: StrokePoint[]): number {
  const u = resamplePoints(userPts, SAMPLE_COUNT);
  const r = resamplePoints(refPts, SAMPLE_COUNT);
  if (u.length === 0 || r.length === 0) return 0;

  let distSum = 0;
  for (let i = 0; i < SAMPLE_COUNT; i++) {
    distSum += Math.hypot(u[i].x - r[i].x, u[i].y - r[i].y);
  }
  const meanDist = distSum / SAMPLE_COUNT;

  // Direction vector alignment
  const uDx = u[u.length - 1].x - u[0].x;
  const uDy = u[u.length - 1].y - u[0].y;
  const rDx = r[r.length - 1].x - r[0].x;
  const rDy = r[r.length - 1].y - r[0].y;
  const uMag = Math.hypot(uDx, uDy);
  const rMag = Math.hypot(rDx, rDy);

  let dirBonus = 1;
  if (uMag > 6 && rMag > 6) {
    const cosSim = (uDx * rDx + uDy * rDy) / (uMag * rMag);
    dirBonus = cosSim >= 0 ? 0.85 + 0.15 * cosSim : 0.45 + 0.4 * (cosSim + 1);
  }

  // Score decays smoothly from 100 at 0px error to 0 around 34px error in 0..100 space
  const proximityScore = Math.max(0, 100 - meanDist * 2.9);
  return Math.round(Math.min(100, proximityScore * dirBonus));
}

/**
 * Validates user strokes (in 0..100 canvas coordinates) against expected SVG stroke paths.
 */
export function validateCalligraphy(
  userStrokes: StrokePoint[][],
  expectedPaths: string[]
): StrokeValidationResult {
  const expectedStrokes = expectedPaths.length;
  const actualStrokes = userStrokes.length;
  const strokeCountMatch = expectedStrokes === actualStrokes;

  if (actualStrokes === 0) {
    return {
      score: 0,
      passed: false,
      strokeCountMatch: false,
      expectedStrokes,
      actualStrokes: 0,
      feedback: 'Draw the character on the washi paper first.',
      perStrokeScores: [],
    };
  }

  const refSamples = expectedPaths.map((d) => sampleSvgPath(d, SAMPLE_COUNT));
  const minCount = Math.min(expectedStrokes, actualStrokes);
  const perStrokeScores: number[] = [];

  for (let i = 0; i < minCount; i++) {
    perStrokeScores.push(compareStrokes(userStrokes[i], refSamples[i]));
  }

  const avgMatched =
    perStrokeScores.reduce((acc, s) => acc + s, 0) / Math.max(1, expectedStrokes);

  // Penalize missing or extra strokes
  const countDiff = Math.abs(expectedStrokes - actualStrokes);
  const penalty = countDiff * 18;
  const finalScore = Math.max(0, Math.min(100, Math.round(avgMatched - penalty)));
  const passed = strokeCountMatch && finalScore >= 60;

  let feedback = '';
  if (!strokeCountMatch) {
    feedback = `Expected ${expectedStrokes} stroke${expectedStrokes > 1 ? 's' : ''}, but drew ${actualStrokes}. Watch the ghost guide!`;
  } else if (finalScore >= 85) {
    feedback = 'Masterful brushwork! Clean proportions and stroke direction.';
  } else {
    let weakestIdx = 0;
    let weakestScore = perStrokeScores[0] ?? 100;
    for (let i = 1; i < perStrokeScores.length; i++) {
      if (perStrokeScores[i] < weakestScore) {
        weakestScore = perStrokeScores[i];
        weakestIdx = i;
      }
    }
    if (finalScore >= 60) {
      feedback =
        weakestScore < 65
          ? `Nice form! Refine stroke #${weakestIdx + 1} (${weakestScore}%) for sharper balance.`
          : 'Nice form! Keep practicing for sharper balance and flow.';
    } else {
      feedback = `Focus on stroke #${weakestIdx + 1} (${weakestScore}%) — follow the animated ghost guide for direction and placement.`;
    }
  }

  return {
    score: finalScore,
    passed,
    strokeCountMatch,
    expectedStrokes,
    actualStrokes,
    feedback,
    perStrokeScores,
  };
}
