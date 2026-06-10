import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Asteroid } from '../types';
import { positionAt } from '../lib/kepler';

interface Props {
  asteroids: Asteroid[];
  jd: number;
  onSelect: (a: Asteroid | null) => void;
}

const SAFE = new THREE.Color('#94a3b8');
const HAZARD = new THREE.Color('#f97316');
const SELECTED = new THREE.Color('#facc15');

export function Asteroids({ asteroids, jd, onSelect }: Props) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const selectedRef = useRef<number>(-1);
  const tmpObj = useMemo(() => new THREE.Object3D(), []);
  const tmpPos: [number, number, number] = useMemo(() => [0, 0, 0], []);
  const tmpColor = useMemo(() => new THREE.Color(), []);
  // Throttle: only recompute positions ~5x/sec to handle 38k bodies smoothly.
  const lastJD = useRef<number>(NaN);
  const lastWall = useRef<number>(0);

  // One-time color buffer setup.
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let n = 0; n < asteroids.length; n++) {
      mesh.setColorAt(n, asteroids[n].pha ? HAZARD : SAFE);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [asteroids]);

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const now = performance.now();
    if (jd === lastJD.current && now - lastWall.current < 100) return;
    lastJD.current = jd;
    lastWall.current = now;

    for (let n = 0; n < asteroids.length; n++) {
      positionAt(asteroids[n], jd, tmpPos);
      tmpObj.position.set(tmpPos[0], tmpPos[2], -tmpPos[1]);
      // Scale slightly by H magnitude (smaller H = brighter/larger object). H ~ 10..30.
      const H = asteroids[n].H ?? 22;
      const scale = Math.max(0.02, 0.12 - (H - 10) * 0.004);
      tmpObj.scale.setScalar(scale);
      tmpObj.updateMatrix();
      mesh.setMatrixAt(n, tmpObj.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, asteroids.length]}
      onPointerDown={(e) => {
        e.stopPropagation();
        const id = e.instanceId;
        if (id == null) return;
        const mesh = meshRef.current;
        if (!mesh) return;
        // Restore previous selection color
        if (selectedRef.current >= 0) {
          mesh.setColorAt(selectedRef.current, asteroids[selectedRef.current].pha ? HAZARD : SAFE);
        }
        selectedRef.current = id;
        mesh.setColorAt(id, tmpColor.copy(SELECTED));
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        onSelect(asteroids[id]);
      }}
    >
      <sphereGeometry args={[1, 6, 6]} />
      <meshStandardMaterial vertexColors emissiveIntensity={0.6} />
    </instancedMesh>
  );
}
