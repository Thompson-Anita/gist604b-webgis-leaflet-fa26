# GIST 604B – WebGIS & Full-Stack Orchestration
Repository for building an interactive web mapping application using HTML, CSS, JavaScript, and Leaflet.

# Boulder Natural Areas & Roads

**Student:** Anita Thompson

**Course:** GIST 604B – Open Source GIS

**Module:** M6 WebGIS & Full-Stack Orchestration

**University of Arizona**

## Project Description
This project looked at the spatial relationship between natural areas and road access in the Boulder Colorado area.  The project used point, line and polygons to visually represent how accessible natural areas are by vehicle.

## Tools and Technologies
- Visual Studio Code
- Git
- HTML 
- CSS
- JavaScript
- CodePen
- Leaflet web map
- Node.js
- GeoJson data
- Open Source Map (OSM)
- ArcPro

## What I Did
For this project, I used data collected from OSM to create a Leaflet web map. For process:
1. Prepared all data for use in ArcPro and saved files as .geojson files
2. Started working in a local server to publish map
3. Created and implemented a css file
4. Published a live map

## How to View / Run
Map is found at https://thompson-anita.github.io/gist604b-webgis-leaflet-fa26/

## Repository Structure
    .
    ├── data/
    │   ├── your_point_layer.geojson
    │   ├── your_line_layer.geojson
    │   └── your_polygon_layer.geojson
    ├── js/
    │   └── your_js_file.js
    ├── css/
    │   └── your_css_file.css
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── .gitignore
    └── README.md

## Notes
- Replace the placeholder filenames in `data/`, `js/`, and `css/` with your own files.
- All GeoJSON datasets must be in WGS84 (EPSG:4326) and placed in the `data/` folder.
- Run `npm install` to install dependencies and `npm start` to launch the local development server.
- Open `http://localhost:8080` in your browser to preview your map during development.
- The final web map is published using GitHub Pages.
