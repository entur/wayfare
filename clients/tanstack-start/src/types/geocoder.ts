export type TransportMode =
	| "bus"
	| "rail"
	| "tram"
	| "metro"
	| "ferry"
	| "air"
	| "coach"
	| "railReplacementBus";

export interface GeocoderGeometry {
	type: "Point";
	coordinates: [number, number]; // [longitude, latitude]
}

export interface GeocoderFeatureProperties {
	id: string;
	names: { default: string; display: string };
	transportModes?: { mode: TransportMode; subMode?: string }[];
}

export interface GeocoderFeature {
	type: "Feature";
	geometry: GeocoderGeometry;
	properties: GeocoderFeatureProperties;
}

export interface GeocoderResponse {
	type: "FeatureCollection";
	features: GeocoderFeature[];
	bbox?: [number, number, number, number];
}
