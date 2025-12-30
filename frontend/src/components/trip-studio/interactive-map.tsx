/**
 * Interactive Trip Map
 * Renders map_tool output with POI markers, routes, and contextual overlays
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MapPin,
    MapTrifold,
    Compass,
    NavigationArrow,
    Plus,
    Minus,
    Crosshair,
    Path,
    Airplane,
    Bed,
    ForkKnife,
    Ticket,
    X,
    CaretRight,
    Clock,
    Star,
    ArrowsOutSimple,
    ArrowsInSimple,
} from '@phosphor-icons/react';

// Map Types
export interface MapMarker {
    id: string;
    type: 'hotel' | 'activity' | 'restaurant' | 'airport' | 'transit' | 'poi';
    position: { lat: number; lng: number };
    title: string;
    subtitle?: string;
    isSelected?: boolean;
    isHighlighted?: boolean;
    dayNumber?: number;
}

export interface MapRoute {
    id: string;
    points: Array<{ lat: number; lng: number }>;
    mode: 'walk' | 'drive' | 'transit';
    color?: string;
    isActive?: boolean;
}

export interface MapViewport {
    center: { lat: number; lng: number };
    zoom: number;
}

// Marker Type Configuration
const markerConfig: Record<string, {
    icon: React.ElementType;
    color: string;
    bg: string;
    border: string;
}> = {
    hotel: { icon: Bed, color: 'text-purple-400', bg: 'bg-purple-500', border: 'border-purple-400' },
    activity: { icon: Ticket, color: 'text-emerald-400', bg: 'bg-emerald-500', border: 'border-emerald-400' },
    restaurant: { icon: ForkKnife, color: 'text-orange-400', bg: 'bg-orange-500', border: 'border-orange-400' },
    airport: { icon: Airplane, color: 'text-blue-400', bg: 'bg-blue-500', border: 'border-blue-400' },
    transit: { icon: NavigationArrow, color: 'text-cyan-400', bg: 'bg-cyan-500', border: 'border-cyan-400' },
    poi: { icon: MapPin, color: 'text-rose-400', bg: 'bg-rose-500', border: 'border-rose-400' },
};

/**
 * Map Marker Component
 */
interface MapMarkerPinProps {
    marker: MapMarker;
    onClick?: () => void;
    style?: React.CSSProperties;
}

function MapMarkerPin({ marker, onClick, style }: MapMarkerPinProps) {
    const config = markerConfig[marker.type] || markerConfig.poi;
    const Icon = config.icon;

    return (
        <motion.button
            onClick={onClick}
            initial={{ scale: 0, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            whileHover={{ scale: 1.1 }}
            style={style}
            className={cn(
                "absolute flex flex-col items-center -translate-x-1/2 -translate-y-full cursor-pointer z-10",
                marker.isSelected && "z-20"
            )}
        >
            {/* Day Badge */}
            {marker.dayNumber && (
                <div className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-brand-indigo text-white text-[10px] font-bold flex items-center justify-center z-10">
                    {marker.dayNumber}
                </div>
            )}

            {/* Pin */}
            <div className={cn(
                "relative flex items-center justify-center rounded-full shadow-lg transition-all",
                marker.isSelected ? "h-12 w-12" : "h-10 w-10",
                config.bg,
                marker.isHighlighted && "ring-4 ring-white/50 animate-pulse"
            )}>
                <Icon className="h-5 w-5 text-white" weight="fill" />
            </div>

            {/* Tail */}
            <div className={cn(
                "w-0 h-0 border-l-[6px] border-r-[6px] border-t-[8px] border-transparent",
                `border-t-${config.bg.replace('bg-', '')}`
            )} style={{ borderTopColor: config.bg.includes('purple') ? '#a855f7' : config.bg.includes('emerald') ? '#10b981' : config.bg.includes('orange') ? '#f97316' : config.bg.includes('blue') ? '#3b82f6' : config.bg.includes('cyan') ? '#06b6d4' : '#f43f5e' }} />

            {/* Label */}
            {marker.isSelected && (
                <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute top-full mt-1 px-2 py-1 bg-canvas-elevated rounded-lg border border-white/10 shadow-lg whitespace-nowrap"
                >
                    <p className="text-xs font-medium text-text-primary">{marker.title}</p>
                    {marker.subtitle && (
                        <p className="text-[10px] text-text-tertiary">{marker.subtitle}</p>
                    )}
                </motion.div>
            )}
        </motion.button>
    );
}

/**
 * Map Controls
 */
interface MapControlsProps {
    onZoomIn: () => void;
    onZoomOut: () => void;
    onRecenter: () => void;
    onToggleFullscreen: () => void;
    isFullscreen: boolean;
}

function MapControls({ onZoomIn, onZoomOut, onRecenter, onToggleFullscreen, isFullscreen }: MapControlsProps) {
    return (
        <div className="absolute right-4 top-4 flex flex-col gap-2">
            <button
                onClick={onZoomIn}
                className="h-10 w-10 rounded-lg bg-canvas-elevated border border-white/10 flex items-center justify-center text-text-secondary hover:text-text-primary hover:border-white/20 transition-all"
            >
                <Plus className="h-5 w-5" weight="bold" />
            </button>
            <button
                onClick={onZoomOut}
                className="h-10 w-10 rounded-lg bg-canvas-elevated border border-white/10 flex items-center justify-center text-text-secondary hover:text-text-primary hover:border-white/20 transition-all"
            >
                <Minus className="h-5 w-5" weight="bold" />
            </button>
            <button
                onClick={onRecenter}
                className="h-10 w-10 rounded-lg bg-canvas-elevated border border-white/10 flex items-center justify-center text-text-secondary hover:text-text-primary hover:border-white/20 transition-all"
            >
                <Crosshair className="h-5 w-5" weight="bold" />
            </button>
            <button
                onClick={onToggleFullscreen}
                className="h-10 w-10 rounded-lg bg-canvas-elevated border border-white/10 flex items-center justify-center text-text-secondary hover:text-text-primary hover:border-white/20 transition-all"
            >
                {isFullscreen ? (
                    <ArrowsInSimple className="h-5 w-5" weight="bold" />
                ) : (
                    <ArrowsOutSimple className="h-5 w-5" weight="bold" />
                )}
            </button>
        </div>
    );
}

/**
 * Day Filter Pills
 */
interface DayFilterProps {
    days: number[];
    selectedDay: number | null;
    onSelectDay: (day: number | null) => void;
}

function DayFilter({ days, selectedDay, onSelectDay }: DayFilterProps) {
    return (
        <div className="absolute left-4 top-4 flex gap-2">
            <button
                onClick={() => onSelectDay(null)}
                className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-medium transition-all",
                    selectedDay === null
                        ? "bg-brand-indigo text-white"
                        : "bg-canvas-elevated/80 backdrop-blur text-text-secondary hover:text-text-primary border border-white/10"
                )}
            >
                All Days
            </button>
            {days.map((day) => (
                <button
                    key={day}
                    onClick={() => onSelectDay(day)}
                    className={cn(
                        "px-3 py-1.5 rounded-full text-xs font-medium transition-all",
                        selectedDay === day
                            ? "bg-brand-indigo text-white"
                            : "bg-canvas-elevated/80 backdrop-blur text-text-secondary hover:text-text-primary border border-white/10"
                    )}
                >
                    Day {day}
                </button>
            ))}
        </div>
    );
}

/**
 * Marker Detail Card (overlay)
 */
interface MarkerDetailProps {
    marker: MapMarker;
    onClose: () => void;
    onAddToDay?: (day: number) => void;
    onGetDirections?: () => void;
}

function MarkerDetail({ marker, onClose, onAddToDay, onGetDirections }: MarkerDetailProps) {
    const config = markerConfig[marker.type] || markerConfig.poi;
    const Icon = config.icon;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-4 left-4 right-4 max-w-md mx-auto p-4 rounded-xl bg-canvas-elevated/95 backdrop-blur border border-white/10 shadow-xl"
        >
            <button
                onClick={onClose}
                className="absolute top-3 right-3 text-text-tertiary hover:text-text-primary"
            >
                <X className="h-4 w-4" />
            </button>

            <div className="flex items-start gap-3">
                <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center flex-shrink-0", config.bg + '/20')}>
                    <Icon className={cn("h-6 w-6", config.color)} weight="fill" />
                </div>
                <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-text-primary">{marker.title}</h4>
                    {marker.subtitle && (
                        <p className="text-sm text-text-secondary">{marker.subtitle}</p>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-2 mt-4">
                {onGetDirections && (
                    <button
                        onClick={onGetDirections}
                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-brand-indigo text-white text-sm font-medium hover:bg-brand-indigo/90 transition-colors"
                    >
                        <NavigationArrow className="h-4 w-4" weight="fill" />
                        Get Directions
                    </button>
                )}
                {onAddToDay && (
                    <button
                        onClick={() => onAddToDay(1)}
                        className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-canvas-surface text-text-secondary text-sm font-medium hover:text-text-primary border border-white/10 transition-colors"
                    >
                        <Plus className="h-4 w-4" />
                        Add to Day
                    </button>
                )}
            </div>
        </motion.div>
    );
}

/**
 * Interactive Trip Map (main component)
 */
interface InteractiveMapProps {
    markers: MapMarker[];
    routes?: MapRoute[];
    initialViewport?: MapViewport;
    onMarkerClick?: (marker: MapMarker) => void;
    onAddToDay?: (markerId: string, day: number) => void;
    onGetDirections?: (markerId: string) => void;
    className?: string;
}

export function InteractiveMap({
    markers,
    routes = [],
    initialViewport = { center: { lat: 35.6762, lng: 139.6503 }, zoom: 12 },
    onMarkerClick,
    onAddToDay,
    onGetDirections,
    className,
}: InteractiveMapProps) {
    const [viewport, setViewport] = React.useState(initialViewport);
    const [selectedMarker, setSelectedMarker] = React.useState<MapMarker | null>(null);
    const [selectedDay, setSelectedDay] = React.useState<number | null>(null);
    const [isFullscreen, setIsFullscreen] = React.useState(false);

    // Get unique days
    const days = React.useMemo(() => {
        const daySet = new Set(markers.filter(m => m.dayNumber).map(m => m.dayNumber!));
        return Array.from(daySet).sort((a, b) => a - b);
    }, [markers]);

    // Filter markers by day
    const filteredMarkers = React.useMemo(() => {
        if (selectedDay === null) return markers;
        return markers.filter(m => m.dayNumber === selectedDay);
    }, [markers, selectedDay]);

    // Calculate marker positions based on viewport
    const getMarkerStyle = (marker: MapMarker): React.CSSProperties => {
        const scale = Math.pow(2, viewport.zoom - 12);
        const x = (marker.position.lng - viewport.center.lng) * 100 * scale + 50;
        const y = (viewport.center.lat - marker.position.lat) * 100 * scale + 50;
        return {
            left: `${x}%`,
            top: `${y}%`,
        };
    };

    const handleZoomIn = () => setViewport(v => ({ ...v, zoom: Math.min(v.zoom + 1, 18) }));
    const handleZoomOut = () => setViewport(v => ({ ...v, zoom: Math.max(v.zoom - 1, 8) }));
    const handleRecenter = () => setViewport(initialViewport);
    const handleToggleFullscreen = () => setIsFullscreen(!isFullscreen);

    return (
        <div className={cn(
            "relative rounded-xl overflow-hidden bg-canvas-surface border border-white/10",
            isFullscreen ? "fixed inset-4 z-50" : "h-[400px]",
            className
        )}>
            {/* Map Background (stylized placeholder) */}
            <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
                {/* Grid pattern */}
                <div
                    className="absolute inset-0 opacity-10"
                    style={{
                        backgroundImage: `
                            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
                        `,
                        backgroundSize: `${40 * (viewport.zoom / 12)}px ${40 * (viewport.zoom / 12)}px`,
                    }}
                />

                {/* Decorative elements */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="relative">
                        <Compass className="h-48 w-48 text-white/5" weight="thin" />
                    </div>
                </div>

                {/* Route Lines (simplified) */}
                {routes.map((route) => (
                    <svg
                        key={route.id}
                        className="absolute inset-0 w-full h-full pointer-events-none"
                    >
                        <path
                            d="M 30% 60% Q 45% 40% 60% 50% T 75% 35%"
                            fill="none"
                            stroke={route.isActive ? '#818cf8' : 'rgba(255,255,255,0.2)'}
                            strokeWidth={route.isActive ? 3 : 2}
                            strokeDasharray={route.mode === 'walk' ? '5,5' : 'none'}
                            className={route.isActive ? 'animate-pulse' : ''}
                        />
                    </svg>
                ))}
            </div>

            {/* Markers */}
            {filteredMarkers.map((marker) => (
                <MapMarkerPin
                    key={marker.id}
                    marker={{
                        ...marker,
                        isSelected: selectedMarker?.id === marker.id,
                    }}
                    style={getMarkerStyle(marker)}
                    onClick={() => {
                        setSelectedMarker(marker);
                        onMarkerClick?.(marker);
                    }}
                />
            ))}

            {/* Day Filter */}
            {days.length > 0 && (
                <DayFilter
                    days={days}
                    selectedDay={selectedDay}
                    onSelectDay={setSelectedDay}
                />
            )}

            {/* Controls */}
            <MapControls
                onZoomIn={handleZoomIn}
                onZoomOut={handleZoomOut}
                onRecenter={handleRecenter}
                onToggleFullscreen={handleToggleFullscreen}
                isFullscreen={isFullscreen}
            />

            {/* Selected Marker Detail */}
            <AnimatePresence>
                {selectedMarker && (
                    <MarkerDetail
                        marker={selectedMarker}
                        onClose={() => setSelectedMarker(null)}
                        onAddToDay={onAddToDay ? (day) => onAddToDay(selectedMarker.id, day) : undefined}
                        onGetDirections={onGetDirections ? () => onGetDirections(selectedMarker.id) : undefined}
                    />
                )}
            </AnimatePresence>

            {/* Legend */}
            <div className="absolute left-4 bottom-4 flex flex-wrap gap-2">
                {Object.entries(markerConfig).slice(0, 4).map(([type, config]) => {
                    const Icon = config.icon;
                    return (
                        <div key={type} className="flex items-center gap-1 px-2 py-1 rounded-full bg-canvas-elevated/80 backdrop-blur text-xs">
                            <Icon className={cn("h-3 w-3", config.color)} weight="fill" />
                            <span className="text-text-tertiary capitalize">{type}</span>
                        </div>
                    );
                })}
            </div>

            {/* Attribution */}
            <div className="absolute right-4 bottom-4 text-[10px] text-text-tertiary">
                Powered by map_tool
            </div>
        </div>
    );
}

/**
 * Mock markers from map_tool
 */
export const mockMapMarkers: MapMarker[] = [
    { id: 'm1', type: 'airport', position: { lat: 35.7720, lng: 140.3929 }, title: 'Narita Airport', subtitle: 'NRT', dayNumber: 1 },
    { id: 'm2', type: 'hotel', position: { lat: 35.6867, lng: 139.6912 }, title: 'Park Hyatt Tokyo', subtitle: 'Shinjuku', dayNumber: 1 },
    { id: 'm3', type: 'activity', position: { lat: 35.7148, lng: 139.7967 }, title: 'Senso-ji Temple', subtitle: 'Asakusa', dayNumber: 2 },
    { id: 'm4', type: 'activity', position: { lat: 35.6267, lng: 139.7730 }, title: 'TeamLab Borderless', subtitle: 'Odaiba', dayNumber: 2 },
    { id: 'm5', type: 'restaurant', position: { lat: 35.6654, lng: 139.7707 }, title: 'Sushi Jiro', subtitle: 'Ginza', dayNumber: 3 },
    { id: 'm6', type: 'poi', position: { lat: 35.6595, lng: 139.7004 }, title: 'Shibuya Crossing', subtitle: 'Shibuya', dayNumber: 2 },
];

export const mockMapRoutes: MapRoute[] = [
    { id: 'r1', points: [], mode: 'transit', isActive: true },
];
