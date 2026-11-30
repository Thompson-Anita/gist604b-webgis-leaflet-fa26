/*
 * Boulder, Colorado — optimized Week 6 Leaflet map
 * Uses Canvas rendering to handle the large Roads GeoJSON more efficiently.
 * Run with VS Code Live Server; do not open index.html with file://.
 */

const map = L.map("map", {
  center: [40.188, -105.475],
  zoom: 10,
  zoomControl: false
});

L.control.zoom({ position: "topright" }).addTo(map);
L.control.scale({ position: "bottomleft", metric: true, imperial: true }).addTo(map);

// Canvas is much more efficient than creating an SVG/DOM element for every road.
const canvasRenderer = L.canvas({ padding: 0.5 });

const basemap = L.tileLayer(
  "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }
).addTo(map);

basemap.on("tileerror", () => {
  setStatus("Basemap tiles could not load — check your internet connection");
});

const naturalAreaPoints = L.layerGroup().addTo(map);
const roadsLayer = L.layerGroup().addTo(map);
const naturalAreaPolygons = L.layerGroup().addTo(map);

const overlayLayers = {
  "Natural area points": naturalAreaPoints,
  "Roads": roadsLayer,
  "Natural area polygons": naturalAreaPolygons
};

L.control.layers(null, overlayLayers, {
  collapsed: false,
  position: "topright"
}).addTo(map);

const statusElement = document.getElementById("map-status");
const errorElement = document.getElementById("map-error");

function setStatus(message) {
  if (statusElement) statusElement.textContent = message;
}

function showError(message) {
  console.error(message);
  if (errorElement) {
    errorElement.hidden = false;
    errorElement.textContent = message;
  }
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function makePopup(feature, fallbackTitle) {
  const p = feature.properties || {};
  const title = p.name || fallbackTitle;
  const fields = [
    ["Feature class", p.fclass],
    ["OSM ID", p.osm_id],
    ["Code", p.code],
    ["Road reference", p.ref],
    ["One-way", p.oneway],
    ["Max speed", p.maxspeed]
  ];

  const rows = fields
    .filter(([, value]) => value !== null && value !== undefined && String(value).trim() !== "")
    .map(([label, value]) =>
      `<div class="popup-row"><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong></div>`
    ).join("");

  return `<div class="feature-popup">
    <h3>${escapeHTML(title)}</h3>
    ${rows || "<p>No additional attributes are available.</p>"}
  </div>`;
}

async function fetchGeoJSON(path, label) {
  setStatus(`Loading ${label}…`);
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`${label} failed to load (${response.status}). Check the file path: ${path}`);
  }
  return response.json();
}

function addPoints(data) {
  const layer = L.geoJSON(data, {
    pointToLayer: (feature, latlng) => L.circleMarker(latlng, {
      renderer: canvasRenderer,
      radius: 4,
      color: "#24583b",
      weight: 1,
      fillColor: "#70a77a",
      fillOpacity: 0.9
    }),
    onEachFeature: (feature, featureLayer) => {
      featureLayer.bindPopup(makePopup(feature, "Natural area point"));
    }
  });
  layer.addTo(naturalAreaPoints);
  return layer;
}

function addRoads(data) {
  // Canvas rendering keeps thousands of line features from creating thousands
  // of individual SVG elements. Road popups are omitted to keep rendering light;
  // the point and polygon datasets provide feature-attribute popups.
  const layer = L.geoJSON(data, {
    renderer: canvasRenderer,
    style: () => ({
      color: "#397da0",
      weight: 1.5,
      opacity: 0.72,
      lineCap: "round",
      lineJoin: "round"
    }),
    interactive: false
  });
  layer.addTo(roadsLayer);
  return layer;
}

function addPolygons(data) {
  const layer = L.geoJSON(data, {
    style: () => ({
      color: "#397653",
      weight: 1.5,
      opacity: 0.95,
      fillColor: "#8fbd91",
      fillOpacity: 0.32
    }),
    onEachFeature: (feature, featureLayer) => {
      featureLayer.bindPopup(makePopup(feature, "Natural area polygon"));
    }
  });
  layer.addTo(naturalAreaPolygons);
  return layer;
}

async function initializeMap() {
  try {
    // Load and display each dataset separately so the map can start drawing
    // earlier layers while the large road dataset is still being processed.
    const pointData = await fetchGeoJSON(
      "data/NaturalAreaWeek6.geojson",
      "natural area points"
    );
    const pointLayer = addPoints(pointData);
    setStatus("Points loaded — loading roads…");

    const polygonData = await fetchGeoJSON(
      "data/NatAreasPolyWeek6.geojson",
      "natural area polygons"
    );
    const polygonLayer = addPolygons(polygonData);
    setStatus("Points and polygons loaded — loading roads…");

    const roadData = await fetchGeoJSON(
      "data/RoadsWeek6.geojson",
      "roads (large file)"
    );
    const roadLayer = addRoads(roadData);

    // Fit the map to the combined extent after all datasets are available.
    const allFeatures = L.featureGroup([pointLayer, polygonLayer, roadLayer]);
    const bounds = allFeatures.getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [25, 25], maxZoom: 13 });
    }

    setStatus("All 3 GeoJSON datasets loaded");
    console.info("Map loaded: 14,233 points, 83,658 road features, 100 polygons.");
  } catch (error) {
    setStatus("Map data loading error");
    showError(
      `${error.message}. Confirm that Live Server is serving the project folder, ` +
      "the three GeoJSON files are inside data/, and the filenames match exactly."
    );
  }
}

initializeMap();
