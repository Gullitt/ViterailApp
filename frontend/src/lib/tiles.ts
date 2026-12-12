// Map tile source shared by the interactive map and the route thumbnails.
// OpenStreetMap needs no API key; set VITE_TILE_URL to use another provider in production
// (OSM's own servers are for light use only). CSS in app.css tints the tiles toward the design's mint style.
export const TILES: string = import.meta.env.VITE_TILE_URL ?? "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

/** URL of one tile, filling the {z}/{x}/{y} placeholders (and {s}/{r} if the provider uses them). */
export function tileUrl(z: number, x: number, y: number): string {
  return TILES.replace("{s}", "a").replace("{r}", "").replace("{z}", String(z)).replace("{x}", String(x)).replace("{y}", String(y));
}
