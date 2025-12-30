# Calendar Data Format Documentation

## Overview

This document describes the structured JSON format for capturing and persisting calendar/trip data in the Travel Concierge application.

## Schema Version

Current version: **1.0**

## Top-Level Structure

```typescript
{
  "version": "1.0",
  "trips": Trip[],
  "currentTripId": string
}
```

## Data Types

### Trip

Represents a complete trip with all associated days and events.

```typescript
{
  "id": string,                    // Unique trip identifier
  "title": string,                 // Trip name
  "description": string,           // Optional trip description
  "startDate": string,             // ISO date (YYYY-MM-DD)
  "endDate": string,               // ISO date (YYYY-MM-DD)
  "timezone": string,              // IANA timezone (e.g., "Asia/Tokyo")
  "destination": string,           // Primary destination
  "days": CalendarDay[],           // Array of days
  "travelers": Traveler[],         // Optional travelers
  "budget": Budget,                // Optional budget info
  "createdAt": string,             // ISO datetime
  "updatedAt": string,             // ISO datetime
  "settings": TripSettings         // Trip-specific settings
}
```

### CalendarDay

Represents a single day in the trip itinerary.

```typescript
{
  "dayId": string,                 // e.g., "day-1" or "2025-10-12"
  "date": string,                  // ISO date (YYYY-MM-DD)
  "displayName": string,           // e.g., "Day 1: Tokyo Arrival"
  "events": CalendarEvent[],       // Events for this day
  "notes": string                  // Optional day notes
}
```

### CalendarEvent

Represents a single event (hotel, flight, restaurant, activity, transit).

```typescript
{
  "id": string,                    // Unique event identifier
  "title": string,                 // Event name
  "description": string,           // Optional description
  "category": EventCategory,       // "lodging" | "flight" | "food" | "activity" | "transit"
  "startTime": string,             // "HH:MM" or ISO datetime
  "endTime": string,               // "HH:MM" or ISO datetime
  "timezone": string,              // Optional timezone
  "allDay": boolean,               // Optional all-day flag
  "location": Location,            // Optional location details
  "rating": number,                // 0-5 rating
  "ratingCount": number,           // Number of ratings
  "price": PriceInfo,              // Price information
  "imageUrl": string,              // Optional image URL
  "bookingReference": string,      // Optional booking reference
  "confirmationNumber": string,    // Optional confirmation number
  "status": EventStatus,           // "confirmed" | "pending" | "cancelled" | "completed"
  "notes": string,                 // Optional notes
  "tags": string[],                // Optional tags
  "createdAt": string,             // ISO datetime
  "updatedAt": string              // ISO datetime
}
```

### Location

Represents geographic location information.

```typescript
{
  "name": string,                  // Location name
  "address": string,               // Optional address
  "coordinates": {                 // Optional coordinates
    "lat": number,
    "lng": number
  },
  "placeId": string                // Optional place ID (e.g., Google Places)
}
```

### PriceInfo

Represents pricing information.

```typescript
{
  "amount": number,                // Numeric amount
  "currency": string,              // Currency code (e.g., "USD")
  "displayText": string            // Display format (e.g., "$320")
}
```

### Traveler

Represents a traveler on the trip.

```typescript
{
  "id": string,
  "name": string,
  "email": string                  // Optional email
}
```

### Budget

Represents trip budget information.

```typescript
{
  "total": number,                 // Total budget
  "spent": number,                 // Amount spent
  "currency": string               // Currency code
}
```

### TripSettings

Trip-specific configuration.

```typescript
{
  "defaultEventDuration": number,  // Default event duration in hours
  "workingHoursStart": string,     // "HH:MM"
  "workingHoursEnd": string        // "HH:MM"
}
```

## Event Categories

- **`lodging`**: Hotels, accommodations
- **`flight`**: Flights, air travel
- **`food`**: Restaurants, dining
- **`activity`**: Tours, attractions, experiences
- **`transit`**: Ground transportation, trains, etc.

## Event Status Values

- **`confirmed`**: Booking is confirmed
- **`pending`**: Awaiting confirmation
- **`cancelled`**: Booking cancelled
- **`completed`**: Event has occurred

## Usage Examples

### Exporting Data

```typescript
import { useTripStore } from "@/stores/trip-store";

const exportToJSON = useTripStore((state) => state.exportToJSON);
const jsonData = exportToJSON();
console.log(jsonData);
```

### Importing Data

```typescript
import { useTripStore } from "@/stores/trip-store";

const importFromJSON = useTripStore((state) => state.importFromJSON);
importFromJSON(jsonString);
```

### Saving to Local Storage

```typescript
import { saveToLocalStorage } from "@/lib/calendar-data";

saveToLocalStorage(itinerary, tripMetadata);
```

### Loading from Local Storage

```typescript
import { loadFromLocalStorage } from "@/lib/calendar-data";

const data = loadFromLocalStorage();
```

## Sample Data

See `src/data/sample-calendar.json` for a complete example with multiple events and days.

## Data Management UI

The `DataManagement` component provides a user interface for:
- Exporting calendar data as JSON file
- Importing calendar data from JSON file
- Copying JSON to clipboard
- Clearing all data

## API Functions

### Serialization

- `serializeCalendarData(itinerary, metadata)` - Convert store format to JSON
- `exportCalendarJSON(itinerary, metadata, pretty)` - Export as JSON string

### Deserialization

- `deserializeCalendarData(calendarData)` - Convert JSON to store format
- `importCalendarJSON(jsonString)` - Import from JSON string

### Storage

- `saveToLocalStorage(itinerary, metadata, key)` - Save to browser storage
- `loadFromLocalStorage(key)` - Load from browser storage

### Utilities

- `generateSampleCalendarData()` - Generate sample data for testing

## Best Practices

1. **Always include version number** for future compatibility
2. **Use ISO 8601 formats** for dates and times
3. **Include created/updated timestamps** for audit trails
4. **Validate JSON structure** before importing
5. **Backup data regularly** by exporting to file
6. **Use meaningful IDs** (e.g., "event-hotel-1" not just "1")
7. **Include location coordinates** when available for mapping
8. **Add tags and notes** for better searchability
9. **Set event status** to track booking confirmations
10. **Update budget totals** as events are added/removed

## Future Enhancements

Potential additions to the schema:

- Attachments/documents (tickets, vouchers)
- Weather information
- Currency conversion rates
- Shared access permissions
- Sync status for offline support
- Custom fields/metadata
- Recurring events
- Alternative options for events
- Cost breakdown by category
- Reminder/notification settings
