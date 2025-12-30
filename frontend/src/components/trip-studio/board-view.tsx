"use client";

import * as React from "react";
import { useDroppable, useDraggable } from "@dnd-kit/core";
import { useTripStore, TripEvent } from "@/stores/trip-store";
import { cn } from "@/lib/utils";
import { DraggableMiniCard } from "./mini-card"; // Reuse for now, or create EventCard
import { Plus, Trash } from "@phosphor-icons/react";

// Time slots: 8 AM to 10 PM
const HOURS = Array.from({ length: 15 }, (_, i) => i + 8); // [8, 9, ..., 22]

function EventCard({ event, dayId }: { event: TripEvent; dayId: string }) {
    const removeEvent = useTripStore((state) => state.removeEvent);
    const [isHovered, setIsHovered] = React.useState(false);

    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: `event-${event.id}`,
        data: {
            type: 'event',
            event: event,
            sourceDayId: dayId,
        },
    });

    const style = transform
        ? {
            transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        }
        : undefined;

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        removeEvent(event.id, dayId);
    };

    return (
        <div 
            ref={setNodeRef}
            style={style}
            className={cn(
                "event-card p-3 border-l-4 border-brand-indigo rounded-r-md bg-canvas-elevated hover:bg-canvas-elevated/80 transition-colors duration-micro relative group cursor-move",
                isDragging && "opacity-50"
            )}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            {...listeners}
            {...attributes}
        >
            <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-text-primary truncate">{event.title}</div>
                    <div className="text-xs text-text-secondary mt-1">{event.startTime} - {event.endTime}</div>
                    {event.category && (
                        <div className="text-xs text-text-tertiary mt-1 capitalize">{event.category}</div>
                    )}
                </div>
                <button
                    onClick={handleDelete}
                    onPointerDown={(e) => e.stopPropagation()}
                    className={cn(
                        "shrink-0 p-1.5 rounded-md hover:bg-red-500/20 transition-all duration-micro",
                        "text-text-tertiary hover:text-red-400 cursor-pointer",
                        isHovered ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                    )}
                    title="Delete event"
                >
                    <Trash className="h-4 w-4" weight="bold" />
                </button>
            </div>
        </div>
    );
}

function TimeSlot({ hour, dayId, events }: { hour: number; dayId: string; events: TripEvent[] }) {
    const timeString = `${hour.toString().padStart(2, "0")}:00`;
    const slotId = `${dayId}-${timeString}`;

    const { setNodeRef, isOver } = useDroppable({
        id: slotId,
        data: { dayId, time: timeString },
    });

    // Find events starting in this hour (simplified)
    const hourEvents = events.filter(e => e.startTime.startsWith(timeString.split(":")[0]));

    return (
        <div ref={setNodeRef} className="relative flex min-h-[100px] border-b border-white/5 group">
            {/* Time Label */}
            <div className="w-16 shrink-0 border-r border-white/5 py-2 pr-3 text-right text-xs font-mono text-text-tertiary">
                {timeString}
            </div>

            {/* Content Area */}
            <div className={cn("flex-1 p-2 relative transition-colors duration-micro", isOver && "bg-brand-indigo/10")}>
                {/* Ghost Placeholder when dragging over */}
                {isOver && (
                    <div className="absolute inset-x-2 top-2 h-16 rounded-md border-2 border-dashed border-brand-indigo bg-brand-indigo/5 flex items-center justify-center">
                        <Plus className="h-4 w-4 text-brand-indigo animate-pulse" />
                    </div>
                )}

                {/* Rendered Events */}
                <div className="space-y-2 relative z-10">
                    {hourEvents.map(event => (
                        <EventCard key={event.id} event={event} dayId={dayId} />
                    ))}
                </div>
            </div>
        </div>
    );
}

export function BoardView() {
    const itinerary = useTripStore((state) => state.itinerary);
    const dayId = "day-1"; // Hardcoded for MVP
    const events = itinerary[dayId] || [];

    return (
        <div className="h-full overflow-y-auto bg-canvas-base scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
            <div className="sticky top-0 z-10 border-b border-white/5 bg-canvas-base/80 p-4 backdrop-blur-md">
                <h2 className="text-lg font-semibold text-text-primary">Day 1: Tokyo Arrival</h2>
                <div className="text-xs text-text-secondary">Friday, Oct 12</div>
            </div>

            <div className="pb-20">
                {HOURS.map((hour) => (
                    <TimeSlot key={hour} hour={hour} dayId={dayId} events={events} />
                ))}
            </div>
        </div>
    );
}
