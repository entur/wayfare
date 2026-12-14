import {
	BusIcon,
	FerryIcon,
	MapPinIcon,
	PlaneIcon,
	TrainIcon,
	TramIcon,
} from "@entur/icons";
import { autocompletePlaces } from "../../server-functions/geocoder";
import type { PlaceReference } from "../../types/common";
import type { GeocoderFeature } from "../../types/geocoder";
import Combobox, { type ComboboxOption } from "../ui/Combobox";

function getModeIcon(feature: GeocoderFeature): React.ComponentType {
	const modes = (feature.properties.transportModes ?? []).map((m) => m.mode);
	if (modes.includes("rail")) return TrainIcon;
	if (modes.includes("metro") || modes.includes("tram")) return TramIcon;
	if (modes.includes("ferry")) return FerryIcon;
	if (modes.includes("air")) return PlaneIcon;
	if (modes.includes("bus")) return BusIcon;
	return MapPinIcon;
}

async function fetchLocationItems(
	input: string,
	signal: AbortSignal,
): Promise<ComboboxOption<PlaceReference>[]> {
	if (input.trim().length < 2) return [];
	try {
		const data = await autocompletePlaces({
			data: { q: input, limit: 10, lang: "no", layers: "stopPlace" },
			signal,
		});
		return data.features.map((feature) => ({
			value: {
				placeId: feature.properties.id,
				name: feature.properties.names.display,
			} as PlaceReference,
			label: feature.properties.names.display,
			icon: getModeIcon(feature),
		}));
	} catch {
		return [];
	}
}

interface LocationSearchProps {
	label: string;
	value: PlaceReference | null;
	onChange: (place: PlaceReference | null) => void;
	placeholder?: string;
}

export default function LocationSearch({
	label,
	value,
	onChange,
	placeholder,
}: LocationSearchProps) {
	const selected = value ? { value, label: value.name ?? value.placeId } : null;

	return (
		<Combobox<PlaceReference>
			label={label}
			selected={selected}
			onChange={(opt) => onChange(opt?.value ?? null)}
			getOptions={fetchLocationItems}
			placeholder={placeholder ?? "Search for a stop…"}
			debounceMs={350}
			minQueryLength={2}
			noMatchText="No stops found"
		/>
	);
}
