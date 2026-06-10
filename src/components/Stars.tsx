import { useMemo } from 'react';
import * as THREE from 'three';

export function Stars({ count = 3000, radius = 400 }: { count?: number; radius?: number }) {
  const geom = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Uniform on sphere
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = radius * (0.9 + Math.random() * 0.1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, [count, radius]);

  return (
    <points>
      <primitive object={geom} attach="geometry" />
      <pointsMaterial size={0.7} color="#ffffff" sizeAttenuation={false} />
    </points>
  );
}
