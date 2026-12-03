import {
	BusIcon,
	FerryIcon,
	MapPinIcon,
	PlaneIcon,
	TrainIcon,
	TramIcon,
	ZoneIcon,
} from "@entur/icons";
import { useMemo } from "react";
import { getPreferredOperator } from "../../lib/preferences-storage";
import { getFareZoneSuggestions } from "../../server-functions/fare-zones";
import { autocompletePlaces } from "../../server-functions/geocoder";
import type { PlaceReference } from "../../types/common";
import type { GeocoderFeature } from "../../types/geocoder";
import Combobox, { type ComboboxOption } from "../ui/Combobox";

function getStopIcon(feature: GeocoderFeature): React.ComponentType {
	const modes = (feature.properties.transportModes ?? []).map((m) => m.mode);
	if (modes.includes("rail")) return TrainIcon;
	if (modes.includes("metro") || modes.includes("tram")) return TramIcon;
	if (modes.includes("ferry")) return FerryIcon;
	if (modes.includes("air")) return PlaneIcon;
	if (modes.includes("bus")) return BusIcon;
	return MapPinIcon;
}

async function fetchPlaceItems(
	input: string,
	signal: AbortSignal,
): Promise<ComboboxOption<PlaceReference>[]> {
	if (input.trim().length < 2) return [];

	const [stopsResult, zonesResult] = await Promise.allSettled([
		autocompletePlaces({
			data: { q: input, limit: 7, lang: "no", layers: "stopPlace" },
			signal,
		}),
		getFareZoneSuggestions({
			data: { query: input, preferredOperator: getPreferredOperator() },
		}),
	]);

	if (signal.aborted) return [];

	const stopOptions: ComboboxOption<PlaceReference>[] =
		stopsResult.status === "fulfilled"
			? stopsResult.value.features.map((feature) => ({
					value: {
						placeId: feature.properties.id,
						name: feature.properties.names.display,
						type: "stop" as const,
						coordinates: feature.geometry.coordinates as [number, number],
					},
					label: feature.properties.names.display,
					icon: getStopIcon(feature),
				}))
			: [];

	const zoneOptions: ComboboxOption<PlaceReference>[] =
		zonesResult.status === "fulfilled"
			? zonesResult.value.slice(0, 5).map((zone) => ({
					value: { ...zone, type: "zone" as const },
					label: zone.name ?? zone.placeId,
					icon: ZoneIcon,
				}))
			: [];

	return [...stopOptions, ...zoneOptions];
}

interface PlaceSearchProps {
	label: string;
	value: PlaceReference | null;
	onChange: (place: PlaceReference | null) => void;
	placeholder?: string;
	autoFocus?: boolean;
	recentPlaces?: PlaceReference[];
}

export default function PlaceSearch({
	label,
	value,
	onChange,
	placeholder,
	autoFocus,
	recentPlaces = [],
}: PlaceSearchProps) {
	const selected = value ? { value, label: value.name ?? value.placeId } : null;
	const recentOptions = useMemo(
		() =>
			recentPlaces.map((place) => ({
				value: place,
				label: place.name ?? place.placeId,
				icon: place.type === "zone" ? ZoneIcon : MapPinIcon,
			})),
		[recentPlaces],
	);

	return (
		<Combobox<PlaceReference>
			label={label}
			selected={selected}
			onChange={(opt) => onChange(opt?.value ?? null)}
			getOptions={fetchPlaceItems}
			placeholder={placeholder ?? "Search for a stop or zone…"}
			debounceMs={350}
			minQueryLength={2}
			noMatchText="No stops or zones found"
			autoFocus={autoFocus}
			initialOptions={recentOptions}
			initialOptionsLabel="Recent places"
		/>
	);
}
