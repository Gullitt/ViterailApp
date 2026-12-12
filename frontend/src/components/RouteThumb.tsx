import { useLayoutEffect, useRef, useState } from "react";
import { tileUrl } from "../lib/tiles";
import type { LatLng } from "../lib/types";

const TILE = 256;
const MAX_ZOOM = 17;
const YOGYA: LatLng = [-7.7956, 110.3695];

/**
 * Route thumbnail (Figma: Route Thumbnail / Route Row thumb). Shows the real map of the route's area
 * (OpenStreetMap tiles, tinted like the main map) with the route's path on top, sized to whatever
 * box it is placed in, so nothing is stretched or cropped.
 */
export function RouteThumb({ path, variant = "card" }: { path?: LatLng[] | null; variant?: "card" | "row" | "wide" }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<[number, number] | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const r = el.getBoundingClientRect();
      const w = Math.round(r.width);
      const h = Math.round(r.height);
      if (w > 0 && h > 0) setSize((s) => (s && s[0] === w && s[1] === h ? s : [w, h]));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ position: "absolute", inset: 0 }} aria-hidden="true">
      {size && <ThumbMap path={path ?? []} w={size[0]} h={size[1]} small={variant === "row"} />}
    </div>
  );
}

function ThumbMap({ path, w, h, small }: { path: LatLng[]; w: number; h: number; small: boolean }) {
  const pad = small ? 10 : 28;
  const hasRoute = path.length >= 2;
  const view = fitView(hasRoute ? path : [YOGYA], w, h, pad, hasRoute ? MAX_ZOOM : 12);
  const pts = hasRoute ? path.map((p) => view.toXY(p)) : [];
  const d = pts.length ? `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L")}` : "";
  const start = pts[0];
  const end = pts.at(-1);

  return (
    <>
      <div className="tiles-light thumb-tiles">
        {view.tiles.map((t) => (
          <img key={t.key} src={t.url} alt="" loading="lazy" decoding="async" draggable={false} onError={(e) => (e.currentTarget.style.visibility = "hidden")} style={{ position: "absolute", left: t.left, top: t.top, width: TILE, height: TILE }} />
        ))}
      </div>
      {d && (
        <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} style={{ position: "absolute", inset: 0 }}>
          <path d={d} fill="none" stroke="#285E4B" strokeWidth={small ? 3 : 4} strokeLinecap="round" strokeLinejoin="round" />
          {start && <circle cx={start[0]} cy={start[1]} r={small ? 4 : 7} fill="#0C1514" stroke="#fff" strokeWidth={small ? 0 : 3} />}
          {end && <circle cx={end[0]} cy={end[1]} r={small ? 4 : 7} fill="#fff" stroke="#0C1514" strokeWidth={small ? 2 : 3} />}
        </svg>
      )}
      {!small && <span className="thumb-attr">© OpenStreetMap</span>}
    </>
  );
}

/** Web Mercator position of a point, in pixels of the whole world at zoom z. */
function worldPx([lat, lng]: LatLng, z: number): [number, number] {
  const size = TILE * 2 ** z;
  const s = Math.sin((Math.max(-85, Math.min(85, lat)) * Math.PI) / 180);
  return [((lng + 180) / 360) * size, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * size];
}

/**
 * Picks the closest zoom at which the path fits inside the box (minus padding), centres it, and lists
 * the tiles that cover the box.
 */
function fitView(path: LatLng[], w: number, h: number, pad: number, maxZoom: number) {
  let z = maxZoom;
  for (; z > 2; z--) {
    const px = path.map((p) => worldPx(p, z));
    const xs = px.map((p) => p[0]);
    const ys = px.map((p) => p[1]);
    if (Math.max(...xs) - Math.min(...xs) <= w - pad * 2 && Math.max(...ys) - Math.min(...ys) <= h - pad * 2) break;
  }
  const px = path.map((p) => worldPx(p, z));
  const xs = px.map((p) => p[0]);
  const ys = px.map((p) => p[1]);
  const x0 = (Math.min(...xs) + Math.max(...xs)) / 2 - w / 2;
  const y0 = (Math.min(...ys) + Math.max(...ys)) / 2 - h / 2;

  const n = 2 ** z;
  const tiles: { key: string; url: string; left: number; top: number }[] = [];
  for (let ty = Math.floor(y0 / TILE); ty <= Math.floor((y0 + h - 1) / TILE); ty++) {
    if (ty < 0 || ty >= n) continue;
    for (let tx = Math.floor(x0 / TILE); tx <= Math.floor((x0 + w - 1) / TILE); tx++) {
      const wx = ((tx % n) + n) % n;
      tiles.push({ key: `${z}/${tx}/${ty}`, url: tileUrl(z, wx, ty), left: Math.round(tx * TILE - x0), top: Math.round(ty * TILE - y0) });
    }
  }
  return {
    tiles,
    toXY: (p: LatLng): [number, number] => {
      const [x, y] = worldPx(p, z);
      return [x - x0, y - y0];
    },
  };
}
