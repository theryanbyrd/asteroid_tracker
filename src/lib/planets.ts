import type { OrbitalElements } from './kepler';

// J2000 orbital elements for the major planets.
// Epoch: 2451545.0 (J2000.0). Source: JPL Keplerian Elements for Approximate Positions.
// Good enough for visualization; not high-precision ephemerides.

export interface Planet {
  name: string;
  color: string;
  radius: number; // visual radius (not to scale)
  elements: OrbitalElements;
}

const EPOCH = 2451545.0;

export const PLANETS: Planet[] = [
  {
    name: 'Mercury',
    color: '#a8a29e',
    radius: 0.08,
    elements: { a: 0.38709927, e: 0.20563593, i: 7.00497902, om: 48.33076593, w: 29.12703035, ma: 174.7948, epoch: EPOCH },
  },
  {
    name: 'Venus',
    color: '#fcd34d',
    radius: 0.12,
    elements: { a: 0.72333566, e: 0.00677672, i: 3.39467605, om: 76.67984255, w: 54.92262463, ma: 50.4161, epoch: EPOCH },
  },
  {
    name: 'Earth',
    color: '#60a5fa',
    radius: 0.13,
    elements: { a: 1.00000261, e: 0.01671123, i: -0.00001531, om: 0.0, w: 102.93768193, ma: 357.5168, epoch: EPOCH },
  },
  {
    name: 'Mars',
    color: '#ef4444',
    radius: 0.10,
    elements: { a: 1.52371034, e: 0.09339410, i: 1.84969142, om: 49.55953891, w: 286.49765, ma: 19.4128, epoch: EPOCH },
  },
  {
    name: 'Jupiter',
    color: '#fb923c',
    radius: 0.32,
    elements: { a: 5.20288700, e: 0.04838624, i: 1.30439695, om: 100.47390909, w: 273.86740, ma: 20.0202, epoch: EPOCH },
  },
  {
    name: 'Saturn',
    color: '#facc15',
    radius: 0.28,
    elements: { a: 9.53667594, e: 0.05386179, i: 2.48599187, om: 113.66242448, w: 339.39164, ma: 317.0207, epoch: EPOCH },
  },
  {
    name: 'Uranus',
    color: '#67e8f9',
    radius: 0.22,
    elements: { a: 19.18916464, e: 0.04725744, i: 0.77263783, om: 74.01692503, w: 96.99884, ma: 142.2386, epoch: EPOCH },
  },
  {
    name: 'Neptune',
    color: '#3b82f6',
    radius: 0.22,
    elements: { a: 30.06992276, e: 0.00859048, i: 1.77004347, om: 131.78422574, w: 273.18024, ma: 256.2250, epoch: EPOCH },
  },
];
