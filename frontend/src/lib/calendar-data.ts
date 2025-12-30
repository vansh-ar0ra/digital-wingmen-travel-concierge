/**
 * Calendar Data Serialization/Deserialization Utilities
 */

import { CalendarData, Trip, CalendarDay, CalendarEvent } from "@/types/calendar.types";
import { TripEvent } from "@/stores/trip-store";

/**
 * Convert store format to structured calendar data
 */
export function serializeCalendarData(
    itinerary: Record<string, TripEvent[]>,
    tripMetadata?: Partial<Trip>
): CalendarData {
    const tripId = tripMetadata?.id || `trip-${Date.now()}`;
    
    // Convert itinerary to days array
    const days: CalendarDay[] = Object.entries(itinerary).map(([dayId, events]) => {
        return {
            dayId,
            date: extractDateFromDayId(dayId),
            displayName: `Day ${dayId.replace('day-', '')}`,
            events: events.map(eventToCalendarEvent),
        };
    });

    const trip: Trip = {
        id: tripId,
        title: tripMetadata?.title || "Untitled Trip",
        description: tripMetadata?.description,
        startDate: days[0]?.date || new Date().toISOString().split('T')[0],
        endDate: days[days.length - 1]?.date || new Date().toISOString().split('T')[0],
        destination: tripMetadata?.destination || "Unknown",
        days,
        createdAt: tripMetadata?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        settings: {
            defaultEventDuration: 2,
            workingHoursStart: "08:00",
            workingHoursEnd: "22:00",
        },
    };

    return {
        version: "1.0",
        trips: [trip],
        currentTripId: tripId,
    };
}

/**
 * Convert structured calendar data back to store format
 */
export function deserializeCalendarData(
    calendarData: CalendarData
): Record<string, TripEvent[]> {
    const currentTrip = calendarData.trips.find(
        trip => trip.id === calendarData.currentTripId
    ) || calendarData.trips[0];

    if (!currentTrip) {
        return {};
    }

    const itinerary: Record<string, TripEvent[]> = {};

    currentTrip.days.forEach(day => {
        itinerary[day.dayId] = day.events.map(calendarEventToTripEvent);
    });

    return itinerary;
}

/**
 * Convert TripEvent to CalendarEvent
 */
function eventToCalendarEvent(event: TripEvent): CalendarEvent {
    return {
        id: event.id,
        title: event.title,
        category: event.category,
        startTime: event.startTime,
        endTime: event.endTime,
        rating: event.rating,
        ratingCount: event.ratingCount,
        price: event.price ? {
            amount: parseFloat(event.price.replace(/[^0-9.]/g, '')),
            currency: "USD",
            displayText: event.price,
        } : undefined,
        imageUrl: event.image,
        status: "confirmed",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };
}

/**
 * Convert CalendarEvent to TripEvent
 */
function calendarEventToTripEvent(event: CalendarEvent): TripEvent {
    return {
        id: event.id,
        title: event.title,
        category: event.category,
        startTime: event.startTime,
        endTime: event.endTime,
        dayId: "", // Will be set by the day
        rating: event.rating || 0,
        ratingCount: event.ratingCount || 0,
        price: event.price?.displayText || "$0",
        image: event.imageUrl || "",
    };
}

/**
 * Extract date from dayId (placeholder - customize based on your needs)
 */
function extractDateFromDayId(dayId: string): string {
    // For now, use a base date and add days
    const baseDate = new Date("2025-10-12");
    const dayNumber = parseInt(dayId.replace('day-', '')) - 1;
    baseDate.setDate(baseDate.getDate() + dayNumber);
    return baseDate.toISOString().split('T')[0];
}

/**
 * Export calendar data as JSON string
 */
export function exportCalendarJSON(
    itinerary: Record<string, TripEvent[]>,
    tripMetadata?: Partial<Trip>,
    pretty: boolean = true
): string {
    const calendarData = serializeCalendarData(itinerary, tripMetadata);
    return JSON.stringify(calendarData, null, pretty ? 2 : 0);
}

/**
 * Import calendar data from JSON string
 */
export function importCalendarJSON(jsonString: string): Record<string, TripEvent[]> {
    try {
        const calendarData: CalendarData = JSON.parse(jsonString);
        return deserializeCalendarData(calendarData);
    } catch (error) {
        console.error("Failed to import calendar data:", error);
        return {};
    }
}

/**
 * Save calendar data to local storage
 */
export function saveToLocalStorage(
    itinerary: Record<string, TripEvent[]>,
    tripMetadata?: Partial<Trip>,
    key: string = "travel_concierge_calendar"
): void {
    try {
        const jsonString = exportCalendarJSON(itinerary, tripMetadata);
        localStorage.setItem(key, jsonString);
    } catch (error) {
        console.error("Failed to save to localStorage:", error);
    }
}

/**
 * Load calendar data from local storage
 */
export function loadFromLocalStorage(
    key: string = "travel_concierge_calendar"
): Record<string, TripEvent[]> | null {
    try {
        const jsonString = localStorage.getItem(key);
        if (!jsonString) return null;
        return importCalendarJSON(jsonString);
    } catch (error) {
        console.error("Failed to load from localStorage:", error);
        return null;
    }
}

/**
 * Generate sample calendar data for testing
 */
export function generateSampleCalendarData(): CalendarData {
    return {
        version: "1.0",
        trips: [
            {
                id: "trip-tokyo-2025",
                title: "Tokyo Adventure",
                description: "A week-long exploration of Tokyo",
                startDate: "2025-10-12",
                endDate: "2025-10-18",
                timezone: "Asia/Tokyo",
                destination: "Tokyo, Japan",
                days: [
                    {
                        dayId: "day-1",
                        date: "2025-10-12",
                        displayName: "Day 1: Tokyo Arrival",
                        events: [
                            {
                                id: "event-hotel-1",
                                title: "Hotel Nolitan",
                                category: "lodging",
                                startTime: "10:00",
                                endTime: "12:00",
                                location: {
                                    name: "Hotel Nolitan",
                                    address: "Shinjuku, Tokyo",
                                    coordinates: { lat: 35.6895, lng: 139.6917 },
                                },
                                rating: 4.8,
                                ratingCount: 320,
                                price: {
                                    amount: 320,
                                    currency: "USD",
                                    displayText: "$320",
                                },
                                imageUrl: "https://example.com/hotel.jpg",
                                confirmationNumber: "HN-123456",
                                status: "confirmed",
                                createdAt: "2025-09-15T10:30:00Z",
                                updatedAt: "2025-09-15T10:30:00Z",
                            },
                            {
                                id: "event-restaurant-1",
                                title: "Sushi Dai",
                                category: "food",
                                startTime: "18:00",
                                endTime: "20:00",
                                location: {
                                    name: "Sushi Dai",
                                    address: "Tsukiji, Tokyo",
                                },
                                rating: 4.9,
                                ratingCount: 450,
                                price: {
                                    amount: 89,
                                    currency: "USD",
                                    displayText: "$89",
                                },
                                status: "confirmed",
                                notes: "Need to arrive early - popular spot",
                                tags: ["sushi", "traditional", "must-try"],
                                createdAt: "2025-09-15T11:00:00Z",
                                updatedAt: "2025-09-15T11:00:00Z",
                            },
                        ],
                        notes: "Check-in at hotel, explore Shinjuku area",
                    },
                ],
                travelers: [
                    {
                        id: "user-1",
                        name: "John Doe",
                        email: "john@example.com",
                    },
                ],
                budget: {
                    total: 5000,
                    spent: 409,
                    currency: "USD",
                },
                createdAt: "2025-09-15T10:00:00Z",
                updatedAt: "2025-09-15T11:30:00Z",
                settings: {
                    defaultEventDuration: 2,
                    workingHoursStart: "08:00",
                    workingHoursEnd: "22:00",
                },
            },
        ],
        currentTripId: "trip-tokyo-2025",
    };
}
