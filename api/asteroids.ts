// Vercel serverless function: proxies JPL Small-Body Database Query API
// to pull all Near-Earth Objects with Keplerian orbital elements.
// Cached at the edge so 38k rows aren't refetched on every visitor load.

const JPL_URL =
  'https://ssd-api.jpl.nasa.gov/sbdb_query.api' +
  '?fields=full_name,a,e,i,om,w,ma,epoch,H,neo,pha' +
  '&sb-group=neo' +
  '&full-prec=1';

interface SbdbResponse {
  fields: string[];
  data: (string | number | null)[][];
}

export default async function handler(_req: Request): Promise<Response> {
  try {
    const upstream = await fetch(JPL_URL, {
      headers: { Accept: 'application/json' },
    });

    if (!upstream.ok) {
      return new Response(
        JSON.stringify({ error: `JPL upstream ${upstream.status}` }),
        { status: 502, headers: { 'content-type': 'application/json' } },
      );
    }

    const json = (await upstream.json()) as SbdbResponse;
    const idx = Object.fromEntries(json.fields.map((f, i) => [f, i]));

    const num = (v: unknown): number | null => {
      if (v == null) return null;
      const n = typeof v === 'number' ? v : parseFloat(String(v));
      return Number.isFinite(n) ? n : null;
    };

    const rows = json.data
      .map((row) => ({
        name: String(row[idx.full_name] ?? '').trim(),
        a: num(row[idx.a]),
        e: num(row[idx.e]),
        i: num(row[idx.i]),
        om: num(row[idx.om]),
        w: num(row[idx.w]),
        ma: num(row[idx.ma]),
        epoch: num(row[idx.epoch]),
        H: num(row[idx.H]),
        pha: String(row[idx.pha] ?? '') === 'Y',
      }))
      .filter(
        (r) =>
          r.a != null && r.e != null && r.i != null &&
          r.om != null && r.w != null && r.ma != null && r.epoch != null &&
          r.e < 1, // skip hyperbolic/parabolic
      );

    return new Response(JSON.stringify({ count: rows.length, asteroids: rows }), {
      status: 200,
      headers: {
        'content-type': 'application/json',
        // 1 hour browser, 24 hour CDN
        'cache-control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    });
  }
}

export const config = { runtime: 'edge' };
