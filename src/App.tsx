import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Sun } from './components/Sun';
import { Planets } from './components/Planets';
import { Asteroids } from './components/Asteroids';
import { Stars } from './components/Stars';
import { InfoPanel } from './components/InfoPanel';
import { TimeControl } from './components/TimeControl';
import { dateToJD } from './lib/kepler';
import type { Asteroid, AsteroidsResponse } from './types';
import './App.css';

export default function App() {
  const [asteroids, setAsteroids] = useState<Asteroid[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [jd, setJD] = useState<number>(() => dateToJD(new Date()));
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(30);
  const [selected, setSelected] = useState<Asteroid | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/asteroids')
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<AsteroidsResponse>;
      })
      .then((data) => {
        if (cancelled) return;
        setAsteroids(data.asteroids);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'failed to load');
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="app">
      <Canvas camera={{ position: [0, 20, 30], fov: 50, near: 0.01, far: 2000 }}>
        <color attach="background" args={['#03060f']} />
        <ambientLight intensity={0.15} />
        <Stars />
        <Sun />
        <Planets jd={jd} />
        {asteroids.length > 0 && (
          <Asteroids asteroids={asteroids} jd={jd} onSelect={setSelected} />
        )}
        <OrbitControls makeDefault enablePan zoomSpeed={0.8} maxDistance={500} />
      </Canvas>

      <InfoPanel
        selected={selected}
        total={asteroids.length}
        loading={loading}
        error={error}
      />

      <TimeControl
        jd={jd}
        onJDChange={setJD}
        playing={playing}
        onTogglePlay={() => setPlaying((p) => !p)}
        speedDaysPerSec={speed}
        onSpeedChange={setSpeed}
      />
    </div>
  );
}
