/*
 * Boulder, Colorado — Week 6 Leaflet map
 *
 * Loads the three supplied GeoJSON files from ../data/ and organizes them
 * into separate overlay layer groups. Run this project through a local web
 * server (for example, VS Code Live Server); fetch() will not work reliably
 * when index.html is opened directly as a file.
 */

const AREA_CENTER = [40.188, -105.475];
const INITIAL_ZOOM = 10;

const map = L.map("map", {
  center: AREA_CENTER,
  zoom: INITIAL_ZOOM,
  zoomControl: false
});

// Place zoom controls in the top-right so they do not overlap the sidebar.
L.control.zoom({ position: "topright" }).addTo(map);

// OpenStreetMap basemap.
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

// Distance scale in the lower-left corner.
L.control.scale({
  position: "bottomleft",
  metric: true,
  imperial: true,
  maxWidth: 150
}).addTo(map);

// Each dataset gets its own layer group so it can be toggled independently.
const naturalAreaPoints = L.layerGroup();
const roadsLayer = L.layerGroup();
const naturalAreaPolygons = L.layerGroup();

const overlayLayers = {
  "Natural area points": naturalAreaPoints,
  "Roads": roadsLayer,
  "Natural area polygons": naturalAreaPolygons
};

// Escape property values before inserting them into popup HTML.
function escapeHTML(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function popupContent(feature, fallbackTitle) {
  const props = feature.properties || {};
  const title = props.name || fallbackTitle;
  const fields = [
    ["Feature class", props.fclass],
    ["OSM ID", props.osm_id],
    ["Code", props.code],
    ["Road reference", props.ref],
    ["One-way", props.oneway],
    ["Max speed", props.maxspeed],
    ["Bridge", props.bridge],
    ["Tunnel", props.tunnel]
  ];

  const rows = fields
    .filter(([, value]) => value !== null && value !== undefined && value !== "")
    .map(([label, value]) =>
      `<div class="popup-row"><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong></div>`
    )
    .join("");

  return `
    <div class="feature-popup">
      <h3>${escapeHTML(title)}</h3>
      ${rows || "<p>No additional attributes are available for this feature.</p>"}
    </div>
  `;
}

// Point dataset: green circular markers. Popup uses feature attributes.
function pointStyle(feature, latlng) {
  return L.circleMarker(latlng, {
    radius: 5,
    color: "#24583b",
    weight: 1,
    opacity: 1,
    fillColor: "#70a77a",
    fillOpacity: 0.88
  });
}

// Road dataset: blue lines with a subtle outline for visibility.
function roadStyle(feature) {
  return {
    color: "#397da0",
    weight: 2,
    opacity: 0.78,
    lineCap: "round",
    lineJoin: "round"
  };
}

// Natural-area polygon dataset: translucent sage fill and dark green outline.
function polygonStyle(feature) {
  return {
    color: "#397653",
    weight: 1.5,
    opacity: 0.95,
    fillColor: "#8fbd91",
    fillOpacity: 0.32
  };
}

function bindFeaturePopup(feature, layer, fallbackTitle) {
  layer.bindPopup(popupContent(feature, fallbackTitle));
}

async function loadGeoJSON(url, options, targetLayer, label) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load ${label}: HTTP ${response.status} (${url})`);
  }

  const geojson = await response.json();
  const geojsonLayer = L.geoJSON(geojson, options);
  geojsonLayer.addTo(targetLayer);

  console.info(`${label}: loaded ${geojson.features?.length ?? 0} features`);
  return geojsonLayer;
}

async function loadAllDatasets() {
  const status = document.getElementById("map-status");

  try {
    status.textContent = "Loading GeoJSON datasets…";

    const [points, roads, polygons] = await Promise.all([
      loadGeoJSON(
        "data/NaturalAreaWeek6.geojson",
        {
          pointToLayer: pointStyle,
          onEachFeature: (feature, layer) =>
            bindFeaturePopup(feature, layer, "Natural area point")
        },
        naturalAreaPoints,
        "Natural area points"
      ),
      loadGeoJSON(
        "data/RoadsWeek6.geojson",
        {
          style: roadStyle,
          onEachFeature: (feature, layer) =>
            bindFeaturePopup(feature, layer, "Road")
        },
        roadsLayer,
        "Roads"
      ),
      loadGeoJSON(
        "data/NatAreasPolyWeek6.geojson",
        {
          style: polygonStyle,
          onEachFeature: (feature, layer) =>
            bindFeaturePopup(feature, layer, "Natural area polygon")
        },
        naturalAreaPolygons,
        "Natural area polygons"
      )
    ]);

    // Add every dataset to the map initially.
    Object.values(overlayLayers).forEach(layerGroup => layerGroup.addTo(map));

    // Fit the view to the combined extent of all three datasets.
    const allData = L.featureGroup([points, roads, polygons]);
    const bounds = allData.getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [24, 24], maxZoom: 13 });
    }

    // Layer control lets the user switch each GeoJSON dataset on/off.
    L.control.layers(null, overlayLayers, {
      collapsed: false,
      position: "topright"
    }).addTo(map);

    status.textContent = "All 3 datasets loaded";
  } catch (error) {
    console.error("GeoJSON loading error:", error);
    status.textContent = "Could not load one or more datasets";
    const errorBox = document.getElementById("map-error");
    errorBox.hidden = false;
    errorBox.textContent =
      `${error.message}. Check that the data files are in the data/ folder and that you opened the project with Live Server.`;
  }
}

loadAllDatasets();
