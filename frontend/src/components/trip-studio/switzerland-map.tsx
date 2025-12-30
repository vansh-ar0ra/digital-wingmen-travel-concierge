"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Plus, Minus } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { CityInfo } from "@/lib/mock-data";

import { Map as OLMap, View } from "ol";
import TileLayer from "ol/layer/Tile";
import OSM from "ol/source/OSM";
import { fromLonLat } from "ol/proj";
import { Overlay } from "ol";
import { Extent } from "ol/extent";
import { defaults as defaultControls } from "ol/control";
import { LineString, Polygon } from "ol/geom";
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import { Style, Stroke, Fill } from "ol/style";
import Feature from "ol/Feature";
import GeoJSON from "ol/format/GeoJSON";

interface SwitzerlandMapProps {
    cities: CityInfo[];
    selectedIds: string[];
    onToggle: (id: string) => void;
    /** Optional: Array of city IDs to auto-select in sequence (ghost mode animation) */
    autoSelectCities?: string[];
    /** Optional: Callback when auto-selection animation completes */
    onAutoSelectComplete?: () => void;
}

// Switzerland center coordinates
const SWITZERLAND_CENTER: [number, number] = [8.2275, 46.8182];
const DEFAULT_ZOOM = 7.5;

// Simplified Switzerland border coordinates (approximate polygon)
const SWITZERLAND_BORDER_COORDS: [number, number][] = [
    [6.02, 46.23], // Geneva
    [6.15, 46.44],
    [6.95, 46.48],
    [7.05, 46.08], // Valais
    [7.85, 45.93], // Zermatt area
    [8.80, 45.84], // Ticino
    [9.02, 46.00],
    [9.23, 46.30],
    [9.55, 46.30], // Graubünden
    [10.47, 46.85],
    [10.45, 47.05],
    [9.95, 47.35],
    [9.57, 47.53], // Bodensee
    [9.20, 47.65],
    [8.85, 47.58],
    [8.60, 47.80], // Schaffhausen
    [8.40, 47.60],
    [7.65, 47.55], // Basel
    [7.50, 47.58],
    [7.02, 47.50],
    [6.85, 47.15],
    [6.12, 46.90],
    [5.95, 46.50],
    [6.02, 46.23], // Close the polygon (back to Geneva)
];

export const SwitzerlandMap: React.FC<SwitzerlandMapProps> = ({
    cities,
    selectedIds,
    onToggle,
    autoSelectCities,
    onAutoSelectComplete,
}) => {
    const mapContainer = React.useRef<HTMLDivElement>(null);
    const map = React.useRef<OLMap | null>(null);
    const markers = React.useRef<Map<string, { overlay: Overlay; element: HTMLDivElement }>>(new Map());
    const connectionLayer = React.useRef<VectorLayer<VectorSource> | null>(null);
    const borderLayer = React.useRef<VectorLayer<VectorSource> | null>(null);
    const [isMapLoaded, setIsMapLoaded] = React.useState(false);
    const [animatingCityId, setAnimatingCityId] = React.useState<string | null>(null);
    const autoSelectStarted = React.useRef(false);

        // Initialize map
    React.useEffect(() => {
        if (!mapContainer.current || map.current) return;

        // Create map
        map.current = new OLMap({
            target: mapContainer.current,
            layers: [
                new TileLayer({
                    source: new OSM(),
                }),
            ],
            view: new View({
                center: fromLonLat(SWITZERLAND_CENTER),
                zoom: DEFAULT_ZOOM,
                minZoom: 6,
                maxZoom: 12,
            }),
            controls: defaultControls({
                zoom: false, // We'll use custom zoom controls
            }),
        });

        // Initialize connection layer
        connectionLayer.current = new VectorLayer({
            source: new VectorSource(),
            zIndex: 2,
        });
        map.current.addLayer(connectionLayer.current);

        map.current.once("rendercomplete", () => {
            setIsMapLoaded(true);
        });

        // Fit bounds to show all cities with coordinates
        const citiesWithCoords = cities.filter(c => c.coordinates);
        if (citiesWithCoords.length > 0) {
            const extent: Extent = [Infinity, Infinity, -Infinity, -Infinity];
            citiesWithCoords.forEach(city => {
                if (city.coordinates) {
                    const coord = fromLonLat([city.coordinates.lng, city.coordinates.lat]);
                    extent[0] = Math.min(extent[0], coord[0]);
                    extent[1] = Math.min(extent[1], coord[1]);
                    extent[2] = Math.max(extent[2], coord[0]);
                    extent[3] = Math.max(extent[3], coord[1]);
                }
            });

            if (extent[0] !== Infinity) {
                map.current.getView().fit(extent, {
                    padding: [50, 50, 50, 50],
                    maxZoom: 9,
                });
            }
        }

        return () => {
            // Cleanup markers
            markers.current.forEach(({ overlay }: { overlay: Overlay }) => {
                map.current?.removeOverlay(overlay);
            });
            markers.current.clear();

            // Cleanup connection layer
            if (connectionLayer.current && map.current) {
                map.current.removeLayer(connectionLayer.current);
                connectionLayer.current = null;
            }

            // Cleanup map
            if (map.current) {
                map.current.setTarget(undefined);
                map.current = null;
            }
        };
    }, []);

    // Auto-select cities animation (ghost mode)
    React.useEffect(() => {
        if (!autoSelectCities?.length || !isMapLoaded || autoSelectStarted.current) return;

        // Mark as started to prevent re-triggering
        autoSelectStarted.current = true;

        let currentIndex = 0;

        const selectNextCity = () => {
            if (currentIndex < autoSelectCities.length) {
                const cityId = autoSelectCities[currentIndex];
                setAnimatingCityId(cityId);

                // Trigger the selection
                onToggle(cityId);

                currentIndex++;

                // Clear animating state after a short delay
                setTimeout(() => {
                    setAnimatingCityId(null);
                }, 800);
            } else {
                // Animation complete
                onAutoSelectComplete?.();
            }
        };

        // Start with a small delay, then select each city with 1.5s intervals
        const initialTimer = setTimeout(() => {
            selectNextCity();

            const interval = setInterval(() => {
                if (currentIndex < autoSelectCities.length) {
                    selectNextCity();
                } else {
                    clearInterval(interval);
                }
            }, 1500);

            // Store interval for cleanup
            return () => clearInterval(interval);
        }, 500);

        return () => {
            clearTimeout(initialTimer);
        };
    }, [autoSelectCities, isMapLoaded, onToggle, onAutoSelectComplete]);

    // Create or update markers
    React.useEffect(() => {
        if (!map.current || !isMapLoaded) return;

        // Remove existing markers
        markers.current.forEach(({ overlay }: { overlay: Overlay }) => {
            map.current?.removeOverlay(overlay);
        });
        markers.current.clear();

        // Create markers for each city
        cities.forEach((city) => {
            if (!city.coordinates) return;

            const isSelected = selectedIds.includes(city.id);

            // Create marker element
            const el = document.createElement("div");
            el.className = "city-marker-container";
            el.style.width = "64px";
            el.style.height = "64px";
            el.style.cursor = "pointer";
            el.style.position = "relative";
            el.style.zIndex = isSelected ? "10" : "5";

            // Create the marker content
            const markerContent = document.createElement("div");
            markerContent.className = cn(
                "relative w-16 h-16 rounded-full overflow-hidden border-[3px] transition-all duration-200",
                isSelected ? "border-brand-indigo shadow-lg shadow-brand-indigo/50" : "border-white shadow-lg"
            );
            markerContent.style.transform = isSelected ? "scale(1.15)" : "scale(1)";

            // City image
            const img = document.createElement("img");
            img.src = city.image;
            img.alt = city.name;
            img.className = "w-full h-full object-cover";
            img.style.pointerEvents = "none";
            markerContent.appendChild(img);

            // Selection overlay with number
            if (isSelected) {
                const selectionIndex = selectedIds.indexOf(city.id) + 1; // 1-based index
                const overlay = document.createElement("div");
                overlay.className = "absolute inset-0 bg-brand-indigo/40 flex items-center justify-center";
                overlay.style.pointerEvents = "none";

                // Number badge instead of check icon
                const numberBadge = document.createElement("div");
                numberBadge.className = "flex items-center justify-center w-8 h-8 rounded-full bg-brand-indigo border-2 border-white shadow-lg font-bold text-white text-sm";
                numberBadge.textContent = selectionIndex.toString();
                numberBadge.style.pointerEvents = "none";
                overlay.appendChild(numberBadge);
                markerContent.appendChild(overlay);
            }

            // Pulse animation for selected markers
            if (isSelected) {
                const pulse = document.createElement("div");
                pulse.className = "absolute inset-0 rounded-full bg-brand-indigo animate-ping";
                pulse.style.width = "72px";
                pulse.style.height = "72px";
                pulse.style.marginLeft = "-4px";
                pulse.style.marginTop = "-4px";
                pulse.style.opacity = "0.4";
                pulse.style.pointerEvents = "none";
                el.appendChild(pulse);
            }

            el.appendChild(markerContent);

            // City name label
            const label = document.createElement("div");
            label.className = cn(
                "absolute left-1/2 -translate-x-1/2 top-full mt-2 whitespace-nowrap",
                "px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors shadow-lg backdrop-blur-sm",
                isSelected
                    ? "bg-brand-indigo text-white"
                    : "bg-white/90 text-gray-800 border border-gray-200"
            );
            label.textContent = city.name;
            label.style.pointerEvents = "none";
            el.appendChild(label);

            // Hover tooltip
            const tooltip = document.createElement("div");
            tooltip.className = "absolute left-1/2 -translate-x-1/2 bottom-full mb-3 w-48 opacity-0 pointer-events-none transition-opacity duration-200";
            tooltip.innerHTML = `
                <div class="bg-white/95 backdrop-blur-md rounded-xl p-3 shadow-xl border border-gray-200">
                    <p class="text-xs text-gray-600 leading-relaxed">${city.description}</p>
                    ${city.highlights && city.highlights.length > 0 ? `
                        <div class="flex flex-wrap gap-1 mt-2">
                            ${city.highlights.slice(0, 2).map((h: string) => `
                                <span class="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">${h}</span>
                            `).join("")}
                        </div>
                    ` : ""}
                </div>
            `;
            el.appendChild(tooltip);

            // Event handlers
            el.addEventListener("click", (e) => {
                e.stopPropagation();
                onToggle(city.id);
            });

            el.addEventListener("mouseenter", () => {
                markerContent.style.transform = isSelected ? "scale(1.2)" : "scale(1.1)";
                tooltip.style.opacity = isSelected ? "0" : "1";
                tooltip.style.pointerEvents = isSelected ? "none" : "auto";
            });

            el.addEventListener("mouseleave", () => {
                markerContent.style.transform = isSelected ? "scale(1.15)" : "scale(1)";
                tooltip.style.opacity = "0";
                tooltip.style.pointerEvents = "none";
            });

            // Create OpenLayers overlay
            const overlay = new Overlay({
                position: fromLonLat([city.coordinates.lng, city.coordinates.lat]),
                positioning: "center-center",
                element: el,
                stopEvent: false,
            });

            if (map.current) {
                map.current.addOverlay(overlay);
                markers.current.set(city.id, { overlay, element: el });
            }
        });

        // Draw connection lines between selected cities in selection order
        // Order cities by their position in selectedIds array to preserve selection sequence
        const selectedCitiesOrdered = selectedIds
            .map(id => cities.find(c => c.id === id && c.coordinates))
            .filter((c): c is CityInfo => c !== undefined);

        // Remove existing connection layer
        if (connectionLayer.current) {
            map.current.removeLayer(connectionLayer.current);
            connectionLayer.current = null;
        }

        if (selectedCitiesOrdered.length > 1 && map.current) {
            const coordinates = selectedCitiesOrdered.map(c =>
                fromLonLat([c.coordinates!.lng, c.coordinates!.lat])
            );

            const lineString = new LineString(coordinates);
            const vectorSource = new VectorSource({
                features: [
                    new Feature({
                        geometry: lineString,
                    }),
                ],
            });

            const vectorLayer = new VectorLayer({
                source: vectorSource,
                style: new Style({
                    stroke: new Stroke({
                        color: "#6366f1",
                        width: 3,
                    }),
                }),
            });

            map.current.addLayer(vectorLayer);
            connectionLayer.current = vectorLayer;
        }
    }, [cities, selectedIds, isMapLoaded, onToggle]);

    // Zoom controls
    const handleZoomIn = () => {
        const view = map.current?.getView();
        if (view) {
            const zoom = view.getZoom();
            if (zoom !== undefined) {
                view.setZoom(zoom + 1);
            }
        }
    };

    const handleZoomOut = () => {
        const view = map.current?.getView();
        if (view) {
            const zoom = view.getZoom();
            if (zoom !== undefined) {
                view.setZoom(zoom - 1);
            }
        }
    };

    return (
        <div className="relative w-full max-w-7xl mx-auto aspect-[16/8] rounded-2xl overflow-hidden border border-white/10 bg-slate-900">
            {/* Map container */}
            <div ref={mapContainer} className="w-full h-full" />

            {/* Zoom controls */}
            <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
                <button
                    onClick={handleZoomIn}
                    className="p-2 rounded-lg bg-white/90 backdrop-blur-sm border border-gray-200 shadow-lg hover:bg-white transition-colors"
                    aria-label="Zoom in"
                >
                    <Plus className="h-5 w-5 text-gray-700" />
                </button>
                <button
                    onClick={handleZoomOut}
                    className="p-2 rounded-lg bg-white/90 backdrop-blur-sm border border-gray-200 shadow-lg hover:bg-white transition-colors"
                    aria-label="Zoom out"
                >
                    <Minus className="h-5 w-5 text-gray-700" />
                </button>
            </div>

            {/* Map legend / helper */}
            <div className="absolute bottom-4 left-4 flex items-center gap-3 px-4 py-2 rounded-lg bg-white/90 backdrop-blur-sm border border-gray-200 shadow-lg z-10">
                <MapPin className="h-4 w-4 text-brand-indigo" weight="fill" />
                <span className="text-xs text-gray-700 font-medium">
                    Click cities to select your stops
                </span>
            </div>

            {/* Selected count badge */}
            <AnimatePresence>
                {selectedIds.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: -10 }}
                        className="absolute top-4 left-4 px-4 py-2 rounded-lg bg-brand-indigo/90 backdrop-blur-sm shadow-lg z-10"
                    >
                        <span className="text-sm font-medium text-white">
                            {selectedIds.length} {selectedIds.length === 1 ? "city" : "cities"} selected
                        </span>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Switzerland label */}
            <div className="absolute bottom-4 right-4 z-10">
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/90 backdrop-blur-sm border border-gray-200 shadow-lg">
                    <span className="text-2xl">🇨🇭</span>
                    <span className="text-sm font-semibold text-gray-700">Switzerland</span>
                </div>
            </div>
        </div>
    );
};
