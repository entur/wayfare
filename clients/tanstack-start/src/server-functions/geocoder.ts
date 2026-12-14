import { createServerFn } from "@tanstack/react-start";
import { devConfigMiddleware } from "../server/middleware";
import { getRuntimeConfig } from "../server/runtime-config";
import type { GeocoderResponse } from "../types/geocoder";

interface AutocompleteInput {
	q: string;
	limit?: number;
	lang?: string;
	layers?: string;
}

export const autocompletePlaces = createServerFn({ method: "GET" })
	.middleware([devConfigMiddleware])
	.validator((data: AutocompleteInput) => data)
	.handler(async ({ data, context }) => {
		const config = getRuntimeConfig(context.devConfig);
		const params = new URLSearchParams({
			q: data.q,
			limit: String(data.limit ?? 10),
			lang: data.lang ?? "no",
			layers: data.layers ?? "stopPlace",
		});
		const url = `${config.geocoderUrl}/autocomplete?${params}`;
		const res = await fetch(url, {
			headers: {
				"ET-Client-Name":
					context.devConfig.clientName ??
					config.enturClientName ??
					"Wayfare-Web",
			},
		});
		if (!res.ok) {
			throw new Error(`Geocoder request failed (${res.status})`);
		}
		return (await res.json()) as GeocoderResponse;
	});
