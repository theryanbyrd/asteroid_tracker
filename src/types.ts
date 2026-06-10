export interface Asteroid {
  name: string;
  a: number;
  e: number;
  i: number;
  om: number;
  w: number;
  ma: number;
  epoch: number;
  H: number | null;
  pha: boolean;
}

export interface AsteroidsResponse {
  count: number;
  asteroids: Asteroid[];
}
