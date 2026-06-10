import { useEffect, useRef } from 'react';

interface Props {
  jd: number;
  onJDChange: (jd: number) => void;
  playing: boolean;
  onTogglePlay: () => void;
  speedDaysPerSec: number;
  onSpeedChange: (v: number) => void;
}

function jdToDate(jd: number): Date {
  return new Date((jd - 2440587.5) * 86400000);
}

export function TimeControl({ jd, onJDChange, playing, onTogglePlay, speedDaysPerSec, onSpeedChange }: Props) {
  const rafRef = useRef<number>(0);
  const lastTs = useRef<number>(0);

  useEffect(() => {
    if (!playing) return;
    lastTs.current = performance.now();
    const step = (ts: number) => {
      const dt = (ts - lastTs.current) / 1000;
      lastTs.current = ts;
      onJDChange(jd + dt * speedDaysPerSec);
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [playing, jd, speedDaysPerSec, onJDChange]);

  const dateStr = jdToDate(jd).toISOString().slice(0, 10);

  return (
    <div className="time">
      <button onClick={onTogglePlay}>{playing ? 'Pause' : 'Play'}</button>
      <span className="date">{dateStr}</span>
      <label>
        speed
        <input
          type="range"
          min={1}
          max={3650}
          step={1}
          value={speedDaysPerSec}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
        />
        <span className="speedval">{speedDaysPerSec} d/s</span>
      </label>
    </div>
  );
}
