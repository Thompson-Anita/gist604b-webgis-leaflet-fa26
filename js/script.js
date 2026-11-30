// Green Map Explorer — replace these sample points with your own records.
const locations = [
  { name: "Sample Farm", category: "farms", label: "Farm & grower", lat: 33.4484, lng: -112.0740, description: "Example farm location. Replace with your own farm data." },
  { name: "Community Garden", category: "farms", label: "Farm & grower", lat: 33.4650, lng: -112.0850, description: "Example community growing space." },
  { name: "Local Market", category: "businesses", label: "Business", lat: 33.4375, lng: -112.0650, description: "Example business location." },
  { name: "Herbal Shop", category: "businesses", label: "Business", lat: 33.4550, lng: -112.0600, description: "Example specialty retailer." },
  { name: "Cycleway Segment", category: "transport", label: "Transportation", lat: 33.4300, lng: -112.0900, description: "Example transportation feature." },
  { name: "Community Center", category: "community", label: "Community place", lat: 33.4700, lng: -112.0550, description: "Example community destination." }
];

const colors = {
  farms: "#43875c",
  businesses: "#d18a3b",
  transport: "#4d88a5",
  community: "#8b70a8"
};

const map = L.map("map").setView([33.4484, -112.0740], 12);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

const markerLayers = {};
Object.keys(colors).forEach(category => {
  markerLayers[category] = L.layerGroup().addTo(map);
});

function makeMarker(location) {
  const color = colors[location.category] || "#397653";
  const icon = L.divIcon({
    className: "",
    html: `<div class="custom-marker" style="background:${color}"></div>`,
    iconSize: [15, 15],
    iconAnchor: [7, 7]
  });

  return L.marker([location.lat, location.lng], { icon }).bindPopup(`
    <div>
      <p class="popup-title">${escapeHTML(location.name)}</p>
      <span class="popup-category">${escapeHTML(location.label)}</span>
      <p class="popup-description">${escapeHTML(location.description || "")}</p>
    </div>
  `);
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

const markerRecords = locations.map(location => ({
  ...location,
  marker: makeMarker(location)
}));

function updateMap() {
  const activeCategories = [...document.querySelectorAll('#layer-options input:checked')]
    .map(input => input.value);
  const searchTerm = document.getElementById("search").value.trim().toLowerCase();
  let visibleCount = 0;

  Object.values(markerLayers).forEach(layer => layer.clearLayers());

  markerRecords.forEach(record => {
    const matchesSearch = !searchTerm ||
      record.name.toLowerCase().includes(searchTerm) ||
      record.label.toLowerCase().includes(searchTerm) ||
      record.description.toLowerCase().includes(searchTerm);

    if (activeCategories.includes(record.category) && matchesSearch) {
      markerLayers[record.category].addLayer(record.marker);
      visibleCount += 1;
    }
  });

  document.getElementById("visible-count").textContent = visibleCount;
  document.getElementById("active-count").textContent = activeCategories.length;
}

document.querySelectorAll('#layer-options input').forEach(input => {
  input.addEventListener("change", updateMap);
});
document.getElementById("search").addEventListener("input", updateMap);
document.getElementById("reset-filters").addEventListener("click", () => {
  document.querySelectorAll('#layer-options input').forEach(input => input.checked = true);
  document.getElementById("search").value = "";
  updateMap();
});

updateMap();
