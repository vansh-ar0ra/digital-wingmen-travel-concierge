"use client";

/**
 * Day Overview - Default itinerary view showing all days as cards
 * Users click a day card to open the workbench (ChronoView) for that day
 */

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
    Airplane,
    MapPin,
    Bed,
    Clock,
    CaretRight,
    ArrowRight,
} from "@phosphor-icons/react";
import {
    DAY_CONFIGS,
    formatDateDisplay,
    PRE_INITIALIZED_DAYS,
    type DayConfig,
} from "@/data/itinerary-mock-data";
import type { PlacedEvent, LocationSegment, Layer1Segment } from "@/types/calendar.types";

interface DayOverviewProps {
    layer1Segments: Record<string, Layer1Segment[]>;
    placedEvents: Record<string, PlacedEvent[]>;
    onDayClick: (dayIndex: number) => void;
    startDate?: string;
}

// Summarize activities for a day
function getDaySummary(placedEvents: PlacedEvent[]): string {
    if (placedEvents.length === 0) return "No activities planned yet";
    const count = placedEvents.length;
    const titles = placedEvents.slice(0, 2).map(e => e.title);
    if (count <= 2) {
        return titles.join(", ");
    }
    return `${titles.join(", ")} +${count - 2} more`;
}

// Get unique locations for a day
function getDayLocations(segments: Layer1Segment[]): string[] {
    const locationNames = new Set<string>();
    segments.forEach(seg => {
        if (seg.type === 'location') {
            const loc = seg as LocationSegment;
            // Skip hotel entries for cleaner display
            if (!loc.locationName.includes('Chalet') &&
                !loc.locationName.includes('Hostel') &&
                !loc.locationName.includes('MEININGER')) {
                locationNames.add(loc.locationName);
            }
        }
    });
    return Array.from(locationNames);
}

// Get the first location color for a day (for the side accent)
function getPrimaryLocationColor(segments: Layer1Segment[]): string {
    for (const seg of segments) {
        if (seg.type === 'location') {
            const loc = seg as LocationSegment;
            if (!loc.locationName.includes('Chalet') &&
                !loc.locationName.includes('Hostel') &&
                !loc.locationName.includes('MEININGER') &&
                !loc.locationName.includes('Airport')) {
                return loc.color;
            }
        }
    }
    return "#1e3a5f"; // Default navy
}

// Day Card Component
interface DayCardProps {
    dayConfig: DayConfig;
    dayIndex: number;
    segments: Layer1Segment[];
    events: PlacedEvent[];
    onClick: () => void;
}

function DayCard({ dayConfig, dayIndex, segments, events, onClick }: DayCardProps) {
    const locations = getDayLocations(segments);
    const summary = getDaySummary(events);
    const accentColor = getPrimaryLocationColor(segments);

    const hasFlightArrival = dayIndex === 0;
    const hasFlightDeparture = dayIndex === DAY_CONFIGS.length - 1;

    return (
        <motion.button
            type="button"
            onClick={onClick}
            whileHover={{ scale: 1.01, x: 4 }}
            whileTap={{ scale: 0.99 }}
            className={cn(
                "w-full flex items-stretch rounded-xl overflow-hidden",
                "bg-canvas-surface border border-white/10",
                "hover:border-white/20 transition-all cursor-pointer",
                "text-left group",
            )}
        >
            {/* Left Accent Bar with Location Color */}
            <div
                className="w-2 flex-none"
                style={{ backgroundColor: accentColor }}
            />

            {/* Main Content */}
            <div className="flex-1 p-4">
                <div className="flex items-start justify-between gap-4">
                    {/* Left Side: Day Info */}
                    <div className="flex-1">
                        {/* Day Number & Date */}
                        <div className="flex items-center gap-3 mb-1">
                            <span className="text-lg font-bold text-text-primary">
                                Day {dayIndex + 1}
                            </span>
                            <span className="text-sm text-text-secondary">
                                {new Date(dayConfig.date).toLocaleDateString('en-US', {
                                    weekday: 'short',
                                    month: 'short',
                                    day: 'numeric'
                                })}
                            </span>
                            {hasFlightArrival && (
                                <span className="flex items-center gap-1 text-xs text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full">
                                    <Airplane className="h-3 w-3 -rotate-45" />
                                    Arrival
                                </span>
                            )}
                            {hasFlightDeparture && (
                                <span className="flex items-center gap-1 text-xs text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full">
                                    <Airplane className="h-3 w-3 rotate-45" />
                                    Departure
                                </span>
                            )}
                        </div>

                        {/* Primary Location */}
                        <div className="flex items-center gap-2 mb-2">
                            <MapPin className="h-4 w-4 text-text-tertiary flex-none" />
                            <span className="text-base font-medium text-text-primary">
                                {dayConfig.primaryLocation}
                            </span>
                            {dayConfig.secondaryLocations.length > 0 && (
                                <span className="text-sm text-text-tertiary">
                                    + {dayConfig.secondaryLocations.slice(0, 2).join(", ")}
                                </span>
                            )}
                        </div>

                        {/* Activity Summary */}
                        <p className="text-sm text-text-secondary line-clamp-1">
                            {summary}
                        </p>
                    </div>

                    {/* Right Side: Accommodation & Arrow */}
                    <div className="flex items-center gap-4">
                        {/* Accommodation */}
                        {dayConfig.accommodation.name !== "N/A - Departure Day" && (
                            <div className="text-right">
                                <div className="flex items-center gap-1.5 text-xs text-text-tertiary">
                                    <Bed className="h-3.5 w-3.5" />
                                    <span className="truncate max-w-[140px]">
                                        {dayConfig.accommodation.name.split(' ').slice(0, 3).join(' ')}
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* Arrow Indicator */}
                        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/5 group-hover:bg-brand-indigo/20 transition-colors">
                            <CaretRight className="h-5 w-5 text-text-tertiary group-hover:text-brand-indigo transition-colors" />
                        </div>
                    </div>
                </div>
            </div>
        </motion.button>
    );
}

export function DayOverview({
    layer1Segments,
    placedEvents,
    onDayClick,
    startDate,
}: DayOverviewProps) {
    // Helper to calculate date for a specific day index
    const getDayDate = (index: number): string => {
        if (!startDate) return DAY_CONFIGS[index]?.date || new Date().toISOString();
        
        const date = new Date(startDate);
        date.setDate(date.getDate() + index);
        return date.toISOString();
    };

    return (
        <div className="h-full flex flex-col p-6 bg-canvas-base overflow-y-auto">
            {/* Header */}
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-white mb-2">Your Itinerary</h2>
                <p className="text-text-secondary">
                    Click on a day to view and edit the schedule
                </p>
            </div>

            {/* Day Cards Grid */}
            <div className="space-y-3">
                {DAY_CONFIGS.map((dayConfig, index) => {
                    const dayId = `day-${index + 1}`;
                    // Create a dynamic config with the calculated date
                    const dynamicConfig = {
                        ...dayConfig,
                        date: getDayDate(index)
                    };
                    
                    return (
                        <DayCard
                            key={dayConfig.dayId}
                            dayConfig={dynamicConfig}
                            dayIndex={index}
                            segments={layer1Segments[dayId] || []}
                            events={placedEvents[dayId] || []}
                            onClick={() => onDayClick(index)}
                        />
                    );
                })}
            </div>

            {/* Summary Footer */}
            <div className="mt-6 pt-4 border-t border-white/5">
                <div className="flex items-center justify-between text-sm">
                    <span className="text-text-tertiary">
                        {DAY_CONFIGS.length} days planned
                    </span>
                    <div className="flex items-center gap-2 text-text-secondary">
                        <Clock className="h-4 w-4" />
                        <span>
                            {new Date(getDayDate(0)).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            {" - "}
                            {new Date(getDayDate(DAY_CONFIGS.length - 1)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
