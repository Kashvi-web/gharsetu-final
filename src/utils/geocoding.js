const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const { getConfig } = require("../config/env");

const DEFAULT_GEOMETRY = {
	type: "Point",
	coordinates: [77.209, 28.6139],
};

let cachedClient = null;
let cachedToken = null;

function getGeocodingClient() {
	const { mapToken } = getConfig();
	if (!mapToken) {
		return null;
	}
	if (!cachedClient || cachedToken !== mapToken) {
		cachedClient = mbxGeocoding({ accessToken: mapToken });
		cachedToken = mapToken;
	}
	return cachedClient;
}

async function geocodeLocation(location, country) {
	const client = getGeocodingClient();
	if (!client) {
		return DEFAULT_GEOMETRY;
	}

	try {
		const response = await client
			.forwardGeocode({
				query: `${location}, ${country}`,
				limit: 1,
			})
			.send();

		const feature = response?.body?.features?.[0];
		if (feature?.geometry) {
			return feature.geometry;
		}
	} catch (err) {
		console.warn("Geocoding lookup failed, using default coordinates:", err.message);
	}

	return DEFAULT_GEOMETRY;
}

module.exports = { geocodeLocation, DEFAULT_GEOMETRY };
