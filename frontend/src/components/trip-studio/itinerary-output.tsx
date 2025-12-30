/**
 * Itinerary Agent Output Display
 * Renders structured itinerary from itinerary_agent with day-by-day view
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CalendarCheck,
    Airplane,
    Bed,
    MapPin,
    Clock,
    ForkKnife,
    Ticket,
    Sun,
    Moon,
    CaretDown,
    CaretUp,
    Sparkle,
    Check,
    Plus,
} from '@phosphor-icons/react';

// Itinerary Types (matching backend Pydantic schemas)
export interface ItineraryEvent {
    id: string;
    type: 'flight' | 'hotel_checkin' | 'hotel_checkout' | 'activity' | 'restaurant' | 'transport';
    title: string;
    time: string;
    endTime?: string;
    location?: string;
    description?: string;
    confirmed?: boolean;
    bookingRef?: string;
}

export interface ItineraryDay {
    date: string;
    dayNumber: number;
    title: string;
    events: ItineraryEvent[];
    summary?: string;
}

export interface GeneratedItinerary {
    id: string;
    destination: string;
    startDate: string;
    endDate: string;
    days: ItineraryDay[];
    totalDays: number;
    generatedAt: Date;
    confidence?: number; // AI confidence score
}

// Event Type Configuration
const eventTypeConfig: Record<string, {
    icon: React.ElementType;
    color: string;
    bg: string;
    label: string;
}> = {
    flight: { icon: Airplane, color: 'text-blue-400', bg: 'bg-blue-500/10', label: 'Flight' },
    hotel_checkin: { icon: Bed, color: 'text-purple-400', bg: 'bg-purple-500/10', label: 'Check-in' },
    hotel_checkout: { icon: Bed, color: 'text-purple-400', bg: 'bg-purple-500/10', label: 'Check-out' },
    activity: { icon: Ticket, color: 'text-emerald-400', bg: 'bg-emerald-500/10', label: 'Activity' },
    restaurant: { icon: ForkKnife, color: 'text-orange-400', bg: 'bg-orange-500/10', label: 'Dining' },
    transport: { icon: MapPin, color: 'text-cyan-400', bg: 'bg-cyan-500/10', label: 'Transport' },
};

/**
 * Single Day View
 */
interface DayViewProps {
    day: ItineraryDay;
    isExpanded?: boolean;
    onToggle?: () => void;
    isToday?: boolean;
}

function DayView({ day, isExpanded = false, onToggle, isToday }: DayViewProps) {
    return (
        <motion.div
            layout
            className={cn(
                "rounded-xl border overflow-hidden transition-all",
                isToday ? "border-brand-indigo/50 ring-2 ring-brand-indigo/20" : "border-white/10",
                "bg-canvas-elevated"
            )}
        >
            {/* Day Header */}
            <button
                onClick={onToggle}
                className="w-full flex items-center gap-4 p-4 hover:bg-white/5 transition-colors"
            >
                {/* Day Number */}
                <div className={cn(
                    "h-12 w-12 rounded-xl flex flex-col items-center justify-center flex-shrink-0",
                    isToday ? "bg-brand-indigo text-white" : "bg-canvas-surface text-text-primary"
                )}>
                    <span className="text-lg font-bold">{day.dayNumber}</span>
                    <span className="text-[10px] uppercase tracking-wider opacity-80">Day</span>
                </div>

                <div className="flex-1 text-left">
                    <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-text-primary">{day.title}</h3>
                        {isToday && (
                            <span className="px-2 py-0.5 rounded-full bg-brand-indigo/20 text-brand-indigo text-xs font-medium">
                                Today
                            </span>
                        )}
                    </div>
                    <p className="text-sm text-text-secondary">{day.date}</p>
                </div>

                <div className="flex items-center gap-3">
                    <span className="text-xs text-text-tertiary">{day.events.length} events</span>
                    {isExpanded ? (
                        <CaretUp className="h-5 w-5 text-text-tertiary" />
                    ) : (
                        <CaretDown className="h-5 w-5 text-text-tertiary" />
                    )}
                </div>
            </button>

            {/* Events */}
            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="px-4 pb-4 space-y-2">
                            {/* Summary */}
                            {day.summary && (
                                <p className="text-sm text-text-secondary italic pb-2 border-b border-white/5">
                                    {day.summary}
                                </p>
                            )}

                            {/* Timeline */}
                            {day.events.map((event, index) => {
                                const config = eventTypeConfig[event.type] || eventTypeConfig.activity;
                                const Icon = config.icon;

                                return (
                                    <div key={event.id} className="flex gap-3">
                                        {/* Time */}
                                        <div className="w-16 text-right flex-shrink-0">
                                            <span className="text-sm font-mono text-text-secondary">{event.time}</span>
                                        </div>

                                        {/* Icon */}
                                        <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0", config.bg)}>
                                            <Icon className={cn("h-4 w-4", config.color)} weight="fill" />
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 min-w-0 py-1">
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium text-text-primary truncate">{event.title}</span>
                                                {event.confirmed && (
                                                    <Check className="h-3.5 w-3.5 text-emerald-400" weight="bold" />
                                                )}
                                            </div>
                                            {event.location && (
                                                <p className="text-xs text-text-tertiary truncate">{event.location}</p>
                                            )}
                                        </div>

                                        {/* Duration */}
                                        {event.endTime && (
                                            <span className="text-xs text-text-tertiary self-center">
                                                until {event.endTime}
                                            </span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

/**
 * Itinerary Output Panel
 */
interface ItineraryOutputProps {
    itinerary: GeneratedItinerary;
    currentDayIndex?: number;
    onAddEvent?: (dayIndex: number) => void;
    onEditEvent?: (dayIndex: number, eventId: string) => void;
    className?: string;
}

export function ItineraryOutput({
    itinerary,
    currentDayIndex = 0,
    onAddEvent,
    onEditEvent,
    className,
}: ItineraryOutputProps) {
    const [expandedDays, setExpandedDays] = React.useState<Set<number>>(new Set([currentDayIndex]));
    const tripSelections = React.useMemo(() => {
        if (typeof window === 'undefined') return {} as any;
        try {
            const match = window.location.pathname.match(/\/trip\/([^/?#]+)/);
            const tripId = match?.[1];
            if (!tripId) return {} as any;
            const raw = window.sessionStorage.getItem(`trip-${tripId}`);
            return raw ? JSON.parse(raw) : {} as any;
        } catch { return {} as any; }
    }, []);

    // Try to derive selected trip days from sessionStorage using URL /trip/{id}
    const derivedSelectedDays = React.useMemo(() => {
        if (typeof window === 'undefined') return 0;
        try {
            const match = window.location.pathname.match(/\/trip\/([^/?#]+)/);
            const tripId = match?.[1];
            if (!tripId) return 0;
            const raw = window.sessionStorage.getItem(`trip-${tripId}`);
            if (!raw) return 0;
            const data = JSON.parse(raw);
            const start = data?.dateRange?.start || data?.startDate;
            const end = data?.dateRange?.end || data?.endDate;
            if (!start || !end) return 0;
            const s = new Date(start).getTime();
            const e = new Date(end).getTime();
            const diffDays = Math.ceil((e - s) / (1000 * 60 * 60 * 24));
            return diffDays > 0 ? diffDays : 0;
        } catch {
            return 0;
        }
    }, []);

    const displayedTotalDays = React.useMemo(() => {
        const explicit = Array.isArray(itinerary.days) ? itinerary.days.length : itinerary.totalDays;
        return derivedSelectedDays || explicit || 0;
    }, [itinerary.days, itinerary.totalDays, derivedSelectedDays]);

    // Build days to render to match the selected length, padding with placeholders if needed
    const renderDays: ItineraryDay[] = React.useMemo(() => {
        const baseDays = Array.isArray(itinerary.days) ? itinerary.days : [];
        const need = displayedTotalDays;
        if (baseDays.length >= need || need === 0) return baseDays;

        // Try to compute dates from startDate if available
        let startISO: string | undefined;
        if (typeof window !== 'undefined') {
            try {
                const match = window.location.pathname.match(/\/trip\/([^/?#]+)/);
                const tripId = match?.[1];
                if (tripId) {
                    const raw = window.sessionStorage.getItem(`trip-${tripId}`);
                    if (raw) {
                        const data = JSON.parse(raw);
                        startISO = data?.dateRange?.start || data?.startDate;
                    }
                }
            } catch {
                // ignore
            }
        }

        const placeholders: ItineraryDay[] = [];
        const startDateObj = startISO ? new Date(startISO) : undefined;
        for (let i = baseDays.length; i < need; i++) {
            const dayNumber = i + 1;
            let dateStr = `Day ${dayNumber}`;
            if (startDateObj) {
                const d = new Date(startDateObj);
                d.setDate(startDateObj.getDate() + i);
                dateStr = d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
            }
            placeholders.push({
                date: dateStr,
                dayNumber,
                title: `Plan for Day ${dayNumber}`,
                events: [],
                summary: 'No events yet. Use the planner to add activities.',
            });
        }
        // If base days start from dayNumber 1..N but fewer than need, ensure numbering is contiguous
        const normalizedBase = baseDays.map((d, idx) => ({ ...d, dayNumber: idx + 1 }));
        return [...normalizedBase, ...placeholders];
    }, [itinerary.days, displayedTotalDays]);

    const toggleDay = (dayNumber: number) => {
        setExpandedDays(prev => {
            const next = new Set(prev);
            if (next.has(dayNumber)) {
                next.delete(dayNumber);
            } else {
                next.add(dayNumber);
            }
            return next;
        });
    };

    return (
        <div className={cn("space-y-4", className)}>
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Sparkle className="h-5 w-5 text-brand-indigo" weight="fill" />
                    <h2 className="font-semibold text-text-primary">AI-Generated Itinerary</h2>
                </div>
                <div className="flex items-center gap-2 text-xs text-text-tertiary">
                    <Clock className="h-3.5 w-3.5" />
                    Generated {formatTimeAgo(itinerary.generatedAt)}
                    {itinerary.confidence && (
                        <span className="ml-2 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400">
                            {Math.round(itinerary.confidence * 100)}% confidence
                        </span>
                    )}
                </div>
            </div>

            {/* Trip Summary */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-brand-indigo/10 to-brand-rose/5 border border-brand-indigo/20">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="font-semibold text-text-primary">{itinerary.destination}</h3>
                        <p className="text-sm text-text-secondary">
                            {itinerary.startDate} — {itinerary.endDate} • {displayedTotalDays} days
                        </p>
                    </div>
                    <div className="flex items-center gap-1 text-brand-indigo">
                        <CalendarCheck className="h-5 w-5" weight="fill" />
                    </div>
                </div>
                {(tripSelections?.flights || tripSelections?.hotelsByCity) && (
                    <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                        {tripSelections?.flights && (
                            <div className="rounded-lg border border-white/10 p-3">
                                <div className="flex items-center gap-2 mb-2">
                                    <Airplane className="h-4 w-4 text-brand-indigo" weight="fill" />
                                    <span className="text-sm font-medium text-text-primary">Flights</span>
                                </div>
                                <div className="space-y-1 text-xs">
                                    {tripSelections.flights.outbound && (
                                        <div className="flex justify-between">
                                            <span className="text-text-secondary">Outbound</span>
                                            <span className="text-text-primary">
                                                {tripSelections.flights.outbound.airline} • {tripSelections.flights.outbound.flightNumber}
                                            </span>
                                        </div>
                                    )}
                                    {tripSelections.flights.return && (
                                        <div className="flex justify-between">
                                            <span className="text-text-secondary">Return</span>
                                            <span className="text-text-primary">
                                                {tripSelections.flights.return.airline} • {tripSelections.flights.return.flightNumber}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                        {tripSelections?.hotelsByCity && (
                            <div className="rounded-lg border border-white/10 p-3">
                                <div className="flex items-center gap-2 mb-2">
                                    <Bed className="h-4 w-4 text-brand-indigo" weight="fill" />
                                    <span className="text-sm font-medium text-text-primary">Hotels</span>
                                </div>
                                <div className="space-y-2 text-xs">
                                    {Object.keys(tripSelections.hotelsByCity).map((city: string) => {
                                        const selections = tripSelections.hotelsByCity[city] as Array<{
                                            hotelId: string;
                                            hotelName?: string;
                                            start?: string;
                                            end?: string;
                                            nights?: number;
                                            roomId?: string;
                                            roomName?: string;
                                            pricePerNight?: number;
                                            totalCost?: number;
                                        }>;
                                        return (
                                            <div key={city}>
                                                <div className="flex items-center justify-between">
                                                    <span className="text-text-secondary">{city}</span>
                                                    <span className="text-text-primary">{selections.length} selected</span>
                                                </div>
                                                <div className="mt-1 space-y-1">
                                                    {selections.map((sel) => (
                                                        <div key={`${city}-${sel.hotelId}-${sel.roomId || ''}`} className="flex items-center justify-between">
                                                            <span className="text-text-primary">
                                                                {sel.hotelName || sel.hotelId}
                                                                {sel.roomName ? ` • ${sel.roomName}` : ''}
                                                            </span>
                                                            <span className="text-text-tertiary">
                                                                {formatIso(sel.start)} — {formatIso(sel.end)}
                                                                {typeof sel.nights === 'number' && sel.nights > 0 ? ` • ${sel.nights} night${sel.nights > 1 ? 's' : ''}` : ''}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Days */}
            <div className="space-y-3">
                {renderDays.map((day) => (
                    <DayView
                        key={day.dayNumber}
                        day={day}
                        isExpanded={expandedDays.has(day.dayNumber)}
                        onToggle={() => toggleDay(day.dayNumber)}
                        isToday={day.dayNumber === currentDayIndex + 1}
                    />
                ))}
            </div>

            {/* Footer */}
            <div className="text-xs text-text-tertiary text-center pt-2 border-t border-white/5">
                Powered by itinerary_agent • Drag events to customize
            </div>
        </div>
    );
}

/**
 * Helper: Format time ago
 */
function formatTimeAgo(date: Date): string {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);

    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
}

// Helper: format ISO date string to readable label
function formatIso(iso?: string): string {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * Mock itinerary from itinerary_agent
 */
export const mockGeneratedItinerary: GeneratedItinerary = {
    id: 'itin-1',
    destination: 'Tokyo, Japan',
    startDate: 'Dec 17, 2024',
    endDate: 'Dec 23, 2024',
    totalDays: 3,
    generatedAt: new Date(Date.now() - 30 * 60000),
    confidence: 0.94,
    days: [
        {
            date: 'Tuesday, Dec 17',
            dayNumber: 1,
            title: 'Arrival Day',
            summary: 'Arrive in Tokyo, settle into your hotel, and explore the local area.',
            events: [
                { id: 'e1', type: 'flight', title: 'Arrive at Narita Airport', time: '18:45', confirmed: true, bookingRef: 'SQ11' },
                { id: 'e2', type: 'transport', title: 'Narita Express to Shinjuku', time: '19:30', endTime: '21:00' },
                { id: 'e3', type: 'hotel_checkin', title: 'Park Hyatt Tokyo Check-in', time: '21:15', confirmed: true },
            ],
        },
        {
            date: 'Wednesday, Dec 18',
            dayNumber: 2,
            title: 'Culture & Art',
            summary: 'Explore traditional Tokyo and cutting-edge digital art.',
            events: [
                { id: 'e4', type: 'activity', title: 'Senso-ji Temple', time: '09:00', endTime: '11:00', location: 'Asakusa' },
                { id: 'e5', type: 'restaurant', title: 'Lunch at Nakamise', time: '11:30', endTime: '12:30' },
                { id: 'e6', type: 'activity', title: 'TeamLab Borderless', time: '14:00', endTime: '17:00', confirmed: true },
                { id: 'e7', type: 'restaurant', title: 'Dinner in Odaiba', time: '18:00', location: 'DiverCity Tokyo' },
            ],
        },
        {
            date: 'Thursday, Dec 19',
            dayNumber: 3,
            title: 'Food & Markets',
            summary: 'Discover Tokyo\'s incredible food scene.',
            events: [
                { id: 'e8', type: 'activity', title: 'Tsukiji Outer Market', time: '07:00', endTime: '10:00' },
                { id: 'e9', type: 'activity', title: 'Ginza Shopping', time: '11:00', endTime: '14:00' },
                { id: 'e10', type: 'restaurant', title: 'Sushi Jiro', time: '19:30', confirmed: true, bookingRef: 'SJ-891234' },
            ],
        },
    ],
};
