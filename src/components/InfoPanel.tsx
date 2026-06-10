import type { Asteroid } from '../types';

interface Props {
  selected: Asteroid | null;
  total: number;
  loading: boolean;
  error: string | null;
}

function diameterEstimateKm(H: number | null): string {
  if (H == null) return 'unknown';
  // Approx: D = 1329 / sqrt(albedo) * 10^(-H/5). Assume albedo = 0.14 (typical).
  const d = (1329 / Math.sqrt(0.14)) * Math.pow(10, -H / 5);
  return d < 1 ? `${(d * 1000).toFixed(0)} m` : `${d.toFixed(2)} km`;
}

export function InfoPanel({ selected, total, loading, error }: Props) {
  return (
    <div className="panel">
      <h1>Asteroid Tracker</h1>
      <p className="sub">Near-Earth Objects from JPL Small-Body Database</p>

      {loading && <p className="status">Loading {total > 0 ? `${total.toLocaleString()} ` : ''}NEOs from NASA…</p>}
      {error && <p className="status error">Error: {error}</p>}
      {!loading && !error && (
        <p className="status">
          Tracking <strong>{total.toLocaleString()}</strong> Near-Earth Objects.
        </p>
      )}

      <div className="legend">
        <div><span className="dot" style={{ background: '#94a3b8' }} /> NEO</div>
        <div><span className="dot" style={{ background: '#f97316' }} /> Potentially Hazardous</div>
        <div><span className="dot" style={{ background: '#facc15' }} /> Selected</div>
      </div>

      {selected && (
        <div className="detail">
          <h2>{selected.name}</h2>
          {selected.pha && <p className="pha">Potentially Hazardous</p>}
          <dl>
            <dt>Semi-major axis</dt><dd>{selected.a.toFixed(3)} AU</dd>
            <dt>Eccentricity</dt><dd>{selected.e.toFixed(4)}</dd>
            <dt>Inclination</dt><dd>{selected.i.toFixed(2)}°</dd>
            <dt>Abs. magnitude (H)</dt><dd>{selected.H?.toFixed(2) ?? '—'}</dd>
            <dt>Est. diameter</dt><dd>{diameterEstimateKm(selected.H)}</dd>
          </dl>
        </div>
      )}

      <p className="footer">
        Drag to rotate · scroll to zoom · click an asteroid for details.
      </p>
    </div>
  );
}
