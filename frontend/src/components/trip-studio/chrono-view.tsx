"use client";

/**
 * ChronoView - 12-hour timeline canvas for daily itinerary planning
 * Renders Layer 1 (location backgrounds) and Layer 2 (activity/meal cards)
 */

import * as React from "react";
import { motion } from "framer-motion";
import { useDroppable } from "@dnd-kit/core";
import { cn } from "@/lib/utils";
    import { Trash, Clock, ArrowCounterClockwise } from "@phosphor-icons/react";
import type { Layer1Segment, PlacedEvent, LocationSegment, CommuteSegment } from "@/types/calendar.types";
import { formatDuration } from "@/data/itinerary-mock-data";

// Timeline runs from 8 AM to 10 PM (15 hours)
const START_HOUR = 8;
const END_HOUR = 22;
const HOURS = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => i + START_HOUR);
const HOUR_HEIGHT = 80; // pixels per hour

// Helper: Convert time string to pixel position
function timeToPixels(time: string): number {
    const [hours, mins] = time.split(':').map(Number);
    const totalMinutes = (hours - START_HOUR) * 60 + mins;
    return (totalMinutes / 60) * HOUR_HEIGHT;
}

// Helper: Calculate height from duration
function durationToPixels(startTime: string, endTime: string): number {
    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);
    const minutes = (endH * 60 + endM) - (startH * 60 + startM);
    return (minutes / 60) * HOUR_HEIGHT;
}

// Helper: Format hour for display
function formatHour(hour: number): string {
    if (hour === 0) return '12 AM';
    if (hour === 12) return '12 PM';
    if (hour < 12) return `${hour} AM`;
    return `${hour - 12} PM`;
}

// ======================================
// DROPPABLE TIME SLOT
// ======================================
interface DroppableSlotProps {
    slotId: string;
    time: string;
    dayId: string;
    isOccupied: boolean;
    layer1SegmentId: string | null;
}

function DroppableSlot({ slotId, time, dayId, isOccupied, layer1SegmentId }: DroppableSlotProps) {
    const { isOver, setNodeRef, active } = useDroppable({
        id: slotId,
        data: { dayId, time, layer1SegmentId },
        disabled: isOccupied,
    });

    // Only show hover effect when dragging
    if (!active) return null;

    return (
        <div
            ref={setNodeRef}
            className={cn(
                "absolute left-0 right-0 h-5 transition-colors z-30",
                isOver && !isOccupied && "bg-brand-indigo/30",
                isOver && isOccupied && "bg-red-500/20",
            )}
            style={{ top: timeToPixels(time) }}
        />
    );
}

// ======================================
// LAYER 1 BLOCK (Location or Commute)
// ======================================
interface Layer1BlockProps {
    segment: Layer1Segment;
    isSelected: boolean;
    onClick: () => void;
}

function Layer1Block({ segment, isSelected, onClick }: Layer1BlockProps) {
    const top = timeToPixels(segment.startTime);
    const height = durationToPixels(segment.startTime, segment.endTime);

    if (segment.type === 'commute') {
        const commute = segment as CommuteSegment;
        return (
            <div
                className={cn(
                    "absolute left-0 right-0 flex items-center justify-center",
                    "bg-gradient-to-r from-gray-700/50 via-gray-600/50 to-gray-700/50",
                    "border-y border-dashed border-gray-500/50",
                )}
                style={{ top, height: Math.max(height, 30) }}
            >
                <div className="text-xs text-text-tertiary flex items-center gap-1">
                    <span>🚂</span>
                    <span>{formatDuration(commute.duration)}</span>
                </div>
            </div>
        );
    }

    const location = segment as LocationSegment;
    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                "absolute left-0 right-0 transition-all cursor-pointer",
                "border-l-4",
                isSelected && "ring-2 ring-brand-indigo ring-inset",
            )}
            style={{
                top,
                height: Math.max(height, 30),
                backgroundColor: `${location.color}40`, // 25% opacity
                borderLeftColor: location.color,
            }}
        >
            {height >= 40 && (
                <div className="absolute top-2 left-3 text-xs font-medium text-text-primary truncate pr-4">
                    {location.locationName}
                </div>
            )}
        </button>
    );
}

// ======================================
// PLACED EVENT CARD
// ======================================
interface PlacedEventCardProps {
    event: PlacedEvent;
    onRemove: () => void;
}

function PlacedEventCard({ event, onRemove }: PlacedEventCardProps) {
    const top = timeToPixels(event.startTime);
    const height = durationToPixels(event.startTime, event.endTime);

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={cn(
                "absolute left-3 right-3 rounded-lg overflow-hidden",
                "bg-canvas-surface border-2 shadow-md",
                "cursor-pointer group",
                event.borderColor,
            )}
            style={{ top: top + 2, height: height - 4, minHeight: 36 }}
        >
            <div className="h-full flex items-start gap-2 p-2">
                {event.image && height >= 60 && (
                    <img
                        src={event.image}
                        alt=""
                        className="h-full w-12 object-cover rounded"
                    />
                )}
                <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-text-primary truncate">
                        {event.title}
                    </div>
                    <div className="text-xs text-text-tertiary flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {event.startTime} - {event.endTime}
                    </div>
                </div>
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onRemove();
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/20 transition-opacity"
                >
                    <Trash className="h-4 w-4 text-red-400" />
                </button>
            </div>
        </motion.div>
    );
}

// ======================================
// MAIN CHRONO VIEW COMPONENT
// ======================================
interface ChronoViewProps {
    dayId: string;
    layer1Segments: Layer1Segment[];
    placedEvents: PlacedEvent[];
    selectedSegmentId: string | null;
    onSegmentClick: (segmentId: string) => void;
    onRemoveEvent: (eventId: string) => void;
    onClearAll?: () => void;
    onUndo?: () => void;
    canUndo?: boolean;
}

export function ChronoView({
    dayId,
    layer1Segments,
    placedEvents,
    selectedSegmentId,
    onSegmentClick,
    onRemoveEvent,
    onClearAll,
    onUndo,
    canUndo = false,
}: ChronoViewProps) {
    const totalHeight = HOURS.length * HOUR_HEIGHT;

    // Generate droppable slots (every 15 minutes)
    const timeSlots: { id: string; time: string; layer1SegmentId: string | null }[] = [];
    for (let hour = START_HOUR; hour < END_HOUR; hour++) {
        for (let min = 0; min < 60; min += 15) {
            const time = `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`;

            // Find which Layer 1 segment this time belongs to
            const layer1Segment = layer1Segments.find(seg => {
                return time >= seg.startTime && time < seg.endTime;
            });

            timeSlots.push({
                id: `slot-${dayId}-${time}`,
                time,
                layer1SegmentId: layer1Segment?.id || null,
            });
        }
    }

    // Check if a time slot is occupied by a placed event
    const isTimeOccupied = (time: string): boolean => {
        return placedEvents.some(event => {
            return time >= event.startTime && time < event.endTime;
        });
    };

    return (
        <div className="h-full flex flex-col bg-canvas-base">
            {/* Header */}
            <div className="flex-none px-4 py-3 border-b border-white/5 flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-semibold text-text-primary">Daily Timeline</h3>
                    <p className="text-sm text-text-secondary">
                        Click a location to filter activities, then drag items to schedule
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {onUndo && canUndo && (
                        <button
                            onClick={onUndo}
                            className="text-xs text-text-secondary hover:text-text-primary flex items-center gap-1 px-2 py-1 hover:bg-white/5 rounded transition-colors"
                            title="Restore initial state for this day"
                        >
                            <ArrowCounterClockwise className="h-4 w-4" />
                            Undo
                        </button>
                    )}
                    {onClearAll && (placedEvents.length > 0 || layer1Segments.length > 1) && (
                        <button
                            onClick={onClearAll}
                            className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 px-2 py-1 hover:bg-red-500/10 rounded transition-colors"
                            title="Clear all activities and locations for this day"
                        >
                            <Trash className="h-4 w-4" />
                            Clear All
                        </button>
                    )}
                </div>
            </div>

            {/* Scrollable Timeline */}
            <div className="flex-1 overflow-y-auto">
                <div className="flex" style={{ height: totalHeight }}>
                    {/* Time Labels Column */}
                    <div className="flex-none w-16 relative border-r border-white/5">
                        {HOURS.map((hour) => (
                            <div
                                key={hour}
                                className="absolute left-0 right-0 flex items-start justify-end pr-2 pt-1"
                                style={{ top: (hour - START_HOUR) * HOUR_HEIGHT }}
                            >
                                <span className="text-xs text-text-tertiary font-mono">
                                    {formatHour(hour)}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Main Timeline Area */}
                    <div className="flex-1 relative">
                        {/* Hour Grid Lines */}
                        {HOURS.map((hour) => (
                            <div
                                key={hour}
                                className="absolute left-0 right-0 border-t border-white/5"
                                style={{ top: (hour - START_HOUR) * HOUR_HEIGHT }}
                            />
                        ))}

                        {/* Half-hour lines (lighter) */}
                        {HOURS.slice(0, -1).map((hour) => (
                            <div
                                key={`${hour}-30`}
                                className="absolute left-0 right-0 border-t border-white/[0.02]"
                                style={{ top: (hour - START_HOUR) * HOUR_HEIGHT + HOUR_HEIGHT / 2 }}
                            />
                        ))}

                        {/* Layer 1: Location Backgrounds */}
                        <div className="absolute inset-0 z-10">
                            {layer1Segments.map((segment) => (
                                <Layer1Block
                                    key={segment.id}
                                    segment={segment}
                                    isSelected={segment.id === selectedSegmentId}
                                    onClick={() => segment.type === 'location' && onSegmentClick(segment.id)}
                                />
                            ))}
                        </div>

                        {/* Droppable Slots (only visible during drag) */}
                        {timeSlots.map((slot) => (
                            <DroppableSlot
                                key={slot.id}
                                slotId={slot.id}
                                time={slot.time}
                                dayId={dayId}
                                isOccupied={isTimeOccupied(slot.time)}
                                layer1SegmentId={slot.layer1SegmentId}
                            />
                        ))}

                        {/* Layer 2: Placed Events */}
                        <div className="absolute inset-0 z-20 pointer-events-none">
                            {placedEvents.map((event) => (
                                <div key={event.id} className="pointer-events-auto">
                                    <PlacedEventCard
                                        event={event}
                                        onRemove={() => onRemoveEvent(event.id)}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
