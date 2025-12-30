/**
 * Calendar Data Types
 * Structured format for capturing and persisting calendar/trip data
 */

export type EventCategory = "lodging" | "flight" | "food" | "activity" | "transit";

export interface Location {
    name: string;
    address?: string;
    coordinates?: {
        lat: number;
        lng: number;
    };
    placeId?: string;
}

export interface PriceInfo {
    amount: number;
    currency: string;
    displayText: string; // e.g., "$320"
}

export interface CalendarEvent {
    id: string;
    title: string;
    description?: string;
    category: EventCategory;

    // Time information
    startTime: string; // ISO time format "14:00" or full ISO datetime
    endTime: string;
    timezone?: string;
    allDay?: boolean;

    // Location
    location?: Location;

    // Additional metadata
    rating?: number;
    ratingCount?: number;
    price?: PriceInfo;
    imageUrl?: string;
    bookingReference?: string;
    confirmationNumber?: string;

    // Status
    status?: "confirmed" | "pending" | "cancelled" | "completed";

    // Notes
    notes?: string;
    tags?: string[];

    // System fields
    createdAt: string; // ISO datetime
    updatedAt: string; // ISO datetime
}

export interface CalendarDay {
    dayId: string; // e.g., "2025-10-12" or "day-1"
    date: string; // ISO date format "2025-10-12"
    displayName?: string; // e.g., "Day 1: Tokyo Arrival"
    events: CalendarEvent[];
    notes?: string;
}

export interface Trip {
    id: string;
    title: string;
    description?: string;

    // Trip dates
    startDate: string; // ISO date format
    endDate: string;
    timezone?: string;

    // Location
    destination: string;
    locations?: Location[];

    // Days
    days: CalendarDay[];

    // Metadata
    travelers?: {
        id: string;
        name: string;
        email?: string;
    }[];

    budget?: {
        total?: number;
        spent?: number;
        currency: string;
    };

    // System fields
    createdAt: string;
    updatedAt: string;

    // Settings
    settings?: {
        defaultEventDuration: number; // in hours
        workingHoursStart: string; // "08:00"
        workingHoursEnd: string; // "22:00"
    };
}

export interface CalendarData {
    version: string; // Schema version for future compatibility
    trips: Trip[];
    currentTripId?: string;
}

/**
 * Example JSON structure:
 * 
 * {
 *   "version": "1.0",
 *   "trips": [
 *     {
 *       "id": "trip-tokyo-2025",
 *       "title": "Tokyo Adventure",
 *       "description": "A week-long exploration of Tokyo",
 *       "startDate": "2025-10-12",
 *       "endDate": "2025-10-18",
 *       "timezone": "Asia/Tokyo",
 *       "destination": "Tokyo, Japan",
 *       "days": [
 *         {
 *           "dayId": "day-1",
 *           "date": "2025-10-12",
 *           "displayName": "Day 1: Tokyo Arrival",
 *           "events": [
 *             {
 *               "id": "event-hotel-1",
 *               "title": "Hotel Nolitan",
 *               "category": "lodging",
 *               "startTime": "10:00",
 *               "endTime": "12:00",
 *               "location": {
 *                 "name": "Hotel Nolitan",
 *                 "address": "Shinjuku, Tokyo",
 *                 "coordinates": { "lat": 35.6895, "lng": 139.6917 }
 *               },
 *               "rating": 4.8,
 *               "ratingCount": 320,
 *               "price": {
 *                 "amount": 320,
 *                 "currency": "USD",
 *                 "displayText": "$320"
 *               },
 *               "imageUrl": "https://example.com/hotel.jpg",
 *               "confirmationNumber": "HN-123456",
 *               "status": "confirmed",
 *               "createdAt": "2025-09-15T10:30:00Z",
 *               "updatedAt": "2025-09-15T10:30:00Z"
 *             },
 *             {
 *               "id": "event-restaurant-1",
 *               "title": "Sushi Dai",
 *               "category": "food",
 *               "startTime": "18:00",
 *               "endTime": "20:00",
 *               "location": {
 *                 "name": "Sushi Dai",
 *                 "address": "Tsukiji, Tokyo"
 *               },
 *               "rating": 4.9,
 *               "ratingCount": 450,
 *               "price": {
 *                 "amount": 89,
 *                 "currency": "USD",
 *                 "displayText": "$89"
 *               },
 *               "status": "confirmed",
 *               "notes": "Need to arrive early - popular spot",
 *               "tags": ["sushi", "traditional", "must-try"],
 *               "createdAt": "2025-09-15T11:00:00Z",
 *               "updatedAt": "2025-09-15T11:00:00Z"
 *             }
 *           ],
 *           "notes": "Check-in at hotel, explore Shinjuku area"
 *         }
 *       ],
 *       "travelers": [
 *         {
 *           "id": "user-1",
 *           "name": "John Doe",
 *           "email": "john@example.com"
 *         }
 *       ],
 *       "budget": {
 *         "total": 5000,
 *         "spent": 409,
 *         "currency": "USD"
 *       },
 *       "createdAt": "2025-09-15T10:00:00Z",
 *       "updatedAt": "2025-09-15T11:30:00Z",
 *       "settings": {
 *         "defaultEventDuration": 2,
 *         "workingHoursStart": "08:00",
 *         "workingHoursEnd": "22:00"
 *       }
 *     }
 *   ],
 *   "currentTripId": "trip-tokyo-2025"
 * }
 */

// ======================================
// ITINERARY CANVAS TYPES
// ======================================

export type TransportMode = 'train' | 'car' | 'bus' | 'walking' | 'cable-car';

export interface LocationSegment {
    id: string;
    type: 'location';
    locationName: string;      // e.g., "Hotel Interlaken", "Grindelwald Terminal"
    startTime: string;         // ISO time "08:00"
    endTime: string;           // ISO time "15:00"
    color: string;             // CSS color for canvas background
}

export interface CommuteSegment {
    id: string;
    type: 'commute';
    fromLocationId: string;
    toLocationId: string;
    transportMode: TransportMode;
    startTime: string;
    endTime: string;
    duration: number;          // in minutes
}

export type Layer1Segment = LocationSegment | CommuteSegment;

export type ActivityType = 'adventure' | 'sightseeing' | 'wildcard';
export type MealType = 'vegan' | 'vegetarian' | 'meat' | 'impromptu';

export interface ItineraryActivity {
    id: string;
    title: string;
    description?: string;
    locationId: string;        // Links to LocationSegment.id, or 'any' for wildcards
    duration: number;          // Fixed duration in minutes
    type: ActivityType;
    price?: number;
    image?: string;
}

export interface ItineraryMeal {
    id: string;
    title: string;
    description?: string;
    locationId: string;
    duration: number;          // Fixed duration in minutes
    type: MealType;
    price?: number;
    image?: string;
}

export interface PlacedEvent {
    id: string;
    sourceId: string;          // Original activity/meal ID
    sourceType: 'activity' | 'meal';
    parentLayer1Id: string;    // Links to LocationSegment.id
    startTime: string;
    endTime: string;
    title: string;
    borderColor: string;
    image?: string;
}
