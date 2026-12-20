import type { LayerSpecification, StyleSpecification } from "maplibre-gl";

const TINTA = "#14110f";
const TIERRA = "#1a1613";
const LINEA = "#3a332b";
const TINTA_3 = "#26211c";
const ARENA = "#9a8b77";

const OPENFREEMAP_STYLE_URL = "https://tiles.openfreemap.org/planet";
const GLYPHS_URL = "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf";

const LABEL_FONT = ["Noto Sans Regular"];

const roadLayers: LayerSpecification[] = [
  {
    id: "roads-major",
    type: "line",
    source: "openmaptiles",
    "source-layer": "transportation",
    minzoom: 11,
    filter: [
      "all",
      ["in", ["get", "class"], ["literal", ["motorway", "trunk", "primary", "secondary"]]],
      ["!=", ["get", "brunnel"], "tunnel"],
    ],
    paint: {
      "line-color": TINTA_3,
      "line-width": [
        "interpolate",
        ["exponential", 1.4],
        ["zoom"],
        11,
        0.4,
        14,
        1.1,
        16,
        2.4,
      ],
      "line-opacity": 0.9,
    },
  },
  {
    id: "roads-minor",
    type: "line",
    source: "openmaptiles",
    "source-layer": "transportation",
    minzoom: 13,
    filter: [
      "all",
      ["in", ["get", "class"], ["literal", ["tertiary", "minor", "service"]]],
      ["!=", ["get", "brunnel"], "tunnel"],
    ],
    paint: {
      "line-color": TINTA_3,
      "line-width": [
        "interpolate",
        ["exponential", 1.4],
        ["zoom"],
        13,
        0.3,
        16,
        1.2,
      ],
      "line-opacity": 0.75,
    },
  },
];

/** Estilo propio de atls: lámina monocroma oscura, sin carreteras ni POI a zoom bajo. */
export const mapStyle: StyleSpecification = {
  version: 8,
  name: "atls",
  glyphs: GLYPHS_URL,
  sources: {
    openmaptiles: {
      type: "vector",
      url: OPENFREEMAP_STYLE_URL,
      attribution:
        '© <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>',
    },
  },
  layers: [
    {
      id: "background",
      type: "background",
      paint: {
        "background-color": TIERRA,
      },
    },
    {
      id: "water",
      type: "fill",
      source: "openmaptiles",
      "source-layer": "water",
      paint: {
        "fill-color": TINTA,
      },
    },
    {
      id: "waterway",
      type: "line",
      source: "openmaptiles",
      "source-layer": "waterway",
      minzoom: 7,
      paint: {
        "line-color": TINTA,
        "line-width": 0.8,
      },
    },
    {
      id: "boundary-country",
      type: "line",
      source: "openmaptiles",
      "source-layer": "boundary",
      filter: ["all", ["==", ["get", "admin_level"], 2]],
      paint: {
        "line-color": LINEA,
        "line-width": [
          "interpolate",
          ["linear"],
          ["zoom"],
          1,
          0.5,
          5,
          0.8,
          10,
          1.2,
        ],
        "line-opacity": 0.95,
      },
    },
    {
      id: "boundary-region",
      type: "line",
      source: "openmaptiles",
      "source-layer": "boundary",
      minzoom: 4,
      filter: ["all", ["==", ["get", "admin_level"], 4]],
      paint: {
        "line-color": LINEA,
        "line-width": 0.5,
        "line-opacity": 0.45,
      },
    },
    ...roadLayers,
    {
      id: "place-country",
      type: "symbol",
      source: "openmaptiles",
      "source-layer": "place",
      minzoom: 3,
      filter: ["all", ["==", ["get", "class"], "country"]],
      layout: {
        "text-field": [
          "coalesce",
          ["get", "name:es"],
          ["get", "name:latin"],
          ["get", "name"],
        ],
        "text-font": LABEL_FONT,
        "text-size": [
          "interpolate",
          ["linear"],
          ["zoom"],
          3,
          9,
          6,
          12,
        ],
        "text-letter-spacing": 0.1,
        "text-transform": "uppercase",
        "text-max-width": 8,
      },
      paint: {
        "text-color": ARENA,
        "text-halo-color": TINTA,
        "text-halo-width": 1,
        "text-opacity": [
          "interpolate",
          ["linear"],
          ["zoom"],
          3,
          0.35,
          5,
          0.85,
        ],
      },
    },
    {
      id: "place-city",
      type: "symbol",
      source: "openmaptiles",
      "source-layer": "place",
      minzoom: 5,
      filter: [
        "all",
        ["in", ["get", "class"], ["literal", ["city", "town", "village"]]],
      ],
      layout: {
        "text-field": [
          "coalesce",
          ["get", "name:es"],
          ["get", "name:latin"],
          ["get", "name"],
        ],
        "text-font": LABEL_FONT,
        "text-size": [
          "interpolate",
          ["linear"],
          ["zoom"],
          5,
          10,
          10,
          12,
        ],
        "text-max-width": 9,
      },
      paint: {
        "text-color": ARENA,
        "text-halo-color": TINTA,
        "text-halo-width": 1.2,
        "text-opacity": 0.9,
      },
    },
  ],
};
