// Keplerian orbital elements -> heliocentric ecliptic cartesian position.
// All angles in radians, distances in AU.

const TWO_PI = Math.PI * 2;
const DEG2RAD = Math.PI / 180;

// Solve Kepler's equation M = E - e*sin(E) for E (eccentric anomaly) via Newton-Raphson.
export function solveKepler(M: number, e: number, tol = 1e-6, maxIter = 30): number {
  let E = e < 0.8 ? M : Math.PI;
  for (let i = 0; i < maxIter; i++) {
    const dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    E -= dE;
    if (Math.abs(dE) < tol) break;
  }
  return E;
}

export interface OrbitalElements {
  a: number;      // semi-major axis (AU)
  e: number;      // eccentricity
  i: number;      // inclination (deg)
  om: number;     // longitude of ascending node Ω (deg)
  w: number;     // argument of perihelion ω (deg)
  ma: number;    // mean anomaly at epoch (deg)
  epoch: number; // epoch (Julian Date)
}

// Mean motion (rad/day) from semi-major axis (AU). Uses Kepler's third law: n = k/a^(3/2)
// where k = 0.01720209895 rad/day is the Gaussian gravitational constant.
export function meanMotion(a: number): number {
  return 0.01720209895 / Math.pow(Math.abs(a), 1.5);
}

// Convert orbital elements to heliocentric cartesian position at the given Julian Date.
export function positionAt(el: OrbitalElements, jd: number, out: [number, number, number]): void {
  const { a, e, epoch } = el;
  const iRad = el.i * DEG2RAD;
  const omRad = el.om * DEG2RAD;
  const wRad = el.w * DEG2RAD;
  const maRad = el.ma * DEG2RAD;

  const n = meanMotion(a);
  let M = maRad + n * (jd - epoch);
  M = ((M % TWO_PI) + TWO_PI) % TWO_PI;

  const E = solveKepler(M, e);
  const cosE = Math.cos(E);
  const sinE = Math.sin(E);

  // Position in orbital plane (perifocal frame)
  const xv = a * (cosE - e);
  const yv = a * Math.sqrt(1 - e * e) * sinE;

  // Rotate from perifocal -> ecliptic
  const cosO = Math.cos(omRad);
  const sinO = Math.sin(omRad);
  const cosw = Math.cos(wRad);
  const sinw = Math.sin(wRad);
  const cosi = Math.cos(iRad);
  const sini = Math.sin(iRad);

  out[0] = (cosO * cosw - sinO * sinw * cosi) * xv + (-cosO * sinw - sinO * cosw * cosi) * yv;
  out[1] = (sinO * cosw + cosO * sinw * cosi) * xv + (-sinO * sinw + cosO * cosw * cosi) * yv;
  out[2] = (sinw * sini) * xv + (cosw * sini) * yv;
}

// Convert a JS Date to Julian Date.
export function dateToJD(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}
