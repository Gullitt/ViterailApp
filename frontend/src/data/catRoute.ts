import type { LatLng } from "../lib/types";

// "Running cat" — GPS-art loop shaped like a cat's head, centred on Tugu Jogja.
// Straight segments between points: this is a drawing, not yet snapped to roads,
// so the line will cross buildings if you actually try to run it. Good enough to
// show the shape on the map; refine later with snap-to-road (Routes API / Strava).
export const catRoute: { id: string; name: string; distanceKm: number; path: LatLng[] } = {
  id: "cat-route",
  name: "Running Cat (GPS art)",
  distanceKm: 13.5,
  path: [
    [-7.816, 110.3695], // chin
    [-7.809, 110.379], // right jaw
    [-7.798, 110.385], // right cheek
    [-7.787, 110.384], // right side of head
    [-7.78, 110.382], // right ear outer base
    [-7.769, 110.387], // right ear tip
    [-7.776, 110.372], // right ear inner base
    [-7.779, 110.3695], // dip between ears
    [-7.776, 110.367], // left ear inner base
    [-7.769, 110.352], // left ear tip
    [-7.78, 110.357], // left ear outer base
    [-7.787, 110.355], // left side of head
    [-7.798, 110.354], // left cheek
    [-7.809, 110.36], // left jaw
    [-7.816, 110.3695], // back to chin
  ],
};
