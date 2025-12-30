/**
 * Itinerary Mock Data - Switzerland Demo
 * Pre-populated 7-day itinerary for Schengen Visa Application Demo
 * Travel Period: 26th September - 02nd October 2026
 */

import type {
    LocationSegment,
    ItineraryActivity,
    ItineraryMeal,
    TransportMode,
    ActivityType,
    MealType,
    Layer1Segment,
    CommuteSegment,
    PlacedEvent
} from "@/types/calendar.types";

// ======================================
// TRIP METADATA
// ======================================
export const TRIP_METADATA = {
    applicantName: "Rohit Pandey",
    startDate: "2026-09-26",
    endDate: "2026-10-02",
    totalDays: 7,
};

// ======================================
// DAY CONFIGURATIONS
// ======================================
export interface DayConfig {
    dayId: string;
    date: string;
    primaryLocation: string;
    secondaryLocations: string[];
    accommodation: {
        name: string;
        address: string;
        phone: string;
        confirmationId?: string;
    };
    flightInfo?: {
        flightNumber: string;
        pnr: string;
        departure: string;
        arrival: string;
    };
}

export const DAY_CONFIGS: DayConfig[] = [
    {
        dayId: "day-1",
        date: "2026-09-26",
        primaryLocation: "Münsingen",
        secondaryLocations: ["Zurich Airport", "Thun"],
        accommodation: {
            name: "Old Chalet Apartment",
            address: "Tägertschistrasse 9 1, Münsingen, Canton of Bern 3110",
            phone: "+41 795303436",
            confirmationId: "HMWK9PSFHK",
        },
        flightInfo: {
            flightNumber: "LX 147",
            pnr: "YAVJEJ",
            departure: "01:20 Delhi",
            arrival: "06:20 Zurich",
        },
    },
    {
        dayId: "day-2",
        date: "2026-09-27",
        primaryLocation: "Interlaken",
        secondaryLocations: ["Brienz", "Harder Kulm"],
        accommodation: {
            name: "Old Chalet Apartment",
            address: "Tägertschistrasse 9 1, Münsingen, Canton of Bern 3110",
            phone: "+41 795303436",
            confirmationId: "HMWK9PSFHK",
        },
    },
    {
        dayId: "day-3",
        date: "2026-09-28",
        primaryLocation: "Grindelwald",
        secondaryLocations: ["Grindelwald First", "Bachalpsee"],
        accommodation: {
            name: "Old Chalet Apartment",
            address: "Tägertschistrasse 9 1, Münsingen, Canton of Bern 3110",
            phone: "+41 795303436",
            confirmationId: "HMWK9PSFHK",
        },
    },
    {
        dayId: "day-4",
        date: "2026-09-29",
        primaryLocation: "Lauterbrunnen",
        secondaryLocations: ["Mürren", "Schilthorn"],
        accommodation: {
            name: "Old Chalet Apartment",
            address: "Tägertschistrasse 9 1, Münsingen, Canton of Bern 3110",
            phone: "+41 795303436",
            confirmationId: "HMWK9PSFHK",
        },
    },
    {
        dayId: "day-5",
        date: "2026-09-30",
        primaryLocation: "Lucerne",
        secondaryLocations: [],
        accommodation: {
            name: "Barabas-Hostel",
            address: "Löwengraben 18, 6004, Lucerne",
            phone: "+41 414170199",
            confirmationId: "NH74043422932228",
        },
    },
    {
        dayId: "day-6",
        date: "2026-10-01",
        primaryLocation: "Zurich",
        secondaryLocations: [],
        accommodation: {
            name: "MEININGER Hotel Zürich Greencity",
            address: "Maneggplatz 1, 8041 Zürich",
            phone: "+41 79 385 77 86",
            confirmationId: "6628131597",
        },
    },
    {
        dayId: "day-7",
        date: "2026-10-02",
        primaryLocation: "Zurich",
        secondaryLocations: [],
        accommodation: {
            name: "N/A - Departure Day",
            address: "",
            phone: "",
        },
        flightInfo: {
            flightNumber: "LX 146",
            pnr: "ZEBCKD",
            departure: "12:10 Zurich",
            arrival: "23:35 Delhi",
        },
    },
];

// ======================================
// LOCATION LIBRARY (Switzerland Full)
// ======================================
export interface AvailableLocation {
    id: string;
    name: string;
    color: string;
}

export const AVAILABLE_LOCATIONS: AvailableLocation[] = [
    // Accommodations
    { id: "loc-munsingen-hotel", name: "Hotel Münsingen", color: "#1e3a5f" },
    { id: "loc-lucerne-hotel", name: "Hotel Lucerne", color: "#1e3a5f" },
    { id: "loc-zurich-hotel", name: "Hotel Zurich", color: "#1e3a5f" },
    { id: "loc-grindelwald-hotel", name: "Hotel Grindelwald", color: "#1e3a5f" },
    { id: "loc-interlaken-hotel", name: "Hotel Interlaken", color: "#1e3a5f" },
    { id: "loc-lauterbrunnen-hotel", name: "Hotel Lauterbrunnen", color: "#1e3a5f" },
    // Airports
    { id: "loc-zurich-airport", name: "Zurich Airport", color: "#374151" },
    // Destinations
    { id: "loc-thun", name: "Thun Old Town", color: "#7c3aed" },
    { id: "loc-interlaken", name: "Interlaken Ost", color: "#0d9488" },
    { id: "loc-brienz", name: "Brienz", color: "#059669" },
    { id: "loc-harder-kulm", name: "Harder Kulm", color: "#d97706" },
    { id: "loc-grindelwald", name: "Grindelwald", color: "#0d9488" },
    { id: "loc-grindelwald-first", name: "Grindelwald First", color: "#ea580c" },
    { id: "loc-bachalpsee", name: "Bachalpsee", color: "#0ea5e9" },
    { id: "loc-lauterbrunnen", name: "Lauterbrunnen", color: "#059669" },
    { id: "loc-murren", name: "Mürren", color: "#7c3aed" },
    { id: "loc-schilthorn", name: "Schilthorn Summit", color: "#dc2626" },
    { id: "loc-lucerne", name: "Lucerne", color: "#0d9488" },
    { id: "loc-zurich", name: "Zurich", color: "#6366f1" },
];

// ======================================
// COMMUTE DURATION LOOKUP
// ======================================
export const COMMUTE_DURATIONS: Record<TransportMode, number> = {
    'train': 35,
    'car': 45,
    'bus': 60,
    'walking': 15,
    'cable-car': 20,
};

export const TRANSPORT_OPTIONS: { mode: TransportMode; label: string; icon: string }[] = [
    { mode: 'train', label: 'Train', icon: '🚂' },
    { mode: 'cable-car', label: 'Cable Car', icon: '🚡' },
    { mode: 'bus', label: 'Bus', icon: '🚌' },
    { mode: 'car', label: 'Car', icon: '🚗' },
    { mode: 'walking', label: 'Walking', icon: '🚶' },
];

// ======================================
// ALL ACTIVITIES BY DAY
// ======================================
export const MOCK_ACTIVITIES: ItineraryActivity[] = [
    // Day 1 Activities
    {
        id: "act-flight-arrival",
        title: "Flight Arrival (LX 147)",
        description: "Arrive at Zurich Airport from Delhi",
        locationId: "loc-zurich-airport",
        duration: 60,
        type: "sightseeing",
        price: 0,
    },
    {
        id: "act-schloss-munsingen",
        title: "Schloss Münsingen",
        description: "Light exploration of the historic castle",
        locationId: "loc-munsingen-hotel",
        duration: 60,
        type: "sightseeing",
        price: 0,
        image: "https://images.unsplash.com/photo-1533929736458-ca588d08c8be?w=300&h=200&fit=crop",
    },
    {
        id: "act-thun-altstadt",
        title: "Thun Old Town",
        description: "Explore Thun's historic Altstadt with river views",
        locationId: "loc-thun",
        duration: 120,
        type: "sightseeing",
        price: 0,
        image: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?w=300&h=200&fit=crop",
    },

    // Day 2 Activities
    {
        id: "act-brienz-cruise",
        title: "Lake Brienz Boat Cruise",
        description: "Scenic boat cruise on turquoise Lake Brienz",
        locationId: "loc-brienz",
        duration: 90,
        type: "sightseeing",
        price: 40,
        image: "https://images.unsplash.com/photo-1527668752968-14dc70a27c95?w=300&h=200&fit=crop",
    },
    {
        id: "act-brunngasse",
        title: "Walk Brunngasse",
        description: "Stroll through Brienz's charming main street",
        locationId: "loc-brienz",
        duration: 45,
        type: "sightseeing",
        price: 0,
        image: "https://images.unsplash.com/photo-1594583388647-364ea6532257?w=300&h=200&fit=crop",
    },
    {
        id: "act-harder-kulm",
        title: "Funicular to Harder Kulm",
        description: "Sunset views from Interlaken's panoramic viewpoint",
        locationId: "loc-harder-kulm",
        duration: 120,
        type: "adventure",
        price: 35,
        image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=200&fit=crop",
    },

    // Day 3 Activities
    {
        id: "act-first-cable-car",
        title: "Cable Car to First",
        description: "Scenic cable car ride to Grindelwald First summit",
        locationId: "loc-grindelwald-first",
        duration: 30,
        type: "adventure",
        price: 60,
        image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=300&h=200&fit=crop",
    },
    {
        id: "act-cliff-walk",
        title: "First Cliff Walk by Tissot",
        description: "Walk the stunning glass walkway at 2168m altitude",
        locationId: "loc-grindelwald-first",
        duration: 45,
        type: "adventure",
        price: 0,
        image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=300&h=200&fit=crop",
    },
    {
        id: "act-bachalpsee-hike",
        title: "Hike to Bachalpsee",
        description: "Scenic 3km hike to the stunning alpine lake",
        locationId: "loc-bachalpsee",
        duration: 150,
        type: "adventure",
        price: 0,
        image: "https://images.unsplash.com/photo-1551632811-561732d1e306?w=300&h=200&fit=crop",
    },
    {
        id: "act-trottibike",
        title: "Trottibike Scooter Descent",
        description: "Thrilling scooter ride from Bort to Grindelwald",
        locationId: "loc-grindelwald",
        duration: 45,
        type: "adventure",
        price: 35,
        image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=300&h=200&fit=crop",
    },

    // Day 4 Activities
    {
        id: "act-staubbach-falls",
        title: "Staubbach Falls",
        description: "View the iconic 297m waterfall cascading into the valley",
        locationId: "loc-lauterbrunnen",
        duration: 45,
        type: "sightseeing",
        price: 0,
        image: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=300&h=200&fit=crop",
    },
    {
        id: "act-trummelbach",
        title: "Trümmelbach Falls",
        description: "Underground glacial waterfalls carved inside the mountain",
        locationId: "loc-lauterbrunnen",
        duration: 90,
        type: "adventure",
        price: 15,
        image: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=300&h=200&fit=crop",
    },
    {
        id: "act-murren-explore",
        title: "Explore Mürren Village",
        description: "Car-free alpine village with stunning views",
        locationId: "loc-murren",
        duration: 60,
        type: "sightseeing",
        price: 0,
        image: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?w=300&h=200&fit=crop",
    },
    {
        id: "act-schilthorn",
        title: "Schilthorn Summit (Piz Gloria)",
        description: "360° revolving restaurant with James Bond history",
        locationId: "loc-schilthorn",
        duration: 120,
        type: "adventure",
        price: 95,
        image: "https://images.unsplash.com/photo-1458668383970-8ddd3927deed?w=300&h=200&fit=crop",
    },

    // Day 5 Activities
    {
        id: "act-chapel-bridge",
        title: "Chapel Bridge (Kapellbrücke)",
        description: "Walk across Europe's oldest wooden covered bridge",
        locationId: "loc-lucerne",
        duration: 30,
        type: "sightseeing",
        price: 0,
        image: "https://images.unsplash.com/photo-1515488764276-beab7607c1e6?w=300&h=200&fit=crop",
    },
    {
        id: "act-old-town-lucerne",
        title: "Lucerne Old Town Walk",
        description: "Explore picturesque squares and medieval buildings",
        locationId: "loc-lucerne",
        duration: 90,
        type: "sightseeing",
        price: 0,
        image: "https://images.unsplash.com/photo-1527668752968-14dc70a27c95?w=300&h=200&fit=crop",
    },
    {
        id: "act-glacier-garden",
        title: "Glacier Garden & Mirror Maze",
        description: "Natural monuments and fun mirror labyrinth",
        locationId: "loc-lucerne",
        duration: 60,
        type: "sightseeing",
        price: 22,
        image: "https://images.unsplash.com/photo-1580234811497-9df7fd2f357e?w=300&h=200&fit=crop",
    },
    {
        id: "act-lion-monument",
        title: "Lion Monument",
        description: "The famous dying lion carved into rock face",
        locationId: "loc-lucerne",
        duration: 30,
        type: "sightseeing",
        price: 0,
        image: "https://images.unsplash.com/photo-1594583388647-364ea6532257?w=300&h=200&fit=crop",
    },

    // Day 6 Activities
    {
        id: "act-lindt-chocolate",
        title: "Lindt Home of Chocolate",
        description: "Interactive chocolate museum with world's largest fountain",
        locationId: "loc-zurich",
        duration: 120,
        type: "sightseeing",
        price: 18,
        image: "https://images.unsplash.com/photo-1481391319762-47dff72954d9?w=300&h=200&fit=crop",
    },
    {
        id: "act-zurich-altstadt",
        title: "Zurich Old Town (Altstadt)",
        description: "Explore historic lanes, Bahnhofstrasse shopping",
        locationId: "loc-zurich",
        duration: 120,
        type: "sightseeing",
        price: 0,
        image: "https://images.unsplash.com/photo-1515488764276-beab7607c1e6?w=300&h=200&fit=crop",
    },
    {
        id: "act-grossmunster",
        title: "Grossmünster & Fraumünster",
        description: "Zurich's iconic twin churches with Chagall windows",
        locationId: "loc-zurich",
        duration: 60,
        type: "sightseeing",
        price: 0,
        image: "https://images.unsplash.com/photo-1620735692151-26a7e0748f5d?w=300&h=200&fit=crop",
    },

    // Day 7 Activities
    {
        id: "act-checkout-zurich",
        title: "Hotel Checkout",
        description: "Check out and prepare for departure",
        locationId: "loc-zurich-hotel",
        duration: 60,
        type: "sightseeing",
        price: 0,
    },
    {
        id: "act-flight-departure",
        title: "Flight Departure (LX 146)",
        description: "Depart Zurich for Delhi",
        locationId: "loc-zurich-airport",
        duration: 60,
        type: "sightseeing",
        price: 0,
    },
];

// ======================================
// MEALS
// ======================================
export const MOCK_MEALS: ItineraryMeal[] = [
    {
        id: "meal-piz-gloria",
        title: "Lunch at Piz Gloria",
        description: "Revolving restaurant at Schilthorn summit",
        locationId: "loc-schilthorn",
        duration: 75,
        type: "vegetarian",
        price: 40,
        image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=300&h=200&fit=crop",
    },
    {
        id: "meal-hotel-breakfast",
        title: "Hotel Breakfast",
        description: "Included breakfast at accommodation",
        locationId: "any",
        duration: 45,
        type: "vegetarian",
        price: 0,
        image: "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=300&h=200&fit=crop",
    },
    {
        id: "meal-quick-bite",
        title: "Quick Bite",
        description: "Light meal or snack on the go",
        locationId: "any",
        duration: 30,
        type: "impromptu",
        price: 15,
    },
];

// ======================================
// BORDER COLOR MAPPING
// ======================================
export const ACTIVITY_BORDER_COLORS: Record<ActivityType, string> = {
    'adventure': 'border-orange-500',
    'sightseeing': 'border-blue-400',
    'wildcard': 'border-amber-400',
};

export const MEAL_BORDER_COLORS: Record<MealType, string> = {
    'vegan': 'border-green-500',
    'vegetarian': 'border-yellow-400',
    'meat': 'border-red-500',
    'impromptu': 'border-dashed border-gray-500',
};

// ======================================
// PRE-INITIALIZED DAY DATA
// ======================================
export interface PreInitializedDayData {
    layer1Segments: Layer1Segment[];
    placedEvents: PlacedEvent[];
}

// Helper to create hotel segment
const createHotelSegment = (hotelId: string, hotelName: string, color: string): LocationSegment => ({
    id: hotelId,
    type: 'location',
    locationName: hotelName,
    startTime: '08:00',
    endTime: '22:00',
    color,
});

// Helper to create commute segment
const createCommute = (
    id: string,
    fromId: string,
    toId: string,
    startTime: string,
    duration: number,
    mode: TransportMode = 'train'
): CommuteSegment => ({
    id,
    type: 'commute',
    fromLocationId: fromId,
    toLocationId: toId,
    transportMode: mode,
    startTime,
    endTime: addMinutes(startTime, duration),
    duration,
});

// Helper to add minutes to time
const addMinutes = (time: string, minutes: number): string => {
    const [h, m] = time.split(':').map(Number);
    const total = h * 60 + m + minutes;
    return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};

// Day 1: Delhi -> Zurich, Münsingen & Thun
export const DAY_1_DATA: PreInitializedDayData = {
    layer1Segments: [
        { id: "loc-d1-airport", type: 'location', locationName: "Zurich Airport", startTime: "06:20", endTime: "07:30", color: "#374151" },
        createCommute("commute-d1-1", "loc-d1-airport", "loc-d1-munsingen", "07:30", 90),
        { id: "loc-d1-munsingen", type: 'location', locationName: "Hotel Münsingen", startTime: "09:00", endTime: "12:30", color: "#1e3a5f" },
        createCommute("commute-d1-2", "loc-d1-munsingen", "loc-d1-thun", "12:30", 15),
        { id: "loc-d1-thun", type: 'location', locationName: "Thun Old Town", startTime: "12:45", endTime: "17:00", color: "#7c3aed" },
        createCommute("commute-d1-3", "loc-d1-thun", "loc-d1-munsingen-eve", "17:00", 15),
        { id: "loc-d1-munsingen-eve", type: 'location', locationName: "Hotel Münsingen", startTime: "17:15", endTime: "22:00", color: "#1e3a5f" },
    ],
    placedEvents: [
        { id: "pe-d1-1", sourceId: "act-flight-arrival", sourceType: "activity", parentLayer1Id: "loc-d1-airport", startTime: "06:20", endTime: "07:20", title: "Flight Arrival (LX 147)", borderColor: "border-blue-400" },
        { id: "pe-d1-2", sourceId: "act-schloss-munsingen", sourceType: "activity", parentLayer1Id: "loc-d1-munsingen", startTime: "10:00", endTime: "11:00", title: "Schloss Münsingen", borderColor: "border-blue-400", image: "https://images.unsplash.com/photo-1533929736458-ca588d08c8be?w=300&h=200&fit=crop" },
        { id: "pe-d1-3", sourceId: "act-thun-altstadt", sourceType: "activity", parentLayer1Id: "loc-d1-thun", startTime: "13:00", endTime: "15:00", title: "Thun Old Town", borderColor: "border-blue-400", image: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?w=300&h=200&fit=crop" },
    ],
};

// Day 2: Interlaken & Brienz
export const DAY_2_DATA: PreInitializedDayData = {
    layer1Segments: [
        { id: "loc-d2-hotel", type: 'location', locationName: "Hotel Interlaken", startTime: "08:00", endTime: "09:00", color: "#1e3a5f" },
        createCommute("commute-d2-1", "loc-d2-hotel", "loc-d2-interlaken", "09:00", 45),
        { id: "loc-d2-interlaken", type: 'location', locationName: "Interlaken Ost", startTime: "09:45", endTime: "10:30", color: "#0d9488" },
        createCommute("commute-d2-2", "loc-d2-interlaken", "loc-d2-brienz", "10:30", 60, 'cable-car'),
        { id: "loc-d2-brienz", type: 'location', locationName: "Brienz", startTime: "11:30", endTime: "14:00", color: "#059669" },
        createCommute("commute-d2-3", "loc-d2-brienz", "loc-d2-interlaken2", "14:00", 60, 'cable-car'),
        { id: "loc-d2-interlaken2", type: 'location', locationName: "Interlaken Ost", startTime: "15:00", endTime: "16:00", color: "#0d9488" },
        createCommute("commute-d2-4", "loc-d2-interlaken2", "loc-d2-harder", "16:00", 15, 'cable-car'),
        { id: "loc-d2-harder", type: 'location', locationName: "Harder Kulm", startTime: "16:15", endTime: "19:00", color: "#d97706" },
        createCommute("commute-d2-5", "loc-d2-harder", "loc-d2-hotel-eve", "19:00", 60),
        { id: "loc-d2-hotel-eve", type: 'location', locationName: "Hotel Interlaken", startTime: "20:00", endTime: "22:00", color: "#1e3a5f" },
    ],
    placedEvents: [
        { id: "pe-d2-1", sourceId: "act-brienz-cruise", sourceType: "activity", parentLayer1Id: "loc-d2-brienz", startTime: "11:30", endTime: "13:00", title: "Lake Brienz Boat Cruise", borderColor: "border-blue-400", image: "https://images.unsplash.com/photo-1527668752968-14dc70a27c95?w=300&h=200&fit=crop" },
        { id: "pe-d2-2", sourceId: "act-brunngasse", sourceType: "activity", parentLayer1Id: "loc-d2-brienz", startTime: "13:00", endTime: "13:45", title: "Walk Brunngasse", borderColor: "border-blue-400", image: "https://images.unsplash.com/photo-1594583388647-364ea6532257?w=300&h=200&fit=crop" },
        { id: "pe-d2-3", sourceId: "act-harder-kulm", sourceType: "activity", parentLayer1Id: "loc-d2-harder", startTime: "16:30", endTime: "18:30", title: "Harder Kulm Sunset", borderColor: "border-orange-500", image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=200&fit=crop" },
    ],
};

// Day 3: Grindelwald
export const DAY_3_DATA: PreInitializedDayData = {
    layer1Segments: [
        { id: "loc-d3-hotel", type: 'location', locationName: "Hotel Grindelwald", startTime: "08:00", endTime: "08:30", color: "#1e3a5f" },
        createCommute("commute-d3-1", "loc-d3-hotel", "loc-d3-grindelwald", "08:30", 90),
        { id: "loc-d3-grindelwald", type: 'location', locationName: "Grindelwald", startTime: "10:00", endTime: "10:30", color: "#0d9488" },
        createCommute("commute-d3-2", "loc-d3-grindelwald", "loc-d3-first", "10:30", 25, 'cable-car'),
        { id: "loc-d3-first", type: 'location', locationName: "Grindelwald First", startTime: "10:55", endTime: "12:30", color: "#ea580c" },
        createCommute("commute-d3-3", "loc-d3-first", "loc-d3-bachalp", "12:30", 60, 'walking'),
        { id: "loc-d3-bachalp", type: 'location', locationName: "Bachalpsee", startTime: "13:30", endTime: "15:00", color: "#0ea5e9" },
        createCommute("commute-d3-4", "loc-d3-bachalp", "loc-d3-bort", "15:00", 45, 'walking'),
        { id: "loc-d3-bort", type: 'location', locationName: "Bort Station", startTime: "15:45", endTime: "16:00", color: "#ea580c" },
        createCommute("commute-d3-5", "loc-d3-bort", "loc-d3-grindelwald2", "16:00", 30, 'cable-car'),
        { id: "loc-d3-grindelwald2", type: 'location', locationName: "Grindelwald", startTime: "16:30", endTime: "17:30", color: "#0d9488" },
        createCommute("commute-d3-6", "loc-d3-grindelwald2", "loc-d3-hotel-eve", "17:30", 90),
        { id: "loc-d3-hotel-eve", type: 'location', locationName: "Hotel Grindelwald", startTime: "19:00", endTime: "22:00", color: "#1e3a5f" },
    ],
    placedEvents: [
        { id: "pe-d3-1", sourceId: "act-first-cable-car", sourceType: "activity", parentLayer1Id: "loc-d3-grindelwald", startTime: "10:00", endTime: "10:30", title: "Cable Car to First", borderColor: "border-orange-500", image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=300&h=200&fit=crop" },
        { id: "pe-d3-2", sourceId: "act-cliff-walk", sourceType: "activity", parentLayer1Id: "loc-d3-first", startTime: "11:00", endTime: "11:45", title: "First Cliff Walk by Tissot", borderColor: "border-orange-500", image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=300&h=200&fit=crop" },
        { id: "pe-d3-3", sourceId: "act-bachalpsee-hike", sourceType: "activity", parentLayer1Id: "loc-d3-bachalp", startTime: "13:30", endTime: "15:00", title: "Bachalpsee Lake", borderColor: "border-orange-500", image: "https://images.unsplash.com/photo-1551632811-561732d1e306?w=300&h=200&fit=crop" },
        { id: "pe-d3-4", sourceId: "act-trottibike", sourceType: "activity", parentLayer1Id: "loc-d3-grindelwald2", startTime: "16:30", endTime: "17:15", title: "Trottibike Scooter Descent", borderColor: "border-orange-500", image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=300&h=200&fit=crop" },
    ],
};

// Day 4: Lauterbrunnen
export const DAY_4_DATA: PreInitializedDayData = {
    layer1Segments: [
        { id: "loc-d4-hotel", type: 'location', locationName: "Hotel Lauterbrunnen", startTime: "08:00", endTime: "08:30", color: "#1e3a5f" },
        createCommute("commute-d4-1", "loc-d4-hotel", "loc-d4-lauterbrunnen", "08:30", 60),
        { id: "loc-d4-lauterbrunnen", type: 'location', locationName: "Lauterbrunnen", startTime: "09:30", endTime: "12:00", color: "#059669" },
        createCommute("commute-d4-2", "loc-d4-lauterbrunnen", "loc-d4-murren", "12:00", 20, 'cable-car'),
        { id: "loc-d4-murren", type: 'location', locationName: "Mürren", startTime: "12:20", endTime: "13:30", color: "#7c3aed" },
        createCommute("commute-d4-3", "loc-d4-murren", "loc-d4-schilthorn", "13:30", 25, 'cable-car'),
        { id: "loc-d4-schilthorn", type: 'location', locationName: "Schilthorn Summit", startTime: "13:55", endTime: "16:30", color: "#dc2626" },
        createCommute("commute-d4-4", "loc-d4-schilthorn", "loc-d4-lauterbrunnen2", "16:30", 45, 'cable-car'),
        { id: "loc-d4-lauterbrunnen2", type: 'location', locationName: "Lauterbrunnen", startTime: "17:15", endTime: "18:00", color: "#059669" },
        createCommute("commute-d4-5", "loc-d4-lauterbrunnen2", "loc-d4-hotel-eve", "18:00", 60),
        { id: "loc-d4-hotel-eve", type: 'location', locationName: "Hotel Lauterbrunnen", startTime: "19:00", endTime: "22:00", color: "#1e3a5f" },
    ],
    placedEvents: [
        { id: "pe-d4-1", sourceId: "act-staubbach-falls", sourceType: "activity", parentLayer1Id: "loc-d4-lauterbrunnen", startTime: "09:45", endTime: "10:30", title: "Staubbach Falls", borderColor: "border-blue-400", image: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=300&h=200&fit=crop" },
        { id: "pe-d4-2", sourceId: "act-trummelbach", sourceType: "activity", parentLayer1Id: "loc-d4-lauterbrunnen", startTime: "10:30", endTime: "12:00", title: "Trümmelbach Falls", borderColor: "border-orange-500", image: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=300&h=200&fit=crop" },
        { id: "pe-d4-3", sourceId: "act-murren-explore", sourceType: "activity", parentLayer1Id: "loc-d4-murren", startTime: "12:30", endTime: "13:30", title: "Explore Mürren", borderColor: "border-blue-400", image: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?w=300&h=200&fit=crop" },
        { id: "pe-d4-4", sourceId: "act-schilthorn", sourceType: "activity", parentLayer1Id: "loc-d4-schilthorn", startTime: "14:00", endTime: "16:00", title: "Schilthorn (Piz Gloria)", borderColor: "border-orange-500", image: "https://images.unsplash.com/photo-1458668383970-8ddd3927deed?w=300&h=200&fit=crop" },
        { id: "pe-d4-5", sourceId: "meal-piz-gloria", sourceType: "meal", parentLayer1Id: "loc-d4-schilthorn", startTime: "14:30", endTime: "15:45", title: "Lunch at Piz Gloria", borderColor: "border-yellow-400", image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=300&h=200&fit=crop" },
    ],
};

// Day 5: Lucerne
export const DAY_5_DATA: PreInitializedDayData = {
    layer1Segments: [
        { id: "loc-d5-hotel-old", type: 'location', locationName: "Hotel Münsingen", startTime: "08:00", endTime: "09:00", color: "#1e3a5f" },
        createCommute("commute-d5-1", "loc-d5-hotel-old", "loc-d5-lucerne", "09:00", 75),
        { id: "loc-d5-lucerne", type: 'location', locationName: "Lucerne", startTime: "10:15", endTime: "20:00", color: "#0d9488" },
        createCommute("commute-d5-2", "loc-d5-lucerne", "loc-d5-hotel", "20:00", 15, 'walking'),
        { id: "loc-d5-hotel", type: 'location', locationName: "Hotel Lucerne", startTime: "20:15", endTime: "22:00", color: "#1e3a5f" },
    ],
    placedEvents: [
        { id: "pe-d5-1", sourceId: "act-chapel-bridge", sourceType: "activity", parentLayer1Id: "loc-d5-lucerne", startTime: "10:30", endTime: "11:00", title: "Chapel Bridge", borderColor: "border-blue-400", image: "https://images.unsplash.com/photo-1515488764276-beab7607c1e6?w=300&h=200&fit=crop" },
        { id: "pe-d5-2", sourceId: "act-old-town-lucerne", sourceType: "activity", parentLayer1Id: "loc-d5-lucerne", startTime: "11:00", endTime: "12:30", title: "Lucerne Old Town Walk", borderColor: "border-blue-400", image: "https://images.unsplash.com/photo-1527668752968-14dc70a27c95?w=300&h=200&fit=crop" },
        { id: "pe-d5-3", sourceId: "act-glacier-garden", sourceType: "activity", parentLayer1Id: "loc-d5-lucerne", startTime: "14:00", endTime: "15:00", title: "Glacier Garden", borderColor: "border-blue-400", image: "https://images.unsplash.com/photo-1580234811497-9df7fd2f357e?w=300&h=200&fit=crop" },
        { id: "pe-d5-4", sourceId: "act-lion-monument", sourceType: "activity", parentLayer1Id: "loc-d5-lucerne", startTime: "15:30", endTime: "16:00", title: "Lion Monument", borderColor: "border-blue-400", image: "https://images.unsplash.com/photo-1594583388647-364ea6532257?w=300&h=200&fit=crop" },
    ],
};

// Day 6: Zurich
export const DAY_6_DATA: PreInitializedDayData = {
    layer1Segments: [
        { id: "loc-d6-hotel-old", type: 'location', locationName: "Hotel Lucerne", startTime: "08:00", endTime: "09:00", color: "#1e3a5f" },
        createCommute("commute-d6-1", "loc-d6-hotel-old", "loc-d6-zurich", "09:00", 50),
        { id: "loc-d6-zurich", type: 'location', locationName: "Zurich", startTime: "09:50", endTime: "19:00", color: "#6366f1" },
        createCommute("commute-d6-2", "loc-d6-zurich", "loc-d6-hotel", "19:00", 20),
        { id: "loc-d6-hotel", type: 'location', locationName: "Hotel Zurich", startTime: "19:20", endTime: "22:00", color: "#1e3a5f" },
    ],
    placedEvents: [
        { id: "pe-d6-1", sourceId: "act-lindt-chocolate", sourceType: "activity", parentLayer1Id: "loc-d6-zurich", startTime: "10:00", endTime: "12:00", title: "Lindt Home of Chocolate", borderColor: "border-blue-400", image: "https://images.unsplash.com/photo-1481391319762-47dff72954d9?w=300&h=200&fit=crop" },
        { id: "pe-d6-2", sourceId: "act-zurich-altstadt", sourceType: "activity", parentLayer1Id: "loc-d6-zurich", startTime: "13:00", endTime: "15:00", title: "Zurich Altstadt", borderColor: "border-blue-400", image: "https://images.unsplash.com/photo-1515488764276-beab7607c1e6?w=300&h=200&fit=crop" },
        { id: "pe-d6-3", sourceId: "act-grossmunster", sourceType: "activity", parentLayer1Id: "loc-d6-zurich", startTime: "15:30", endTime: "16:30", title: "Grossmünster & Fraumünster", borderColor: "border-blue-400", image: "https://images.unsplash.com/photo-1620735692151-26a7e0748f5d?w=300&h=200&fit=crop" },
    ],
};

// Day 7: Departure
export const DAY_7_DATA: PreInitializedDayData = {
    layer1Segments: [
        { id: "loc-d7-hotel", type: 'location', locationName: "Hotel Zurich", startTime: "08:00", endTime: "10:00", color: "#1e3a5f" },
        createCommute("commute-d7-1", "loc-d7-hotel", "loc-d7-airport", "10:00", 30),
        { id: "loc-d7-airport", type: 'location', locationName: "Zurich Airport", startTime: "10:30", endTime: "14:00", color: "#374151" },
    ],
    placedEvents: [
        { id: "pe-d7-1", sourceId: "act-checkout-zurich", sourceType: "activity", parentLayer1Id: "loc-d7-hotel", startTime: "08:00", endTime: "09:00", title: "Hotel Checkout", borderColor: "border-blue-400" },
        { id: "pe-d7-2", sourceId: "act-flight-departure", sourceType: "activity", parentLayer1Id: "loc-d7-airport", startTime: "12:10", endTime: "13:10", title: "Flight Departure (LX 146)", borderColor: "border-blue-400" },
    ],
};

// Combined pre-initialized data
export const PRE_INITIALIZED_DAYS: Record<string, PreInitializedDayData> = {
    "day-1": DAY_1_DATA,
    "day-2": DAY_2_DATA,
    "day-3": DAY_3_DATA,
    "day-4": DAY_4_DATA,
    "day-5": DAY_5_DATA,
    "day-6": DAY_6_DATA,
    "day-7": DAY_7_DATA,
};

// ======================================
// HELPER FUNCTIONS
// ======================================

export function getActivityBorderColor(type: ActivityType): string {
    return ACTIVITY_BORDER_COLORS[type] || 'border-gray-400';
}

export function getMealBorderColor(type: MealType): string {
    return MEAL_BORDER_COLORS[type] || 'border-gray-400';
}

export function getActivitiesForLocation(locationId: string): ItineraryActivity[] {
    return MOCK_ACTIVITIES.filter(
        a => a.locationId === locationId || a.locationId === 'any'
    );
}

export function getMealsForLocation(locationId: string): ItineraryMeal[] {
    return MOCK_MEALS.filter(
        m => m.locationId === locationId || m.locationId === 'any'
    );
}

export function getCommuteDuration(mode: TransportMode): number {
    return COMMUTE_DURATIONS[mode] || 35;
}

export function formatDuration(minutes: number): string {
    if (minutes < 60) {
        return `${minutes} min`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (mins === 0) {
        return `${hours}h`;
    }
    return `${hours}h ${mins}m`;
}

export function getDayConfig(dayId: string): DayConfig | undefined {
    return DAY_CONFIGS.find(d => d.dayId === dayId);
}

export function formatDateDisplay(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
    });
}
