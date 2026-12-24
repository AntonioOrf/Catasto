import type { Punto } from "./gonfaloni";

interface GeoJson {
  features: { properties: { id: number }; geometry: { coordinates: number[][][] } }[];
}

/** Da longitudine e latitudine (GeoJSON) a latitudine e longitudine (Leaflet). */
export const inPunti = (linea: number[][]): Punto[] => linea.map(([lng, lat]): Punto => [lat, lng]);

export const confiniDaGeoJson = ({ features }: GeoJson): ReadonlyMap<number, Punto[]> =>
  new Map(features.map(({ properties, geometry }) => [properties.id, inPunti(geometry.coordinates[0])]));
