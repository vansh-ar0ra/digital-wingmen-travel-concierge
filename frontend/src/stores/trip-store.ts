import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MiniCardProps } from "@/components/trip-studio/mini-card";
import {
    exportCalendarJSON,
    importCalendarJSON,
    saveToLocalStorage,
    loadFromLocalStorage
} from "@/lib/calendar-data";
import type {
    Trip,
    Layer1Segment,
    LocationSegment,
    CommuteSegment,
    PlacedEvent,
    TransportMode
} from "@/types/calendar.types";
import { PRE_INITIALIZED_DAYS, TRIP_METADATA } from "@/data/itinerary-mock-data";

export interface TripEvent extends MiniCardProps {
    startTime: string; // ISO time "14:00"
    endTime: string;   // ISO time "15:00"
    dayId: string;     // "2025-05-12"
}

// Helper: Add minutes to time string
const addMinutesToTime = (time: string, minutes: number): string => {
    const [hours, mins] = time.split(':').map(Number);
    const totalMinutes = hours * 60 + mins + minutes;
    const newHours = Math.floor(totalMinutes / 60) % 24;
    const newMins = totalMinutes % 60;
    return `${String(newHours).padStart(2, '0')}:${String(newMins).padStart(2, '0')}`;
};

// Helper: Calculate minutes between two times
const minutesBetween = (start: string, end: string): number => {
    const [startH, startM] = start.split(':').map(Number);
    const [endH, endM] = end.split(':').map(Number);
    return (endH * 60 + endM) - (startH * 60 + startM);
};

// Build initial layer1Segments from pre-initialized data
const buildInitialLayer1Segments = (): Record<string, Layer1Segment[]> => {
    const result: Record<string, Layer1Segment[]> = {};
    for (const [dayId, dayData] of Object.entries(PRE_INITIALIZED_DAYS)) {
        result[dayId] = dayData.layer1Segments;
    }
    return result;
};

// Build initial placedEvents from pre-initialized data
const buildInitialPlacedEvents = (): Record<string, PlacedEvent[]> => {
    const result: Record<string, PlacedEvent[]> = {};
    for (const [dayId, dayData] of Object.entries(PRE_INITIALIZED_DAYS)) {
        result[dayId] = dayData.placedEvents;
    }
    return result;
};

interface TripState {
    // Itinerary Data
    // Key: dayId ("day-1"), Value: Array of events
    itinerary: Record<string, TripEvent[]>;

    // Trip Metadata
    tripMetadata: Partial<Trip>;

    // Itinerary Canvas State
    layer1Segments: Record<string, Layer1Segment[]>;  // Key: dayId
    placedEvents: Record<string, PlacedEvent[]>;      // Key: dayId
    lastClearedEvents: Record<string, PlacedEvent[]>; // Key: dayId (for undo)
    lastClearedLayer1Segments: Record<string, Layer1Segment[]>; // Key: dayId (for undo)
    selectedLayer1Id: string | null;
    currentDayIndex: number; // 0-indexed, for Day Deck navigation

    // Actions
    addEvent: (event: TripEvent) => void;
    removeEvent: (eventId: string, dayId: string) => void;
    moveEvent: (eventId: string, sourceDayId: string, targetDayId: string, newStartTime: string, newEndTime: string) => void;
    updateEventTime: (eventId: string, dayId: string, newStartTime: string, newEndTime: string) => void;

    // Itinerary Canvas Actions
    initializeDayWithHotel: (dayId: string, hotelName: string, hotelColor: string) => void;
    updateHotelDetails: (dayId: string, hotelName: string) => void;
    addLocation: (dayId: string, location: Omit<LocationSegment, 'id' | 'type'>, commuteDuration: number) => void;
    updateCommute: (dayId: string, commuteId: string, mode: TransportMode, newDuration: number) => void;
    setSelectedLayer1: (segmentId: string | null) => void;
    addPlacedEvent: (dayId: string, event: PlacedEvent) => void;
    removePlacedEvent: (dayId: string, eventId: string) => void;
    updatePlacedEvent: (dayId: string, eventId: string, updates: Partial<PlacedEvent>) => void;
    clearDayEvents: (dayId: string) => void;
    undoClearDayEvents: (dayId: string) => void;
    setCurrentDayIndex: (index: number) => void;

    // Data Management
    exportToJSON: () => string;
    importFromJSON: (jsonString: string) => void;
    clearAllData: () => void;
    updateTripMetadata: (metadata: Partial<Trip>) => void;
}

export const useTripStore = create<TripState>((set, get) => ({
    itinerary: {
        "day-1": [], // Empty start
    },

    // Initialize with metadata from demo
    tripMetadata: {
        id: "trip-switzerland-2026",
        title: "Switzerland Schengen Visa Trip",
        destination: "Switzerland",
        createdAt: new Date().toISOString(),
        startDate: TRIP_METADATA.startDate,
        endDate: TRIP_METADATA.endDate,
    },

    // Itinerary Canvas Initial State - Pre-loaded with demo data
    layer1Segments: buildInitialLayer1Segments(),
    placedEvents: buildInitialPlacedEvents(),
    lastClearedEvents: {},
    lastClearedLayer1Segments: {},
    selectedLayer1Id: null,
    currentDayIndex: 0,

    addEvent: (event) =>
        set((state) => {
            const dayEvents = state.itinerary[event.dayId] || [];
            return {
                itinerary: {
                    ...state.itinerary,
                    [event.dayId]: [...dayEvents, event].sort((a, b) =>
                        a.startTime.localeCompare(b.startTime)
                    ),
                },
            };
        }),

    removeEvent: (eventId, dayId) =>
        set((state) => ({
            itinerary: {
                ...state.itinerary,
                [dayId]: state.itinerary[dayId].filter((e) => e.id !== eventId),
            },
        })),

    moveEvent: (eventId, sourceDayId, targetDayId, newStartTime, newEndTime) =>
        set((state) => {
            // Find the event in the source day
            const sourceEvents = state.itinerary[sourceDayId] || [];
            const eventToMove = sourceEvents.find((e) => e.id === eventId);

            if (!eventToMove) return state;

            // Remove from source day
            const updatedSourceEvents = sourceEvents.filter((e) => e.id !== eventId);

            // Add to target day with new times
            const targetEvents = state.itinerary[targetDayId] || [];
            const movedEvent = {
                ...eventToMove,
                startTime: newStartTime,
                endTime: newEndTime,
                dayId: targetDayId,
            };

            return {
                itinerary: {
                    ...state.itinerary,
                    [sourceDayId]: updatedSourceEvents,
                    [targetDayId]: [...targetEvents, movedEvent].sort((a, b) =>
                        a.startTime.localeCompare(b.startTime)
                    ),
                },
            };
        }),

    updateEventTime: (eventId, dayId, newStartTime, newEndTime) =>
        set((state) => {
            const dayEvents = state.itinerary[dayId] || [];
            const updatedEvents = dayEvents.map((event) =>
                event.id === eventId
                    ? { ...event, startTime: newStartTime, endTime: newEndTime }
                    : event
            );

            return {
                itinerary: {
                    ...state.itinerary,
                    [dayId]: updatedEvents.sort((a, b) =>
                        a.startTime.localeCompare(b.startTime)
                    ),
                },
            };
        }),

    // Initialize a day with hotel as the default location (08:00 - 22:00)
    initializeDayWithHotel: (dayId, hotelName, hotelColor) =>
        set((state) => {
            // Only initialize if not already set
            if (state.layer1Segments[dayId]?.length > 0) return state;

            const hotelSegment: LocationSegment = {
                id: `loc-hotel-${dayId}`,
                type: 'location',
                locationName: hotelName,
                startTime: '08:00',
                endTime: '22:00',
                color: hotelColor,
            };

            return {
                layer1Segments: {
                    ...state.layer1Segments,
                    [dayId]: [hotelSegment],
                },
            };
        }),

    updateHotelDetails: (dayId, hotelName) =>
        set((state) => {
            const segments = state.layer1Segments[dayId] || [];
            // Update segments where id includes 'hotel' or looks like a hotel stay (start/end of day)
            const updatedSegments = segments.map(seg => {
                if (seg.type === 'location' && (seg.id.includes('hotel') || seg.id.includes('accommodation'))) {
                    return { ...seg, locationName: hotelName };
                }
                return seg;
            });
            return {
                layer1Segments: {
                    ...state.layer1Segments,
                    [dayId]: updatedSegments
                }
            };
        }),

    // Add a new location, splitting whatever segments are at that time
    addLocation: (dayId, locationData, commuteDuration) =>
        set((state) => {
            const currentSegments = state.layer1Segments[dayId] || [];
            if (currentSegments.length === 0) return state;

            // 1. Calculate the full window needed (commute + location + commute)
            const commuteToStart = addMinutesToTime(locationData.startTime, -commuteDuration);
            const commuteFromEnd = addMinutesToTime(locationData.endTime, commuteDuration);

            // 2. Find any "filler" (hotel/accommodation) segment to use as the background
            const hotelTemplate = currentSegments.find(s => 
                s.type === 'location' && (s.id.includes('hotel') || s.id.includes('accommodation'))
            ) as LocationSegment | undefined;
            
            const hotelName = hotelTemplate?.locationName || "Hotel";
            const hotelColor = hotelTemplate?.color || "#1e3a5f";

            // 3. Create the new segments
            const newLocationId = `loc-${Date.now()}`;
            const newSegments: Layer1Segment[] = [
                {
                    id: `commute-to-${newLocationId}`,
                    type: 'commute',
                    fromLocationId: 'unknown', // Will be filled if needed or ignored
                    toLocationId: newLocationId,
                    transportMode: 'train',
                    startTime: commuteToStart,
                    endTime: locationData.startTime,
                    duration: commuteDuration,
                } as CommuteSegment,
                {
                    id: newLocationId,
                    type: 'location',
                    locationName: locationData.locationName,
                    startTime: locationData.startTime,
                    endTime: locationData.endTime,
                    color: locationData.color,
                } as LocationSegment,
                {
                    id: `commute-from-${newLocationId}`,
                    type: 'commute',
                    fromLocationId: newLocationId,
                    toLocationId: 'unknown',
                    transportMode: 'train',
                    startTime: locationData.endTime,
                    endTime: commuteFromEnd,
                    duration: commuteDuration,
                } as CommuteSegment,
            ];

            // 4. Reflow: We take all non-filler segments, add our new ones, 
            // and then fill the gaps with the hotel segments.
            const importantSegments = [
                ...currentSegments.filter(s => 
                    s.type === 'commute' || 
                    (s.type === 'location' && !s.id.includes('hotel') && !s.id.includes('accommodation'))
                ),
                ...newSegments
            ].sort((a, b) => a.startTime.localeCompare(b.startTime));

            // 5. Build final array with hotel fillers
            const finalSegments: Layer1Segment[] = [];
            let currentTime = '08:00';

            importantSegments.forEach((seg) => {
                // If there's a gap before this segment, fill it with hotel
                if (seg.startTime > currentTime) {
                    finalSegments.push({
                        id: `hotel-gap-${dayId}-${currentTime}`,
                        type: 'location',
                        locationName: hotelName,
                        startTime: currentTime,
                        endTime: seg.startTime,
                        color: hotelColor,
                    });
                }
                
                // Add the segment itself (if it's not entirely before 08:00 or after 22:00)
                if (seg.endTime > currentTime && seg.startTime < '22:00') {
                    finalSegments.push({
                        ...seg,
                        startTime: seg.startTime < '08:00' ? '08:00' : seg.startTime,
                        endTime: seg.endTime > '22:00' ? '22:00' : seg.endTime,
                    });
                    currentTime = finalSegments[finalSegments.length - 1].endTime;
                }
            });

            // Fill final gap after last segment
            if (currentTime < '22:00') {
                finalSegments.push({
                    id: `hotel-gap-end-${dayId}`,
                    type: 'location',
                    locationName: hotelName,
                    startTime: currentTime,
                    endTime: '22:00',
                    color: hotelColor,
                });
            }

            // 6. Fix commute IDs to match actual neighbors for correct naming
            finalSegments.forEach((seg, idx) => {
                if (seg.type === 'commute') {
                    const prev = finalSegments[idx - 1];
                    const next = finalSegments[idx + 1];
                    if (prev && prev.type === 'location') {
                        seg.fromLocationId = prev.id;
                    }
                    if (next && next.type === 'location') {
                        seg.toLocationId = next.id;
                    }
                }
            });

            return {
                layer1Segments: {
                    ...state.layer1Segments,
                    [dayId]: finalSegments,
                },
            };
        }),

    // Update commute transport mode and reflow times
    updateCommute: (dayId, commuteId, mode, newDuration) =>
        set((state) => {
            const segments = state.layer1Segments[dayId] || [];
            const commuteIdx = segments.findIndex(s => s.id === commuteId);
            if (commuteIdx === -1) return state;

            const commute = segments[commuteIdx] as CommuteSegment;
            const oldDuration = commute.duration;
            const timeDelta = newDuration - oldDuration;

            // Update commute and shift all subsequent segments
            const updatedSegments = segments.map((seg, idx) => {
                if (seg.id === commuteId) {
                    return {
                        ...seg,
                        transportMode: mode,
                        duration: newDuration,
                        endTime: addMinutesToTime(seg.startTime, newDuration),
                    };
                }
                if (idx > commuteIdx) {
                    return {
                        ...seg,
                        startTime: addMinutesToTime(seg.startTime, timeDelta),
                        endTime: addMinutesToTime(seg.endTime, timeDelta),
                    };
                }
                return seg;
            });

            // Also shift placed events after this commute
            const placedEventsForDay = state.placedEvents[dayId] || [];
            const updatedPlacedEvents = placedEventsForDay.map(event => {
                if (event.startTime >= commute.endTime) {
                    return {
                        ...event,
                        startTime: addMinutesToTime(event.startTime, timeDelta),
                        endTime: addMinutesToTime(event.endTime, timeDelta),
                    };
                }
                return event;
            });

            return {
                layer1Segments: {
                    ...state.layer1Segments,
                    [dayId]: updatedSegments,
                },
                placedEvents: {
                    ...state.placedEvents,
                    [dayId]: updatedPlacedEvents,
                },
            };
        }),

    setSelectedLayer1: (segmentId) =>
        set({ selectedLayer1Id: segmentId }),

    addPlacedEvent: (dayId, event) =>
        set((state) => {
            const dayEvents = state.placedEvents[dayId] || [];
            return {
                placedEvents: {
                    ...state.placedEvents,
                    [dayId]: [...dayEvents, event].sort((a, b) =>
                        a.startTime.localeCompare(b.startTime)
                    ),
                },
            };
        }),

    removePlacedEvent: (dayId, eventId) =>
        set((state) => ({
            placedEvents: {
                ...state.placedEvents,
                [dayId]: (state.placedEvents[dayId] || []).filter(e => e.id !== eventId),
            },
        })),

    updatePlacedEvent: (dayId, eventId, updates) =>
        set((state) => ({
            placedEvents: {
                ...state.placedEvents,
                [dayId]: (state.placedEvents[dayId] || []).map(e => 
                    e.id === eventId ? { ...e, ...updates } : e
                ),
            },
        })),

    clearDayEvents: (dayId) =>
        set((state) => {
            const currentSegments = state.layer1Segments[dayId] || [];
            // Find any hotel segment to preserve its name and color
            const hotelSegment = currentSegments.find(s => 
                s.type === 'location' && (s.id.includes('hotel') || s.id.includes('accommodation'))
            ) as LocationSegment | undefined;

            const hotelName = hotelSegment?.locationName || "Hotel";
            const hotelColor = hotelSegment?.color || "#1e3a5f";

            const baselineHotel: LocationSegment = {
                id: `loc-hotel-${dayId}-${Date.now()}`,
                type: 'location',
                locationName: hotelName,
                startTime: '08:00',
                endTime: '22:00',
                color: hotelColor,
            };

            return {
                lastClearedEvents: {
                    ...state.lastClearedEvents,
                    [dayId]: state.placedEvents[dayId] || [],
                },
                lastClearedLayer1Segments: {
                    ...state.lastClearedLayer1Segments,
                    [dayId]: currentSegments,
                },
                placedEvents: {
                    ...state.placedEvents,
                    [dayId]: [],
                },
                layer1Segments: {
                    ...state.layer1Segments,
                    [dayId]: [baselineHotel],
                },
            };
        }),

    undoClearDayEvents: (dayId) =>
        set((state) => {
            const initialData = PRE_INITIALIZED_DAYS[dayId];
            if (!initialData) return state;
            
            return {
                placedEvents: {
                    ...state.placedEvents,
                    [dayId]: initialData.placedEvents,
                },
                layer1Segments: {
                    ...state.layer1Segments,
                    [dayId]: initialData.layer1Segments,
                },
                lastClearedEvents: {
                    ...state.lastClearedEvents,
                    [dayId]: [], // Reset undo state after use
                },
                lastClearedLayer1Segments: {
                    ...state.lastClearedLayer1Segments,
                    [dayId]: [],
                },
            };
        }),

    setCurrentDayIndex: (index) =>
        set(() => ({
            currentDayIndex: index,
        })),

    // Data Management Methods
    exportToJSON: (): string => {
        const state = get();
        return exportCalendarJSON(state.itinerary, state.tripMetadata);
    },

    importFromJSON: (jsonString: string) => {
        set(() => {
            const itinerary = importCalendarJSON(jsonString);
            return { itinerary };
        });
    },

    clearAllData: () => {
        set(() => ({
            itinerary: { "day-1": [] },
            tripMetadata: {
                id: "trip-default",
                title: "My Trip",
                destination: "Unknown",
                createdAt: new Date().toISOString(),
            },
            layer1Segments: {},
            placedEvents: {},
            lastClearedEvents: {},
            lastClearedLayer1Segments: {},
            selectedLayer1Id: null,
        }));
    },

    updateTripMetadata: (metadata: Partial<Trip>) => {
        set((state) => ({
            tripMetadata: { ...state.tripMetadata, ...metadata },
        }));
    },
}));
