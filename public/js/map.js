(function initListingMap() {
	if (typeof mapboxgl === "undefined" || !mapToken || !listing?.geometry?.coordinates) {
		return;
	}

	const coordinates = listing.geometry.coordinates;
	mapboxgl.accessToken = mapToken;

	const map = new mapboxgl.Map({
		container: "map",
		style: "mapbox://styles/mapbox/streets-v12",
		center: coordinates,
		zoom: 1,
		cooperativeGestures: true,
	});

	const popupContent = document.createElement("div");
	const titleEl = document.createElement("h6");
	titleEl.textContent = listing.title || "Property";
	const locationEl = document.createElement("p");
	const boldLoc = document.createElement("b");
	boldLoc.textContent = `${listing.location || ""}, ${listing.country || ""}`;
	locationEl.appendChild(boldLoc);
	const noteEl = document.createElement("p");
	noteEl.textContent = "Exact location will be provided after booking!";
	popupContent.append(titleEl, locationEl, noteEl);

	new mapboxgl.Marker({ color: "red" })
		.setLngLat(coordinates)
		.setPopup(new mapboxgl.Popup({ offset: 25 }).setDOMContent(popupContent))
		.addTo(map);

	map.zoomTo(12, {
		duration: 8000,
		offset: [0, 0],
	});

	map.setMaxZoom(18.75);

	if (typeof MapboxGeocoder !== "undefined") {
		map.addControl(
			new MapboxGeocoder({
				accessToken: mapboxgl.accessToken,
				mapboxgl,
			})
		);
	}

	map.addControl(new mapboxgl.FullscreenControl());

	window.zoomin = () => {
		const zoom = map.getZoom();
		if (zoom < 18) {
			map.zoomTo(zoom + 1);
		}
	};

	window.zoomout = () => {
		const zoom = map.getZoom();
		if (zoom > 0) {
			map.zoomTo(zoom - 1);
		}
	};

	const size = 200;
	const pulsingDot = {
		width: size,
		height: size,
		data: new Uint8Array(size * size * 4),

		onAdd() {
			const canvas = document.createElement("canvas");
			canvas.width = this.width;
			canvas.height = this.height;
			this.context = canvas.getContext("2d");
		},

		render() {
			const duration = 1000;
			const t = (performance.now() % duration) / duration;
			const radius = (size / 2) * 0.3;
			const outerRadius = (size / 2) * 0.7 * t + radius;
			const context = this.context;

			context.clearRect(0, 0, this.width, this.height);
			context.beginPath();
			context.arc(this.width / 2, this.height / 2, outerRadius, 0, Math.PI * 2);
			context.fillStyle = `rgba(255, 100, 100, ${1 - t})`;
			context.fill();

			context.beginPath();
			context.arc(this.width / 2, this.height / 2, radius, 0, Math.PI * 2);
			context.fillStyle = "rgba(255, 75, 75, 1)";
			context.strokeStyle = "white";
			context.lineWidth = 2 + 4 * (1 - t);
			context.fill();
			context.stroke();

			this.data = context.getImageData(0, 0, this.width, this.height).data;
			map.triggerRepaint();
			return true;
		},
	};

	map.on("load", () => {
		map.addImage("pulsing-dot", pulsingDot, { pixelRatio: 2 });
		map.addSource("dot-point", {
			type: "geojson",
			data: {
				type: "FeatureCollection",
				features: [
					{
						type: "Feature",
						geometry: {
							type: "Point",
							coordinates,
						},
					},
				],
			},
		});
		map.addLayer({
			id: "layer-with-pulsing-dot",
			type: "symbol",
			source: "dot-point",
			layout: {
				"icon-image": "pulsing-dot",
			},
		});
	});
})();
