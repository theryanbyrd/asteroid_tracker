import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PLANETS } from '../lib/planets';
import { positionAt } from '../lib/kepler';

interface Props {
  jd: number;
}

export function Planets({ jd }: Props) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const orbits = useMemo(() => PLANETS.map((p) => buildOrbit(p.elements.a, p.elements.e, p.elements.i, p.elements.om, p.elements.w)), []);
  const tmp: [number, number, number] = [0, 0, 0];

  useFrame(() => {
    PLANETS.forEach((p, idx) => {
      const mesh = refs.current[idx];
      if (!mesh) return;
      positionAt(p.elements, jd, tmp);
      mesh.position.set(tmp[0], tmp[2], -tmp[1]); // map ecliptic XYZ -> Three.js XYZ (Y up)
    });
  });

  return (
    <>
      {PLANETS.map((p, idx) => (
        <group key={p.name}>
          <line>
            <bufferGeometry attach="geometry" {...orbits[idx]} />
            <lineBasicMaterial attach="material" color={p.color} transparent opacity={0.35} />
          </line>
          <mesh ref={(el) => { refs.current[idx] = el; }}>
            <sphereGeometry args={[p.radius, 16, 16]} />
            <meshStandardMaterial color={p.color} emissive={p.color} emissiveIntensity={0.4} />
          </mesh>
        </group>
      ))}
    </>
  );
}

// Generate a buffer geometry containing a full sampled ellipse for the orbit.
function buildOrbit(a: number, e: number, iDeg: number, omDeg: number, wDeg: number) {
  const segments = 256;
  const positions = new Float32Array((segments + 1) * 3);
  const iRad = (iDeg * Math.PI) / 180;
  const omRad = (omDeg * Math.PI) / 180;
  const wRad = (wDeg * Math.PI) / 180;
  const cosO = Math.cos(omRad), sinO = Math.sin(omRad);
  const cosw = Math.cos(wRad), sinw = Math.sin(wRad);
  const cosi = Math.cos(iRad), sini = Math.sin(iRad);
  const b = a * Math.sqrt(1 - e * e);

  for (let s = 0; s <= segments; s++) {
    const E = (s / segments) * Math.PI * 2;
    const xv = a * (Math.cos(E) - e);
    const yv = b * Math.sin(E);
    const x = (cosO * cosw - sinO * sinw * cosi) * xv + (-cosO * sinw - sinO * cosw * cosi) * yv;
    const y = (sinO * cosw + cosO * sinw * cosi) * xv + (-sinO * sinw + cosO * cosw * cosi) * yv;
    const z = (sinw * sini) * xv + (cosw * sini) * yv;
    positions[s * 3] = x;
    positions[s * 3 + 1] = z; // swap Y/Z for Three.js Y-up
    positions[s * 3 + 2] = -y;
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  return geom;
}
