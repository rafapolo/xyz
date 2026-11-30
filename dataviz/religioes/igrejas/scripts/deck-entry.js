// só o que a página usa do deck.gl, no global `deck`
import { MapboxOverlay } from "@deck.gl/mapbox";
import { ScatterplotLayer } from "@deck.gl/layers";
globalThis.deck = { MapboxOverlay, ScatterplotLayer };
