export function Sun() {
  return (
    <mesh>
      <sphereGeometry args={[0.5, 32, 32]} />
      <meshBasicMaterial color="#fef08a" />
      <pointLight intensity={2} distance={200} decay={0.5} color="#fff5d4" />
    </mesh>
  );
}
