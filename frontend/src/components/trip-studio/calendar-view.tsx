"use client";

import * as React from "react";
import { useDroppable, useDraggable } from "@dnd-kit/core";
import { useTripStore, TripEvent } from "@/stores/trip-store";
import { cn } from "@/lib/utils";
import { 
    Plus, 
    Trash, 
    CaretLeft, 
    CaretRight,
    Bed,
    Airplane,
    ForkKnife,
    Ticket,
    Train,
} from "@phosphor-icons/react";

type ViewMode = "day" | "week" | "month";

const categoryIcons = {
    lodging: Bed,
    flight: Airplane,
    food: ForkKnife,
    activity: Ticket,
    transit: Train,
};

// Time slots: 8 AM to 10 PM
const HOURS = Array.from({ length: 15 }, (_, i) => i + 8); // [8, 9, ..., 22]

interface EventCardProps {
    event: TripEvent;
    dayId: string;
    compact?: boolean;
}

function EventCard({ event, dayId, compact = false }: EventCardProps) {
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

    const Icon = categoryIcons[event.category];

    if (compact) {
        return (
            <div
                ref={setNodeRef}
                style={style}
                className={cn(
                    "flex items-center gap-1 px-2 py-1 text-xs rounded border-l-2 border-brand-indigo bg-canvas-elevated cursor-move",
                    isDragging && "opacity-50"
                )}
                {...listeners}
                {...attributes}
            >
                <Icon className="h-3 w-3 text-brand-indigo shrink-0" weight="fill" />
                <span className="truncate text-text-primary">{event.title}</span>
            </div>
        );
    }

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
                    <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-brand-indigo shrink-0" weight="fill" />
                        <div className="text-sm font-medium text-text-primary truncate">{event.title}</div>
                    </div>
                    <div className="text-xs text-text-secondary mt-1">{event.startTime} - {event.endTime}</div>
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

interface TimeSlotProps {
    hour: number;
    dayId: string;
    events: TripEvent[];
}

function TimeSlot({ hour, dayId, events }: TimeSlotProps) {
    const timeString = `${hour.toString().padStart(2, "0")}:00`;
    const slotId = `${dayId}-${timeString}`;

    const { setNodeRef, isOver } = useDroppable({
        id: slotId,
        data: { dayId, time: timeString },
    });

    const hourEvents = events.filter(e => e.startTime.startsWith(timeString.split(":")[0]));

    return (
        <div ref={setNodeRef} className="relative flex min-h-[100px] border-b border-white/5 group">
            <div className="w-16 shrink-0 border-r border-white/5 py-2 pr-3 text-right text-xs font-mono text-text-tertiary">
                {timeString}
            </div>
            <div className={cn("flex-1 p-2 relative transition-colors duration-micro", isOver && "bg-brand-indigo/10")}>
                {isOver && (
                    <div className="absolute inset-x-2 top-2 h-16 rounded-md border-2 border-dashed border-brand-indigo bg-brand-indigo/5 flex items-center justify-center">
                        <Plus className="h-4 w-4 text-brand-indigo animate-pulse" />
                    </div>
                )}
                <div className="space-y-2 relative z-10">
                    {hourEvents.map(event => (
                        <EventCard key={event.id} event={event} dayId={dayId} />
                    ))}
                </div>
            </div>
        </div>
    );
}

interface DayViewProps {
    date: Date;
    dayId: string;
    events: TripEvent[];
}

function DayView({ date, dayId, events }: DayViewProps) {
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    
    return (
        <div className="h-full overflow-y-auto bg-canvas-base scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
            <div className="sticky top-0 z-10 border-b border-white/5 bg-canvas-base/80 p-4 backdrop-blur-md">
                <h2 className="text-lg font-semibold text-text-primary">
                    {dayNames[date.getDay()]}, {monthNames[date.getMonth()]} {date.getDate()}
                </h2>
                <div className="text-xs text-text-secondary">{date.getFullYear()}</div>
            </div>
            <div className="pb-20">
                {HOURS.map((hour) => (
                    <TimeSlot key={hour} hour={hour} dayId={dayId} events={events} />
                ))}
            </div>
        </div>
    );
}

interface WeekViewProps {
    startDate: Date;
    events: Record<string, TripEvent[]>;
    onDateClick: (date: Date) => void;
}

function WeekView({ startDate, events, onDateClick }: WeekViewProps) {
    const weekDays = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        return date;
    });

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    // Helper to get dayId from date
    const getDayIdFromDate = (date: Date): string => {
        const dateString = date.toISOString().split('T')[0];
        // Check if this date exists in events
        if (events[dateString]) {
            return dateString;
        }
        // Also check for legacy day-X format
        const legacyDayId = `day-${date.getDate()}`;
        if (events[legacyDayId]) {
            return legacyDayId;
        }
        return dateString;
    };

    return (
        <div className="h-full overflow-auto bg-canvas-base scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
            <div className="min-w-[800px]">
                {/* Header */}
                <div className="sticky top-0 z-20 bg-canvas-base/80 backdrop-blur-md border-b border-white/5">
                    <div className="flex">
                        <div className="w-16 shrink-0 border-r border-white/5" />
                        {weekDays.map((date, idx) => {
                            const dayId = getDayIdFromDate(date);
                            const dayEvents = events[dayId] || [];
                            const isToday = date.toDateString() === new Date().toDateString();
                            
                            return (
                                <button
                                    key={idx}
                                    onClick={() => onDateClick(date)}
                                    className="flex-1 p-2 border-r border-white/5 last:border-r-0 hover:bg-white/5 transition-colors cursor-pointer"
                                    title="Click to view day details"
                                >
                                    <div className={cn(
                                        "text-center",
                                        isToday && "text-brand-indigo"
                                    )}>
                                        <div className="text-xs font-medium text-text-secondary">{dayNames[date.getDay()]}</div>
                                        <div className={cn(
                                            "text-lg font-semibold mt-1",
                                            isToday ? "text-brand-indigo" : "text-text-primary"
                                        )}>
                                            {date.getDate()}
                                        </div>
                                        {dayEvents.length > 0 && (
                                            <div className="flex justify-center gap-0.5 mt-1">
                                                {Array.from(new Set(dayEvents.map(e => e.category))).slice(0, 3).map((category, i) => {
                                                    const Icon = categoryIcons[category];
                                                    return <Icon key={i} className="h-3 w-3 text-brand-indigo" weight="fill" />;
                                                })}
                                            </div>
                                        )}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Time Grid */}
                <div className="pb-20">
                    {HOURS.map((hour) => {
                        const timeString = `${hour.toString().padStart(2, "0")}:00`;
                        
                        return (
                            <div key={hour} className="flex min-h-[80px] border-b border-white/5">
                                <div className="w-16 shrink-0 border-r border-white/5 py-2 pr-3 text-right text-xs font-mono text-text-tertiary">
                                    {timeString}
                                </div>
                                {weekDays.map((date, idx) => {
                                    const dayId = getDayIdFromDate(date);
                                    const dayEvents = events[dayId] || [];
                                    const hourEvents = dayEvents.filter(e => 
                                        e.startTime.startsWith(timeString.split(":")[0])
                                    );
                                    const slotId = `${dayId}-${timeString}`;

                                    return (
                                        <DroppableCell 
                                            key={idx} 
                                            slotId={slotId}
                                            dayId={dayId}
                                            time={timeString}
                                            events={hourEvents}
                                        />
                                    );
                                })}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

interface DroppableCellProps {
    slotId: string;
    dayId: string;
    time: string;
    events: TripEvent[];
}

function DroppableCell({ slotId, dayId, time, events }: DroppableCellProps) {
    const { setNodeRef, isOver } = useDroppable({
        id: slotId,
        data: { dayId, time },
    });

    return (
        <div 
            ref={setNodeRef}
            className={cn(
                "flex-1 p-1 border-r border-white/5 last:border-r-0 relative transition-colors duration-micro",
                isOver && "bg-brand-indigo/10"
            )}
        >
            {isOver && (
                <div className="absolute inset-1 rounded border border-dashed border-brand-indigo bg-brand-indigo/5 flex items-center justify-center">
                    <Plus className="h-3 w-3 text-brand-indigo animate-pulse" />
                </div>
            )}
            <div className="space-y-1 relative z-10">
                {events.map(event => (
                    <EventCard key={event.id} event={event} dayId={dayId} compact />
                ))}
            </div>
        </div>
    );
}

interface MonthViewProps {
    currentDate: Date;
    events: Record<string, TripEvent[]>;
    onDateClick: (date: Date) => void;
}

function MonthView({ currentDate, events, onDateClick }: MonthViewProps) {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    const calendarDays: (number | null)[] = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
        calendarDays.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
        calendarDays.push(day);
    }

    return (
        <div className="h-full overflow-auto bg-canvas-base p-4">
            <div className="max-w-6xl mx-auto">
                <div className="text-2xl font-bold text-text-primary mb-6 text-center">
                    {monthNames[month]} {year}
                </div>

                {/* Day headers */}
                <div className="grid grid-cols-7 gap-2 mb-2">
                    {dayNames.map((day) => (
                        <div key={day} className="text-center text-sm font-medium text-text-secondary py-2">
                            {day}
                        </div>
                    ))}
                </div>

                {/* Calendar grid */}
                <div className="grid grid-cols-7 gap-2">
                    {calendarDays.map((day, idx) => {
                        if (day === null) {
                            return <div key={`empty-${idx}`} className="min-h-[100px]" />;
                        }

                        const dayDate = new Date(year, month, day);
                        const dateString = dayDate.toISOString().split('T')[0];
                        // Use date-based dayId
                        const dayId = dateString;
                        const dayEvents = events[dayId] || events[`day-${day}`] || [];
                        const isToday = dayDate.toDateString() === new Date().toDateString();

                        return (
                            <MonthDayCell
                                key={day}
                                day={day}
                                dayId={dayId}
                                events={dayEvents}
                                isToday={isToday}
                                date={dayDate}
                                onDateClick={onDateClick}
                            />
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

interface MonthDayCellProps {
    day: number;
    dayId: string;
    events: TripEvent[];
    isToday: boolean;
    date: Date;
    onDateClick: (date: Date) => void;
}

function MonthDayCell({ day, dayId, events, isToday, date, onDateClick }: MonthDayCellProps) {
    const { setNodeRef, isOver } = useDroppable({
        id: `${dayId}-allday`,
        data: { dayId, time: "10:00" }, // Default drop time
    });

    const eventsByCategory = events.reduce((acc, event) => {
        acc[event.category] = (acc[event.category] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const handleClick = (e: React.MouseEvent) => {
        // Only open day view if not dropping an item
        if (!isOver) {
            onDateClick(date);
        }
    };

    return (
        <div
            ref={setNodeRef}
            onClick={handleClick}
            className={cn(
                "min-h-[100px] p-2 rounded-lg border transition-all duration-micro",
                isOver ? "border-brand-indigo bg-brand-indigo/10" : "border-white/10 bg-canvas-elevated",
                "hover:border-white/20 cursor-pointer"
            )}
            title="Click to view day details"
        >
            <div className={cn(
                "text-sm font-semibold mb-2",
                isToday ? "text-brand-indigo" : "text-text-primary"
            )}>
                {day}
            </div>
            
            {events.length > 0 && (
                <div className="space-y-1">
                    {/* Show first 2 events */}
                    {events.slice(0, 2).map((event) => {
                        const Icon = categoryIcons[event.category];
                        return (
                            <div
                                key={event.id}
                                className="flex items-center gap-1 text-xs text-text-secondary truncate"
                            >
                                <Icon className="h-3 w-3 text-brand-indigo shrink-0" weight="fill" />
                                <span className="truncate">{event.title}</span>
                            </div>
                        );
                    })}
                    
                    {/* Show count if more events */}
                    {events.length > 2 && (
                        <div className="text-xs text-text-tertiary">
                            +{events.length - 2} more
                        </div>
                    )}
                </div>
            )}

            {/* Category indicators at bottom */}
            {events.length > 0 && (
                <div className="flex gap-1 mt-2 pt-2 border-t border-white/5">
                    {Object.entries(eventsByCategory).map(([category, count]) => {
                        const Icon = categoryIcons[category as keyof typeof categoryIcons];
                        return (
                            <div key={category} className="flex items-center gap-0.5">
                                <Icon className="h-3 w-3 text-brand-indigo" weight="fill" />
                                <span className="text-[10px] text-text-tertiary">{count}</span>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export function CalendarView() {
    const itinerary = useTripStore((state) => state.itinerary);
    const [viewMode, setViewMode] = React.useState<ViewMode>("week");
    const [currentDate, setCurrentDate] = React.useState(new Date());

    const navigatePrevious = () => {
        const newDate = new Date(currentDate);
        switch (viewMode) {
            case "day":
                newDate.setDate(currentDate.getDate() - 1);
                break;
            case "week":
                newDate.setDate(currentDate.getDate() - 7);
                break;
            case "month":
                newDate.setMonth(currentDate.getMonth() - 1);
                break;
        }
        setCurrentDate(newDate);
    };

    const navigateNext = () => {
        const newDate = new Date(currentDate);
        switch (viewMode) {
            case "day":
                newDate.setDate(currentDate.getDate() + 1);
                break;
            case "week":
                newDate.setDate(currentDate.getDate() + 7);
                break;
            case "month":
                newDate.setMonth(currentDate.getMonth() + 1);
                break;
        }
        setCurrentDate(newDate);
    };

    const goToToday = () => {
        setCurrentDate(new Date());
    };

    const getWeekStart = (date: Date) => {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day;
        return new Date(d.setDate(diff));
    };

    const openDayView = (date: Date) => {
        setCurrentDate(date);
        setViewMode("day");
    };

    // Convert date to dayId format (e.g., "2025-10-12" or find matching day in itinerary)
    const getDayIdForDate = (date: Date): string => {
        const dateString = date.toISOString().split('T')[0];
        
        // First, try to find a day with matching date
        const matchingDay = Object.keys(itinerary).find(dayId => {
            // If dayId is already in date format
            if (dayId.match(/^\d{4}-\d{2}-\d{2}$/)) {
                return dayId === dateString;
            }
            return false;
        });
        
        if (matchingDay) {
            return matchingDay;
        }
        
        // Otherwise, use the date string itself as the dayId
        return dateString;
    };

    const getCurrentDayId = () => getDayIdForDate(currentDate);
    const getCurrentEvents = () => itinerary[getCurrentDayId()] || [];

    return (
        <div className="h-full flex flex-col bg-canvas-base">
            {/* Toolbar */}
            <div className="flex items-center justify-between border-b border-white/5 bg-canvas-base px-4 py-3">
                <div className="flex items-center gap-2">
                    <button
                        onClick={navigatePrevious}
                        className="p-2 rounded-lg hover:bg-white/5 text-text-primary transition-colors"
                        title="Previous"
                    >
                        <CaretLeft className="h-5 w-5" weight="bold" />
                    </button>
                    <button
                        onClick={navigateNext}
                        className="p-2 rounded-lg hover:bg-white/5 text-text-primary transition-colors"
                        title="Next"
                    >
                        <CaretRight className="h-5 w-5" weight="bold" />
                    </button>
                    <button
                        onClick={goToToday}
                        className="px-3 py-1.5 text-sm rounded-lg hover:bg-white/5 text-text-primary transition-colors"
                    >
                        Today
                    </button>
                </div>

                {/* View Mode Selector */}
                <div className="flex items-center gap-1 bg-canvas-elevated rounded-lg p-1">
                    <button
                        onClick={() => setViewMode("day")}
                        className={cn(
                            "px-3 py-1.5 text-sm font-medium rounded-md transition-all",
                            viewMode === "day"
                                ? "bg-brand-indigo text-white shadow-sm"
                                : "text-text-secondary hover:text-white"
                        )}
                    >
                        Day
                    </button>
                    <button
                        onClick={() => setViewMode("week")}
                        className={cn(
                            "px-3 py-1.5 text-sm font-medium rounded-md transition-all",
                            viewMode === "week"
                                ? "bg-brand-indigo text-white shadow-sm"
                                : "text-text-secondary hover:text-white"
                        )}
                    >
                        Week
                    </button>
                    <button
                        onClick={() => setViewMode("month")}
                        className={cn(
                            "px-3 py-1.5 text-sm font-medium rounded-md transition-all",
                            viewMode === "month"
                                ? "bg-brand-indigo text-white shadow-sm"
                                : "text-text-secondary hover:text-white"
                        )}
                    >
                        Month
                    </button>
                </div>
            </div>

            {/* Calendar Content */}
            <div className="flex-1 overflow-hidden">
                {viewMode === "day" && (
                    <DayView 
                        date={currentDate} 
                        dayId={getCurrentDayId()} 
                        events={getCurrentEvents()} 
                    />
                )}
                {viewMode === "week" && (
                    <WeekView 
                        startDate={getWeekStart(currentDate)} 
                        events={itinerary}
                        onDateClick={openDayView}
                    />
                )}
                {viewMode === "month" && (
                    <MonthView 
                        currentDate={currentDate} 
                        events={itinerary}
                        onDateClick={openDayView}
                    />
                )}
            </div>
        </div>
    );
}
