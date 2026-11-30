import { layers, namedFlavor } from "@protomaps/basemaps";
import { Protocol } from "pmtiles";

/**
 * Self-hosted base map: OpenStreetMap data for the Ostsee region as one PMTiles
 * file in /public/maps, plus fonts and sprites from the same folder. No external
 * map service is contacted, so no token, no costs and no data leaves the site.
 *
 * Regenerate the file (e.g. once a year) with the go-pmtiles CLI:
 *   pmtiles extract https://build.protomaps.com/<YYYYMMDD>.pmtiles public/maps/ostsee.pmtiles \
 *     --bbox=9.05,53.78,11.35,54.92 --maxzoom=14
 */
export const MAP_TILES_PATH = "/maps/ostsee.pmtiles";

// Exactly the area contained in the tile file (same bbox as the extract command
// above). The map cannot be moved past it, so no empty, unmapped edge appears.
export const MAP_BOUNDS = [
  [9.05, 53.78],
  [11.35, 54.92],
];

// Calm, warm palette in the site's colours instead of the default grey/cyan.
const flavor = {
  ...namedFlavor("light"),
  background: "#f4f0e8",
  earth: "#f4f0e8",
  sand: "#efe6d2",
  beach: "#f1e5c8",
  water: "#bcd3df",
  park_a: "#dfe8d8",
  park_b: "#c9dcc0",
  wood_a: "#dce6d4",
  wood_b: "#c4d8bb",
  scrub_a: "#e1e8d6",
  scrub_b: "#cfdcc4",
  buildings: "#e2dccf",
  railway: "#b7b0a2",
  boundaries: "#c9bfa9",
  ocean_label: "#5a7a8c",
  city_label: "#0a3170",
  city_label_halo: "#f4f0e8",
  subplace_label: "#4b5563",
  subplace_label_halo: "#f4f0e8",
  roads_label_minor: "#6b7280",
  roads_label_major: "#4b5563",
  landcover: {
    ...namedFlavor("light").landcover,
    farmland: "rgba(236, 234, 214, 1)",
    grassland: "rgba(226, 234, 214, 1)",
    forest: "rgba(206, 222, 198, 1)",
    scrub: "rgba(228, 232, 212, 1)",
    urban_area: "rgba(234, 229, 219, 1)",
  },
};

let protocolRegistered = false;

/** Lets MapLibre read tiles straight out of the single .pmtiles file (HTTP range requests). */
export function registerPmtilesProtocol(maplibregl) {
  if (protocolRegistered) return;
  const protocol = new Protocol();
  maplibregl.addProtocol("pmtiles", protocol.tile);
  protocolRegistered = true;
}

export function buildMapStyle(origin) {
  return {
    version: 8,
    glyphs: `${origin}/maps/fonts/{fontstack}/{range}.pbf`,
    sprite: `${origin}/maps/sprites/light`,
    sources: {
      protomaps: {
        type: "vector",
        url: `pmtiles://${origin}${MAP_TILES_PATH}`,
        attribution: '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a>',
      },
    },
    // Shop/POI icons of the base map would compete with our own activity markers.
    layers: layers("protomaps", flavor, { lang: "de" }).filter((layer) => layer.id !== "pois"),
  };
}
