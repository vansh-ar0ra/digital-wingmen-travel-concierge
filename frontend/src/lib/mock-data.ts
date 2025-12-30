/**
 * Centralized Mock Data for Travel Concierge Demo
 * 
 * This file contains all mock data for destinations, flights, hotels, activities,
 * and AI conversation templates used across the application.
 */

// =============================================================================
// DESTINATION DATA
// =============================================================================

export interface DestinationData {
    id: string;
    name: string;
    country: string;
    emoji: string;
    image: string;
    description: string;
    highlights: string[];
    rating: number;
    currency: string;
    timezone: string;
}

export const DESTINATIONS: Record<string, DestinationData> = {
    switzerland: {
        id: "switzerland",
        name: "Switzerland",
        country: "Switzerland",
        emoji: "🇨🇭",
        image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=800&q=80",
        description: "Alpine paradise with stunning lakes, charming old towns, scenic train journeys, and world-class adventure.",
        highlights: ["Swiss Alps", "Lake Brienz & Thun", "Scenic Trains", "Chocolate & Cheese"],
        rating: 4.9,
        currency: "CHF",
        timezone: "Europe/Zurich",
    },
    slovenia: {
        id: "slovenia",
        name: "Slovenia",
        country: "Slovenia",
        emoji: "🇸🇮",
        image: "https://images.unsplash.com/photo-1508264165352-258a6c47c4b2?auto=format&fit=crop&w=800&q=80",
        description: "Julian Alps at their finest—turquoise rivers, limestone peaks, and alpine lakes like Bled and Bohinj within reach.",
        highlights: ["Julian Alps", "Soča River", "Lake Bled & Lake Bohinj"],
        rating: 4.8,
        currency: "EUR",
        timezone: "Europe/Ljubljana",
    },
    italy: {
        id: "italy",
        name: "Italy",
        country: "Italy",
        emoji: "🇮🇹",
        image: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=800&q=80",
        description: "From the Dolomites to the Amalfi Coast—world-class cuisine, art, and alpine adventures await.",
        highlights: ["Dolomite Peaks", "Italian Cuisine", "Historic Cities"],
        rating: 4.8,
        currency: "EUR",
        timezone: "Europe/Rome",
    },
    austria: {
        id: "austria",
        name: "Austria",
        country: "Austria",
        emoji: "🇦🇹",
        image: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=800&q=80",
        description: "Imperial history meets alpine adventure in the heart of Europe.",
        highlights: ["Tyrolean Alps", "Vienna & Salzburg", "Sound of Music Country"],
        rating: 4.7,
        currency: "EUR",
        timezone: "Europe/Vienna",
    },
    france: {
        id: "france",
        name: "France",
        country: "France",
        emoji: "🇫🇷",
        image: "https://images.unsplash.com/photo-1519817650390-64a93db511aa?auto=format&fit=crop&w=800&q=80",
        description: "From Mont Blanc to the Riviera—legendary cuisine, culture, and alpine adventures.",
        highlights: ["Mont Blanc", "French Alps", "Art & Culture"],
        rating: 4.9,
        currency: "EUR",
        timezone: "Europe/Paris",
    },
    norway: {
        id: "norway",
        name: "Norway",
        country: "Norway",
        emoji: "🇳🇴",
        image: "https://images.unsplash.com/photo-1508261306211-45a1c5c2a5c6?auto=format&fit=crop&w=800&q=80",
        description: "Dramatic fjords, Arctic archipelagos, fishing villages, and aurora potential in shoulder seasons.",
        highlights: ["Fjords", "Northern Lights", "Midnight Sun"],
        rating: 4.9,
        currency: "NOK",
        timezone: "Europe/Oslo",
    },
};

// =============================================================================
// FLIGHT DATA
// =============================================================================

export interface FlightOption {
    id: string;
    airline: string;
    flightNumber: string;
    departureTime: string;
    arrivalTime: string;
    departureAirport: string;
    arrivalAirport: string;
    duration: string;
    price: number;
    stops: number;
    cabinClass: string;
    logo?: string;
}

export const FLIGHTS_BY_DESTINATION: Record<string, FlightOption[]> = {
    switzerland: [
        {
            id: "lx-147",
            airline: "Swiss Air",
            flightNumber: "LX 147",
            departureTime: "01:05",
            arrivalTime: "06:20",
            departureAirport: "DEL",
            arrivalAirport: "ZRH",
            duration: "8h 45m",
            price: 280,
            stops: 0,
            cabinClass: "Economy",
        },
        {
            id: "ai-119",
            airline: "Air India",
            flightNumber: "AI 7713",
            departureTime: "01:05",
            arrivalTime: "06:20",
            departureAirport: "DEL",
            arrivalAirport: "ZRH",
            duration: "8h 45m",
            price: 556,
            stops: 0,
            cabinClass: "Economy",
        },
        {
            id: "qr-571",
            airline: "Qatar Airways",
            flightNumber: "QR 4771",
            departureTime: "04:20",
            arrivalTime: "14:20",
            departureAirport: "DEL",
            arrivalAirport: "ZRH",
            duration: "13h 30m",
            price: 265,
            stops: 1,
            cabinClass: "Economy",
        },
        {
            id: "ek-511",
            airline: "Emirates",
            flightNumber: "EK 513",
            departureTime: "04:25",
            arrivalTime: "13:20",
            departureAirport: "DEL",
            arrivalAirport: "ZRH",
            duration: "12h 25m",
            price: 289,
            stops: 1,
            cabinClass: "Economy",
        },
        {
            id: "lh-761",
            airline: "Lufthansa",
            flightNumber: "LH 763",
            departureTime: "01:45",
            arrivalTime: "08:40",
            departureAirport: "DEL",
            arrivalAirport: "ZRH",
            duration: "10h 25m",
            price: 276,
            stops: 1,
            cabinClass: "Economy",
        },
    ],
    italy: [
        {
            id: "az-456",
            airline: "Alitalia",
            flightNumber: "AZ 456",
            departureTime: "09:00",
            arrivalTime: "16:30",
            departureAirport: "DEL",
            arrivalAirport: "FCO",
            duration: "10h 30m",
            price: 395,
            stops: 0,
            cabinClass: "Economy",
        },
    ],
    austria: [
        {
            id: "os-123",
            airline: "Austrian Airlines",
            flightNumber: "OS 123",
            departureTime: "11:00",
            arrivalTime: "18:30",
            departureAirport: "DEL",
            arrivalAirport: "VIE",
            duration: "9h 30m",
            price: 410,
            stops: 0,
            cabinClass: "Economy",
        },
        {
            id: "lh-456",
            airline: "Lufthansa",
            flightNumber: "LH 456",
            departureTime: "15:30",
            arrivalTime: "22:00",
            departureAirport: "DEL",
            arrivalAirport: "VIE",
            duration: "10h 30m",
            price: 495,
            stops: 1,
            cabinClass: "Premium Economy",
        },
    ],
    slovenia: [
        {
            id: "lh-101",
            airline: "Lufthansa",
            flightNumber: "LH 101",
            departureTime: "09:15",
            arrivalTime: "17:45",
            departureAirport: "DEL",
            arrivalAirport: "LJU",
            duration: "12h 30m",
            price: 445,
            stops: 1,
            cabinClass: "Economy",
        },
        {
            id: "af-432",
            airline: "Air France",
            flightNumber: "AF 432",
            departureTime: "17:30",
            arrivalTime: "08:10",
            departureAirport: "DEL",
            arrivalAirport: "LJU",
            duration: "13h 40m",
            price: 530,
            stops: 1,
            cabinClass: "Premium Economy",
        },
    ],
    france: [
        {
            id: "af-90",
            airline: "Air France",
            flightNumber: "AF 90",
            departureTime: "08:00",
            arrivalTime: "15:10",
            departureAirport: "DEL",
            arrivalAirport: "CDG",
            duration: "9h 10m",
            price: 410,
            stops: 0,
            cabinClass: "Economy",
        },
        {
            id: "ai-143",
            airline: "Air India",
            flightNumber: "AI 143",
            departureTime: "16:30",
            arrivalTime: "23:50",
            departureAirport: "DEL",
            arrivalAirport: "CDG",
            duration: "9h 20m",
            price: 375,
            stops: 0,
            cabinClass: "Economy",
        },
    ],
    norway: [
        {
            id: "sk-550",
            airline: "SAS",
            flightNumber: "SK 550",
            departureTime: "07:45",
            arrivalTime: "18:30",
            departureAirport: "DEL",
            arrivalAirport: "OSL",
            duration: "10h 45m",
            price: 510,
            stops: 1,
            cabinClass: "Economy",
        },
        {
            id: "lh-777",
            airline: "Lufthansa",
            flightNumber: "LH 777",
            departureTime: "18:10",
            arrivalTime: "09:05",
            departureAirport: "DEL",
            arrivalAirport: "OSL",
            duration: "10h 55m",
            price: 435,
            stops: 1,
            cabinClass: "Economy",
        },
    ],
};

// Return flights (ZRH -> DEL)
export const RETURN_FLIGHTS_BY_DESTINATION: Record<string, FlightOption[]> = {
    switzerland: [
        {
            id: "lx-146",
            airline: "Swiss Air",
            flightNumber: "LX 146",
            departureTime: "12:10",
            arrivalTime: "23:35",
            departureAirport: "ZRH",
            arrivalAirport: "DEL",
            duration: "7h 55m",
            price: 518,
            stops: 0,
            cabinClass: "Economy",
        },
        {
            id: "ai-120",
            airline: "Air India",
            flightNumber: "AI 7714",
            departureTime: "12:10",
            arrivalTime: "23:35",
            departureAirport: "ZRH",
            arrivalAirport: "DEL",
            duration: "7h 55m",
            price: 1169,
            stops: 0,
            cabinClass: "Economy",
        },
        {
            id: "qr-94",
            airline: "Qatar Airways",
            flightNumber: "QR 96",
            departureTime: "16:40",
            arrivalTime: "08:45",
            departureAirport: "ZRH",
            arrivalAirport: "DEL",
            duration: "12h 35m",
            price: 801,
            stops: 1,
            cabinClass: "Economy",
        },
        {
            id: "tk-1914",
            airline: "Turkish Airlines",
            flightNumber: "TK 1914",
            departureTime: "15:10",
            arrivalTime: "04:50",
            departureAirport: "ZRH",
            arrivalAirport: "DEL",
            duration: "10h 10m",
            price: 573,
            stops: 1,
            cabinClass: "Economy",
        },
        {
            id: "lh-2369",
            airline: "Lufthansa",
            flightNumber: "LH 5763",
            departureTime: "09:30",
            arrivalTime: "23:55",
            departureAirport: "ZRH",
            arrivalAirport: "DEL",
            duration: "10h 55m",
            price: 512,
            stops: 1,
            cabinClass: "Economy",
        },
    ],
};

// =============================================================================
// HOTEL DATA
// =============================================================================

export interface HotelOption {
    id: string;
    name: string;
    address: string;
    rating: number;
    reviewCount: number;
    pricePerNight: number;
    image: string;
    amenities: string[];
    distanceFromCenter: string;
}

export interface RoomOption {
    id: string;
    name: string;
    description: string;
    bedType: string;
    maxGuests: number;
    pricePerNight: number;
    available: boolean;
    amenities: string[];
}

export const HOTELS_BY_DESTINATION: Record<string, HotelOption[]> = {
    switzerland: [
        {
            id: "hotel-munsingen",
            name: "Old Chalet Apartment",
            address: "Tägertschistrasse 9 1, Münsingen, Canton of Bern 3110, Switzerland",
            rating: 4.6,
            reviewCount: 128,
            pricePerNight: 145,
            image: "/Old Chalet Munsingen.jpg",
            amenities: ["wifi", "kitchen", "mountain_view", "parking"],
            distanceFromCenter: "0.3 km",
        },
        {
            id: "hotel-lucerne",
            name: "Barabas-Hostel",
            address: "Löwengraben 18, 6004, Lucerne, Switzerland",
            rating: 4.3,
            reviewCount: 892,
            pricePerNight: 85,
            image: "/Barabas-Hotel Lucerne.jpg",
            amenities: ["wifi", "breakfast", "bar"],
            distanceFromCenter: "0.2 km",
        },
        {
            id: "hotel-zurich",
            name: "MEININGER Hotel Zürich Greencity",
            address: "Maneggstrasse 47, 8041 Zürich, Switzerland",
            rating: 4.2,
            reviewCount: 1456,
            pricePerNight: 120,
            image: "/Meininger Zurich.jpg",
            amenities: ["wifi", "breakfast", "bar", "game_room"],
            distanceFromCenter: "3.5 km",
        },
    ],
    italy: [
        {
            id: "hotel-cortina-1",
            name: "Cristallo Resort & Spa",
            address: "Via Rinaldo Menardi 42, Cortina",
            rating: 5,
            reviewCount: 987,
            pricePerNight: 225,
            image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80",
            amenities: ["wifi", "pool", "spa", "breakfast", "ski-in"],
            distanceFromCenter: "0.5 km",
        },
        {
            id: "hotel-cortina-2",
            name: "Hotel de la Poste",
            address: "Piazza Roma 14, Cortina",
            rating: 4,
            reviewCount: 654,
            pricePerNight: 165,
            image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=400&q=80",
            amenities: ["wifi", "breakfast", "restaurant"],
            distanceFromCenter: "0.1 km",
        },
    ],
    austria: [
        {
            id: "hotel-inn-1",
            name: "Grand Hotel Europa",
            address: "Südtiroler Platz 2, Innsbruck",
            rating: 5,
            reviewCount: 1123,
            pricePerNight: 195,
            image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80",
            amenities: ["wifi", "spa", "breakfast", "restaurant"],
            distanceFromCenter: "0.1 km",
        },
        {
            id: "hotel-inn-2",
            name: "Hotel Innsbruck",
            address: "Innrain 3, Innsbruck",
            rating: 4,
            reviewCount: 756,
            pricePerNight: 125,
            image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=400&q=80",
            amenities: ["wifi", "breakfast"],
            distanceFromCenter: "0.3 km",
        },
    ],
    slovenia: [
        {
            id: "slovenia-1",
            name: "Lake Bled Boutique Hotel",
            address: "Cesta svobode 15, Bled",
            rating: 4.7,
            reviewCount: 640,
            pricePerNight: 135,
            image: "https://images.unsplash.com/photo-1520256862855-398228c41684?auto=format&fit=crop&w=400&q=80",
            amenities: ["wifi", "breakfast", "lake_view"],
            distanceFromCenter: "0.4 km",
        },
        {
            id: "slovenia-2",
            name: "Bohinj Alpine Lodge",
            address: "Ribčev Laz 30, Bohinj",
            rating: 4.6,
            reviewCount: 420,
            pricePerNight: 110,
            image: "https://images.unsplash.com/photo-1470777636359-ffd92a2c1f8e?auto=format&fit=crop&w=400&q=80",
            amenities: ["wifi", "breakfast", "spa"],
            distanceFromCenter: "1.2 km",
        },
    ],
    france: [
        {
            id: "france-1",
            name: "Hotel Mont Blanc Chamonix",
            address: "62 Allée du Majestic, Chamonix",
            rating: 4.8,
            reviewCount: 980,
            pricePerNight: 175,
            image: "https://images.unsplash.com/photo-1519817650390-64a93db511aa?auto=format&fit=crop&w=400&q=80",
            amenities: ["wifi", "pool", "spa", "breakfast"],
            distanceFromCenter: "0.2 km",
        },
        {
            id: "france-2",
            name: "Alpina Lodge",
            address: "79 Avenue du Mont-Blanc, Chamonix",
            rating: 4.4,
            reviewCount: 560,
            pricePerNight: 120,
            image: "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=400&q=80",
            amenities: ["wifi", "breakfast"],
            distanceFromCenter: "0.6 km",
        },
    ],
    norway: [
        {
            id: "norway-1",
            name: "Rorbuer Sea Cabins",
            address: "Reine, Lofoten",
            rating: 4.9,
            reviewCount: 710,
            pricePerNight: 260,
            image: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=400&q=80",
            amenities: ["wifi", "breakfast", "sea_view"],
            distanceFromCenter: "0.3 km",
        },
        {
            id: "norway-2",
            name: "Arctic Aurora Lodge",
            address: "Svolvær, Lofoten",
            rating: 4.7,
            reviewCount: 380,
            pricePerNight: 230,
            image: "https://images.unsplash.com/photo-1519817650390-64a93db511ab?auto=format&fit=crop&w=400&q=80",
            amenities: ["wifi", "breakfast", "spa"],
            distanceFromCenter: "1.0 km",
        },
    ],
};

export const ROOMS: RoomOption[] = [
    {
        id: "room-1",
        name: "Deluxe Mountain View",
        description: "Spacious room with stunning mountain views",
        bedType: "King Bed",
        maxGuests: 2,
        pricePerNight: 450,
        available: true,
        amenities: ["Mountain View", "Mini Bar", "Room Service"],
    },
    {
        id: "room-2",
        name: "Standard Double",
        description: "Comfortable room with modern amenities",
        bedType: "Queen Bed",
        maxGuests: 2,
        pricePerNight: 320,
        available: true,
        amenities: ["City View", "Coffee Maker"],
    },
    {
        id: "room-3",
        name: "Family Suite",
        description: "Spacious suite perfect for families",
        bedType: "2 Queen Beds",
        maxGuests: 4,
        pricePerNight: 580,
        available: true,
        amenities: ["Mountain View", "Separate Living Area", "Mini Kitchen"],
    },
];

// =============================================================================
// NEARBY CITIES DATA (for City Discovery during Hotels phase)
// =============================================================================

export interface CityInfo {
    id: string;        // slug id (e.g., "zermatt", "thun")
    name: string;      // Display name
    description: string; // Short 1–2 line blurb
    image: string;     // Hero image
    highlights?: string[]; // Attractions, landmarks, vibe points
    coordinates?: { lat: number; lng: number };
}

export const NEARBY_CITIES: Record<string, CityInfo[]> = {
    switzerland: [
        {
            id: "munsingen",
            name: "Münsingen",
            description: "Charming Swiss village with historic castle and alpine views.",
            image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80",
            coordinates: { lat: 46.8742, lng: 7.5600 },
            highlights: ["Schloss Münsingen", "Rural Switzerland", "Easy train access"],
        },
        {
            id: "thun",
            name: "Thun",
            description: "Lakefront old town with castle views and relaxed cafés.",
            image: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80",
            highlights: ["Lake Thun promenades", "Schloss Thun castle", "Altstadt"],
            coordinates: { lat: 46.7580, lng: 7.6280 },
        },
        {
            id: "interlaken",
            name: "Interlaken",
            description: "Adventure hub between two lakes with mountain access.",
            image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80",
            highlights: ["Jungfraujoch", "Paragliding", "Lake Brienz & Thun"],
            coordinates: { lat: 46.6863, lng: 7.8632 },
        },
        {
            id: "brienz",
            name: "Brienz",
            description: "Charming lakeside village famous for woodcarving and boat cruises.",
            image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80",
            highlights: ["Lake Brienz Cruise", "Brunngasse", "Woodcarving heritage"],
            coordinates: { lat: 46.7569, lng: 8.0285 },
        },
        {
            id: "grindelwald",
            name: "Grindelwald",
            description: "Eiger North Face views and alpine meadows.",
            image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80",
            highlights: ["Eiger", "First Cliff Walk", "Bachalpsee"],
            coordinates: { lat: 46.6244, lng: 8.0344 },
        },
        {
            id: "lauterbrunnen",
            name: "Lauterbrunnen",
            description: "Valley of 72 waterfalls with stunning alpine scenery.",
            image: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80",
            highlights: ["Staubbach Falls", "Trümmelbach Falls", "Valley views"],
            coordinates: { lat: 46.5934, lng: 7.9087 },
        },
        {
            id: "murren",
            name: "Mürren",
            description: "Car-free mountain village with spectacular views.",
            image: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
            highlights: ["Alpine charm", "Cable car access", "Schilthorn gateway"],
            coordinates: { lat: 46.5592, lng: 7.8929 },
        },
        {
            id: "schilthorn",
            name: "Schilthorn",
            description: "James Bond summit with 360° panorama and Piz Gloria restaurant.",
            image: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
            highlights: ["Piz Gloria", "360° Panorama", "James Bond experience"],
            coordinates: { lat: 46.5567, lng: 7.8350 },
        },
        {
            id: "lucerne",
            name: "Lucerne",
            description: "Medieval bridges, lake views, and mountain panoramas.",
            image: "https://images.unsplash.com/photo-1528909514045-2fa4ac7a08ba?auto=format&fit=crop&w=1200&q=80",
            highlights: ["Chapel Bridge", "Lake Lucerne", "Lion Monument"],
            coordinates: { lat: 47.0502, lng: 8.3093 },
        },
        {
            id: "zurich",
            name: "Zurich",
            description: "Cosmopolitan city with lake, old town, and vibrant culture.",
            image: "https://images.unsplash.com/photo-1528909514045-2fa4ac7a08ba?auto=format&fit=crop&w=1200&q=80",
            highlights: ["Lindt Home of Chocolate", "Bahnhofstrasse", "Grossmünster"],
            coordinates: { lat: 47.3769, lng: 8.5417 },
        },
    ],
    italy: [
        {
            id: "cortina",
            name: "Cortina d'Ampezzo",
            description: "Glamorous Dolomites base: chic village, epic peaks.",
            image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
            highlights: ["Tofane & Cinque Torri", "Alpine chic", "Rifugio dining"],
        },
        {
            id: "bolzano",
            name: "Bolzano",
            description: "Gateway to South Tyrol: museums, markets, and wine.",
            image: "https://images.unsplash.com/photo-1521335629791-ce4aec67dd53?auto=format&fit=crop&w=1200&q=80",
            highlights: ["Ötzi Museum", "Walther Square", "Wine routes"],
        },
    ],
    austria: [
        {
            id: "innsbruck",
            name: "Innsbruck",
            description: "Imperial roofs, alpine backdrops, and Tyrolean flair.",
            image: "https://images.unsplash.com/photo-1513708927929-9fae5b0b0f36?auto=format&fit=crop&w=1200&q=80",
            highlights: ["Golden Roof", "Nordkette cable car", "Old Town"],
        },
        {
            id: "salzburg",
            name: "Salzburg",
            description: "Mozart's birthplace with stunning baroque architecture.",
            image: "https://images.unsplash.com/photo-1528909514045-2fa4ac7a08ba?auto=format&fit=crop&w=1200&q=80",
            highlights: ["Hohensalzburg", "Sound of Music", "Old Town"],
        },
    ],
    slovenia: [
        {
            id: "bled",
            name: "Lake Bled",
            description: "Iconic island church and clifftop castle on a turquoise lake.",
            image: "https://images.unsplash.com/photo-1508261306211-45a1c5c2a5c7?auto=format&fit=crop&w=1200&q=80",
            highlights: ["Island Church", "Castle Views", "Lake Walk"],
        },
        {
            id: "bohinj",
            name: "Lake Bohinj",
            description: "Quieter, wilder alpine lake at the heart of Triglav National Park.",
            image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=80",
            highlights: ["Kayaking", "Hiking", "Waterfalls"],
        },
    ],
    france: [
        {
            id: "chamonix",
            name: "Chamonix",
            description: "Big-mountain base with lifts, guides, and lively après spots.",
            image: "https://images.unsplash.com/photo-1519817650390-64a93db511ac?auto=format&fit=crop&w=1200&q=80",
            highlights: ["Aiguille du Midi", "Mont Blanc Views", "Alpine Nightlife"],
        },
        {
            id: "annecy",
            name: "Annecy",
            description: "Storybook canals and a bright blue lake ringed by peaks.",
            image: "https://images.unsplash.com/photo-1528909514045-2fa4ac7a08bb?auto=format&fit=crop&w=1200&q=80",
            highlights: ["Old Town Canals", "Lake Annecy", "Cafés"],
        },
    ],
    norway: [
        {
            id: "reine",
            name: "Reine",
            description: "Postcard-perfect fishing village backed by jagged peaks.",
            image: "https://images.unsplash.com/photo-1508261306211-45a1c5c2a5c8?auto=format&fit=crop&w=1200&q=80",
            highlights: ["Fishing Cabins", "Fjord Views", "Hiking"],
        },
        {
            id: "svolvaer",
            name: "Svolvær",
            description: "Gateway town with galleries, harborfront dining, and sea safaris.",
            image: "https://images.unsplash.com/photo-1519817650390-64a93db511ad?auto=format&fit=crop&w=1200&q=80",
            highlights: ["Harborfront", "Sea Safaris", "Galleries"],
        },
    ],
};

// =============================================================================
// ACTIVITY DATA
// =============================================================================

export interface ActivityOption {
    id: string;
    title: string;
    description: string;
    duration: string;
    price: number;
    image: string;
    category: string;
}

export const ACTIVITIES_BY_DESTINATION: Record<string, Record<number, ActivityOption[]>> = {
    switzerland: {
        1: [
            {
                id: "zermatt-act-1-1",
                title: "Matterhorn Glacier Paradise",
                description: "Cable car to Europe's highest viewing platform at 3,883m",
                duration: "4 hours",
                price: 95,
                image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "zermatt-act-1-2",
                title: "Zermatt Village Walking Tour",
                description: "Explore the charming car-free village and its history",
                duration: "2 hours",
                price: 35,
                image: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=300&q=80",
                category: "Culture",
            },
            {
                id: "zermatt-act-1-3",
                title: "Indoor Climbing Gym Session",
                description: "Technique and safety with local instructors",
                duration: "2 hours",
                price: 40,
                image: "https://images.unsplash.com/photo-1520975682780-230c5f03d19a?auto=format&fit=crop&w=300&q=80",
                category: "Sports",
            },
            {
                id: "zermatt-act-1-4",
                title: "Boutique Shopping on Bahnhofstrasse",
                description: "Explore Swiss fashion, watches, and artisan shops",
                duration: "1.5 hours",
                price: 0,
                image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=300&q=80",
                category: "Shopping",
            },
            {
                id: "zermatt-act-1-5",
                title: "E‑Bike Matterhorn Loop",
                description: "Guided e‑bike ride with panoramic stops",
                duration: "3 hours",
                price: 65,
                image: "https://images.unsplash.com/photo-1509395176047-4f4c1f1b27a5?auto=format&fit=crop&w=300&q=80",
                category: "Motor",
            },
        ],
        2: [
            {
                id: "zermatt-act-2-1",
                title: "Gornergrat Railway Experience",
                description: "Scenic cog railway with panoramic Matterhorn views",
                duration: "3 hours",
                price: 75,
                image: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "zermatt-act-2-2",
                title: "Swiss Fondue Experience",
                description: "Traditional fondue dinner with local cheese and wine",
                duration: "2 hours",
                price: 65,
                image: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=300&q=80",
                category: "Food",
            },
            {
                id: "zermatt-act-2-3",
                title: "Ice Skating at Natural Rink",
                description: "Glide under alpine skies on a scenic outdoor rink",
                duration: "1.5 hours",
                price: 20,
                image: "https://images.unsplash.com/photo-1517458217682-9b0d0c7a99cd?auto=format&fit=crop&w=300&q=80",
                category: "Sports",
            },
            {
                id: "zermatt-act-2-4",
                title: "Local Artisan Market",
                description: "Handmade crafts, textiles, and gourmet treats",
                duration: "1 hour",
                price: 0,
                image: "https://images.unsplash.com/photo-1512436991641-6745aa7c2f32?auto=format&fit=crop&w=300&q=80",
                category: "Shopping",
            },
            {
                id: "zermatt-act-2-5",
                title: "Snowmobile Glacier Tour",
                description: "Guided ride across icy terrain with expert pilots",
                duration: "2 hours",
                price: 120,
                image: "https://images.unsplash.com/photo-1505052436270-3d98cafd1270?auto=format&fit=crop&w=300&q=80",
                category: "Motor",
            },
        ],
        3: [
            {
                id: "zermatt-act-3-1",
                title: "Five Lakes Hike",
                description: "Scenic 9km trail past five beautiful alpine lakes",
                duration: "5 hours",
                price: 20,
                image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=300&q=80",
                category: "Nature",
            },
            {
                id: "zermatt-act-3-2",
                title: "Swiss Chocolate Making Class",
                description: "Learn to craft authentic Swiss chocolates with local artisans",
                duration: "3 hours",
                price: 85,
                image: "https://images.unsplash.com/photo-1481391319762-47dff72954d9?auto=format&fit=crop&w=300&q=80",
                category: "Food",
            },
            {
                id: "zermatt-act-3-3",
                title: "Hörnlihütte Trail",
                description: "Classic approach to the Matterhorn base hut",
                duration: "4 hours",
                price: 25,
                image: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=300&q=80",
                category: "Hike",
            },
            {
                id: "zermatt-act-3-4",
                title: "Climbing Wall Training",
                description: "Strength and movement drills on indoor routes",
                duration: "1.5 hours",
                price: 30,
                image: "https://images.unsplash.com/photo-1549480017-d637d6facb22?auto=format&fit=crop&w=300&q=80",
                category: "Sports",
            },
            {
                id: "zermatt-act-3-5",
                title: "Outdoor Gear Outlet Shopping",
                description: "Find deals on alpine apparel and equipment",
                duration: "1 hour",
                price: 0,
                image: "https://images.unsplash.com/photo-1518546308966-3e0b1a8f612c?auto=format&fit=crop&w=300&q=80",
                category: "Shopping",
            },
        ],
        4: [
            {
                id: "zermatt-act-4-1",
                title: "Gornergrat Hike",
                description: "Iconic 3,089m trek with panoramic views of 29 peaks and glaciers",
                duration: "6 hours",
                price: 75,
                image: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "zermatt-act-4-2",
                title: "Matterhorn Museum",
                description: "Underground museum exploring the history of Matterhorn expeditions",
                duration: "2 hours",
                price: 25,
                image: "https://images.unsplash.com/photo-1543244532-2f474c66b3fa?auto=format&fit=crop&w=300&q=80",
                category: "Culture",
            },
            {
                id: "zermatt-act-4-3",
                title: "Alpine Spa Day",
                description: "Relax in thermal baths with mountain views",
                duration: "4 hours",
                price: 120,
                image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=300&q=80",
                category: "Wellness",
            },
            {
                id: "zermatt-act-4-4",
                title: "ATV Valley Tour",
                description: "Guided off‑road ride through forested trails",
                duration: "2 hours",
                price: 110,
                image: "https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=300&q=80",
                category: "Motor",
            },
            {
                id: "zermatt-act-4-5",
                title: "Trail Running Session",
                description: "Coach‑led run on scenic singletrack",
                duration: "1.5 hours",
                price: 25,
                image: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=300&q=80",
                category: "Sports",
            },
            {
                id: "zermatt-act-4-6",
                title: "Riffelsee Loop",
                description: "Lake circuit famed for Matterhorn reflections",
                duration: "3 hours",
                price: 15,
                image: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=300&q=80",
                category: "Hike",
            },
        ],
        5: [
            {
                id: "zermatt-act-5-1",
                title: "Sunrise Matterhorn Photography",
                description: "Early morning photography session capturing the iconic alpenglow",
                duration: "3 hours",
                price: 55,
                image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=300&q=80",
                category: "Nature",
            },
            {
                id: "zermatt-act-5-2",
                title: "Farewell Raclette Brunch",
                description: "Traditional Swiss raclette and regional specialties",
                duration: "2 hours",
                price: 45,
                image: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=300&q=80",
                category: "Food",
            },
            {
                id: "zermatt-act-5-3",
                title: "Luxury Watch Boutiques",
                description: "Explore premier Swiss timepiece stores",
                duration: "1 hour",
                price: 0,
                image: "https://images.unsplash.com/photo-1512314889357-7d3f3fbc1b9e?auto=format&fit=crop&w=300&q=80",
                category: "Shopping",
            },
            {
                id: "zermatt-act-5-4",
                title: "Mountain Bike Downhill",
                description: "Lift‑assisted trails with guide and gear",
                duration: "2 hours",
                price: 85,
                image: "https://images.unsplash.com/photo-1476480862126-9d2d2d1f4b83?auto=format&fit=crop&w=300&q=80",
                category: "Motor",
            },
            {
                id: "zermatt-act-5-5",
                title: "Paragliding Ground Training",
                description: "Intro to glider handling on gentle slopes",
                duration: "1.5 hours",
                price: 60,
                image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=300&q=80",
                category: "Sports",
            },
        ],
        6: [
            {
                id: "zermatt-act-6-1",
                title: "Rothorn Paradise Hike",
                description: "Stunning panoramic trail at 3,103m with glacier views",
                duration: "5 hours",
                price: 65,
                image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "zermatt-act-6-2",
                title: "Swiss Wine Tasting",
                description: "Sample rare Valais wines in a traditional cellar",
                duration: "2.5 hours",
                price: 75,
                image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=300&q=80",
                category: "Food",
            },
        ],
        7: [
            {
                id: "zermatt-act-7-1",
                title: "Ski or Snowboard Day Pass",
                description: "Full day on 360km of pistes across Zermatt-Cervinia",
                duration: "8 hours",
                price: 95,
                image: "https://images.unsplash.com/photo-1551524559-8af4e6624178?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "zermatt-act-7-2",
                title: "Mountaineering Workshop",
                description: "Learn alpine basics with certified guides",
                duration: "4 hours",
                price: 150,
                image: "https://images.unsplash.com/photo-1522163182402-834f871fd851?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
        ],
        8: [
            {
                id: "zermatt-act-8-1",
                title: "Glacier Express Day Trip",
                description: "Scenic train journey through the Swiss Alps",
                duration: "Full day",
                price: 180,
                image: "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "zermatt-act-8-2",
                title: "Cheese Factory Visit",
                description: "Watch traditional cheese-making and sample varieties",
                duration: "2 hours",
                price: 35,
                image: "https://images.unsplash.com/photo-1452195100486-9cc805987862?auto=format&fit=crop&w=300&q=80",
                category: "Food",
            },
        ],
        9: [
            {
                id: "zermatt-act-9-1",
                title: "Paragliding over Zermatt",
                description: "Tandem flight with Matterhorn backdrop",
                duration: "2 hours",
                price: 200,
                image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "zermatt-act-9-2",
                title: "Yoga & Meditation Retreat",
                description: "Mountain wellness session with alpine views",
                duration: "3 hours",
                price: 70,
                image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=300&q=80",
                category: "Wellness",
            },
        ],
        10: [
            {
                id: "zermatt-act-10-1",
                title: "Ice Climbing Experience",
                description: "Beginner-friendly ice wall climbing with gear",
                duration: "4 hours",
                price: 130,
                image: "https://images.unsplash.com/photo-1522163182402-834f871fd851?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "zermatt-act-10-2",
                title: "Private Chef Dinner",
                description: "Gourmet Swiss dinner prepared at your accommodation",
                duration: "3 hours",
                price: 250,
                image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=300&q=80",
                category: "Food",
            },
        ],
    },
    italy: {
        1: [
            {
                id: "cortina-act-1-1",
                title: "Tre Cime di Lavaredo Hike",
                description: "Iconic Dolomite peaks with breathtaking views",
                duration: "5 hours",
                price: 45,
                image: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "cortina-act-1-2",
                title: "Italian Cooking Class",
                description: "Learn to make fresh pasta and regional dishes",
                duration: "3 hours",
                price: 85,
                image: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=300&q=80",
                category: "Food",
            },
        ],
        2: [
            {
                id: "cortina-act-2-1",
                title: "Lagazuoi Cable Car",
                description: "Panoramic ride to WWII tunnels and viewpoints",
                duration: "4 hours",
                price: 55,
                image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "cortina-act-2-2",
                title: "Aperitivo Walk",
                description: "Evening stroll with Prosecco and cicchetti tasting",
                duration: "2 hours",
                price: 50,
                image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=300&q=80",
                category: "Food",
            },
        ],
        3: [
            {
                id: "cortina-act-3-1",
                title: "Cinque Torri Via Ferrata",
                description: "Beginner-friendly climbing route with stunning views",
                duration: "5 hours",
                price: 95,
                image: "https://images.unsplash.com/photo-1522163182402-834f871fd851?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "cortina-act-3-2",
                title: "Dolomiti Wellness Spa",
                description: "Alpine spa with mountain herb treatments",
                duration: "3 hours",
                price: 110,
                image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=300&q=80",
                category: "Wellness",
            },
        ],
        4: [
            {
                id: "cortina-act-4-1",
                title: "Ski Cortina Day Pass",
                description: "Access to 120km of slopes in the Dolomiti Superski area",
                duration: "8 hours",
                price: 85,
                image: "https://images.unsplash.com/photo-1551524559-8af4e6624178?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "cortina-act-4-2",
                title: "Rifugio Lunch Experience",
                description: "Traditional mountain hut lunch with polenta and game",
                duration: "3 hours",
                price: 55,
                image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=300&q=80",
                category: "Food",
            },
        ],
        5: [
            {
                id: "cortina-act-5-1",
                title: "Lake Braies Photo Tour",
                description: "Visit the iconic emerald lake in the Dolomites",
                duration: "4 hours",
                price: 65,
                image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=300&q=80",
                category: "Nature",
            },
            {
                id: "cortina-act-5-2",
                title: "Gelato Making Workshop",
                description: "Create your own Italian gelato flavors",
                duration: "2 hours",
                price: 60,
                image: "https://images.unsplash.com/photo-1481391319762-47dff72954d9?auto=format&fit=crop&w=300&q=80",
                category: "Food",
            },
        ],
        6: [
            {
                id: "cortina-act-6-1",
                title: "Faloria Mountain Biking",
                description: "Guided e-bike tour through alpine meadows",
                duration: "4 hours",
                price: 90,
                image: "https://images.unsplash.com/photo-1544191696-102dbdaeeaa0?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "cortina-act-6-2",
                title: "Veneto Wine Tasting",
                description: "Sample Amarone and local wines with sommelier",
                duration: "2.5 hours",
                price: 80,
                image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=300&q=80",
                category: "Food",
            },
        ],
        7: [
            {
                id: "cortina-act-7-1",
                title: "Hot Air Balloon Ride",
                description: "Sunrise balloon flight over the Dolomites",
                duration: "3 hours",
                price: 280,
                image: "https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "cortina-act-7-2",
                title: "Truffle Hunting Experience",
                description: "Hunt for truffles with trained dogs and chef lunch",
                duration: "5 hours",
                price: 150,
                image: "https://images.unsplash.com/photo-1574484284002-952d92456975?auto=format&fit=crop&w=300&q=80",
                category: "Food",
            },
        ],
        8: [
            {
                id: "cortina-act-8-1",
                title: "Venice Day Trip",
                description: "Guided excursion to the floating city",
                duration: "Full day",
                price: 180,
                image: "https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?auto=format&fit=crop&w=300&q=80",
                category: "Culture",
            },
            {
                id: "cortina-act-8-2",
                title: "Alpine Photography Class",
                description: "Master mountain photography with a pro",
                duration: "4 hours",
                price: 120,
                image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=300&q=80",
                category: "Nature",
            },
        ],
        9: [
            {
                id: "cortina-act-9-1",
                title: "Snowshoeing Adventure",
                description: "Explore pristine winter trails on snowshoes",
                duration: "4 hours",
                price: 55,
                image: "https://images.unsplash.com/photo-1551524559-8af4e6624178?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "cortina-act-9-2",
                title: "Grappa Distillery Visit",
                description: "Tour and tasting at artisanal grappa producer",
                duration: "2 hours",
                price: 45,
                image: "https://images.unsplash.com/photo-1569529465841-dfecdab7503b?auto=format&fit=crop&w=300&q=80",
                category: "Food",
            },
        ],
        10: [
            {
                id: "cortina-act-10-1",
                title: "Helicopter Dolomites Tour",
                description: "Scenic flight over iconic Dolomite peaks",
                duration: "1 hour",
                price: 350,
                image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "cortina-act-10-2",
                title: "Private Wine & Dine",
                description: "Multi-course dinner paired with regional wines",
                duration: "4 hours",
                price: 200,
                image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=300&q=80",
                category: "Food",
            },
        ],
    },
    austria: {
        1: [
            {
                id: "inn-act-1-1",
                title: "Golden Roof & Old Town Tour",
                description: "Explore Innsbruck's imperial history and architecture",
                duration: "2.5 hours",
                price: 30,
                image: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=300&q=80",
                category: "Culture",
            },
            {
                id: "inn-act-1-2",
                title: "Nordkette Cable Car",
                description: "Rise from city center to 2,256m alpine peaks",
                duration: "3 hours",
                price: 48,
                image: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
        ],
        2: [
            {
                id: "inn-act-2-1",
                title: "Swarovski Crystal Worlds",
                description: "Magical art installation and crystal exhibition",
                duration: "3 hours",
                price: 25,
                image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=300&q=80",
                category: "Culture",
            },
            {
                id: "inn-act-2-2",
                title: "Tyrolean Dinner & Show",
                description: "Traditional Austrian food with folk music performance",
                duration: "3 hours",
                price: 65,
                image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=300&q=80",
                category: "Food",
            },
        ],
        3: [
            {
                id: "inn-act-3-1",
                title: "Ambras Castle Visit",
                description: "Renaissance castle with art collections and gardens",
                duration: "3 hours",
                price: 15,
                image: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=300&q=80",
                category: "Culture",
            },
            {
                id: "inn-act-3-2",
                title: "Alpine Wellness Spa",
                description: "Thermal spa with panoramic mountain views",
                duration: "4 hours",
                price: 90,
                image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=300&q=80",
                category: "Wellness",
            },
        ],
        4: [
            {
                id: "inn-act-4-1",
                title: "Stubai Glacier Skiing",
                description: "Day on Austria's largest glacier ski resort",
                duration: "8 hours",
                price: 85,
                image: "https://images.unsplash.com/photo-1551524559-8af4e6624178?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "inn-act-4-2",
                title: "Strudel Baking Class",
                description: "Learn to make authentic Austrian apple strudel",
                duration: "2.5 hours",
                price: 55,
                image: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=300&q=80",
                category: "Food",
            },
        ],
        5: [
            {
                id: "inn-act-5-1",
                title: "Alpine Zoo Visit",
                description: "Europe's highest zoo with alpine wildlife",
                duration: "3 hours",
                price: 14,
                image: "https://images.unsplash.com/photo-1474511320723-9a56873571b7?auto=format&fit=crop&w=300&q=80",
                category: "Nature",
            },
            {
                id: "inn-act-5-2",
                title: "Coffee House & Sachertorte",
                description: "Traditional Austrian café culture experience",
                duration: "1.5 hours",
                price: 20,
                image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=300&q=80",
                category: "Food",
            },
        ],
        6: [
            {
                id: "inn-act-6-1",
                title: "Bike Tour to Hall in Tirol",
                description: "Scenic cycling along the Inn River to medieval town",
                duration: "4 hours",
                price: 45,
                image: "https://images.unsplash.com/photo-1544191696-102dbdaeeaa0?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "inn-act-6-2",
                title: "Tyrolean Schnaps Tasting",
                description: "Sample local fruit brandies at traditional distillery",
                duration: "2 hours",
                price: 35,
                image: "https://images.unsplash.com/photo-1569529465841-dfecdab7503b?auto=format&fit=crop&w=300&q=80",
                category: "Food",
            },
        ],
        7: [
            {
                id: "inn-act-7-1",
                title: "Salzburg Day Trip",
                description: "Visit Mozart's birthplace and Sound of Music sites",
                duration: "Full day",
                price: 120,
                image: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=300&q=80",
                category: "Culture",
            },
            {
                id: "inn-act-7-2",
                title: "Rafting on the Inn River",
                description: "Exhilarating whitewater adventure through gorges",
                duration: "4 hours",
                price: 75,
                image: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
        ],
        8: [
            {
                id: "inn-act-8-1",
                title: "Seefeld Cross-Country Skiing",
                description: "Olympic-quality trails in picture-perfect setting",
                duration: "5 hours",
                price: 55,
                image: "https://images.unsplash.com/photo-1551524559-8af4e6624178?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "inn-act-8-2",
                title: "Cheese & Wine Evening",
                description: "Austrian cheese selection with local wines",
                duration: "2.5 hours",
                price: 60,
                image: "https://images.unsplash.com/photo-1452195100486-9cc805987862?auto=format&fit=crop&w=300&q=80",
                category: "Food",
            },
        ],
        9: [
            {
                id: "inn-act-9-1",
                title: "Tandem Paragliding",
                description: "Soar over Innsbruck with certified instructor",
                duration: "2 hours",
                price: 160,
                image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "inn-act-9-2",
                title: "Imperial Palace Tour",
                description: "Explore Habsburg royal residence and gardens",
                duration: "2 hours",
                price: 18,
                image: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=300&q=80",
                category: "Culture",
            },
        ],
        10: [
            {
                id: "inn-act-10-1",
                title: "Bergsteiger Mountaineering",
                description: "Beginner mountain climbing with expert guides",
                duration: "6 hours",
                price: 140,
                image: "https://images.unsplash.com/photo-1522163182402-834f871fd851?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "inn-act-10-2",
                title: "Farewell Wiener Schnitzel Dinner",
                description: "Classic Austrian dinner at historic restaurant",
                duration: "2.5 hours",
                price: 75,
                image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=300&q=80",
                category: "Food",
            },
        ],
    },
    slovenia: {
        1: [
            {
                id: "triglav-act-1-1",
                title: "Vintgar Gorge Walk",
                description: "Wooden walkways above emerald water and waterfalls near Bled.",
                duration: "3 hours",
                price: 25,
                image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=300&q=80",
                category: "Nature",
            },
            {
                id: "triglav-act-1-2",
                title: "Lake Bled Rowboat & Island Chapel",
                description: "Row or ride a pletna boat to the island church.",
                duration: "2 hours",
                price: 35,
                image: "https://images.unsplash.com/photo-1508261306211-45a1c5c2a5c9?auto=format&fit=crop&w=300&q=80",
                category: "Culture",
            },
        ],
        2: [
            {
                id: "triglav-act-2-1",
                title: "Soča River Valley Day Trip",
                description: "Scenic drives, suspension bridges, and turquoise pools.",
                duration: "6 hours",
                price: 70,
                image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019f?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "triglav-act-2-2",
                title: "Slovenian Mountain Hut Dinner",
                description: "Hearty local dishes in a rustic alpine hut.",
                duration: "3 hours",
                price: 40,
                image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c1?auto=format&fit=crop&w=300&q=80",
                category: "Food",
            },
        ],
        3: [
            {
                id: "triglav-act-3-1",
                title: "Triglav Viewpoint Hike",
                description: "Moderate hike to panoramic viewpoints of the Julian Alps.",
                duration: "5 hours",
                price: 30,
                image: "https://images.unsplash.com/photo-1501785888041-af3ef285b471?auto=format&fit=crop&w=300&q=80",
                category: "Hike",
            },
        ],
    },
    france: {
        1: [
            {
                id: "chx-act-1-1",
                title: "Aiguille du Midi Cable Car",
                description: "Ride up to 3,842m for close-up Mont Blanc views.",
                duration: "3 hours",
                price: 75,
                image: "https://images.unsplash.com/photo-1519817650390-64a93db511ae?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "chx-act-1-2",
                title: "Chamonix Village Stroll",
                description: "Explore cafés, shops, and riverside paths in town.",
                duration: "2 hours",
                price: 0,
                image: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f2?auto=format&fit=crop&w=300&q=80",
                category: "Culture",
            },
        ],
        2: [
            {
                id: "chx-act-2-1",
                title: "Mer de Glace Rack Railway",
                description: "Scenic train up to France's largest glacier.",
                duration: "4 hours",
                price: 60,
                image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3c?auto=format&fit=crop&w=300&q=80",
                category: "Nature",
            },
            {
                id: "chx-act-2-2",
                title: "Savoyard Fondue Night",
                description: "Traditional Alpine fondue and local wine.",
                duration: "2 hours",
                price: 55,
                image: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=300&q=80",
                category: "Food",
            },
        ],
    },
    norway: {
        1: [
            {
                id: "lofot-act-1-1",
                title: "Reinebringen Hike",
                description: "Short but steep hike to a world-famous fjord viewpoint.",
                duration: "3 hours",
                price: 0,
                image: "https://images.unsplash.com/photo-1508261306211-45a1c5c2a5d0?auto=format&fit=crop&w=300&q=80",
                category: "Hike",
            },
            {
                id: "lofot-act-1-2",
                title: "Fishing Village Photo Walk",
                description: "Explore red rorbuer cabins and harbor scenes.",
                duration: "2 hours",
                price: 0,
                image: "https://images.unsplash.com/photo-1519817650390-64a93db511af?auto=format&fit=crop&w=300&q=80",
                category: "Culture",
            },
        ],
        2: [
            {
                id: "lofot-act-2-1",
                title: "Fjord Kayaking",
                description: "Guided paddle between towering peaks and sheltered bays.",
                duration: "4 hours",
                price: 95,
                image: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f5?auto=format&fit=crop&w=300&q=80",
                category: "Adventure",
            },
            {
                id: "lofot-act-2-2",
                title: "Aurora Watch (Seasonal)",
                description: "Late-night lookout for northern lights when conditions align.",
                duration: "3 hours",
                price: 75,
                image: "https://images.unsplash.com/photo-1508261306211-45a1c5c2a5d1?auto=format&fit=crop&w=300&q=80",
                category: "Nature",
            },
        ],
    },
};

// =============================================================================
// AI CONVERSATION TEMPLATES
// =============================================================================

export interface ConversationMessage {
    id: string;
    type: 'user' | 'agent';
    content: string;
    author?: string;
}

/**
 * Generate contextual welcome message based on trip data
 */
export function generateWelcomeMessage(
    destination: string,
    travelers: number,
    startDate?: string,
    endDate?: string
): ConversationMessage[] {
    const destinationData = DESTINATIONS[destination.toLowerCase()] || DESTINATIONS.switzerland;
    const nights = startDate && endDate
        ? Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24))
        : 5;

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const dateDisplay = startDate && endDate
        ? `${formatDate(startDate)} - ${formatDate(endDate)}`
        : 'your upcoming trip';

    return [
        {
            id: 'welcome-1',
            type: 'agent',
            content: `Welcome to your ${destinationData.country} adventure! ${destinationData.emoji}

I'm Digital Wingmen, your AI travel companion. I've got all the details for your trip:

📍 Destination: ${destinationData.country}
📅 Dates: ${dateDisplay} (${nights} nights)
👥 Travelers: ${travelers} ${travelers === 1 ? 'person' : 'people'}

${destinationData.description}. The top highlights include:
${destinationData.highlights.map(h => `• ${h}`).join('\n')}

Let's start planning! First, I'll show you the best flight options to get you there.`,
            author: 'place_agent',
        },
    ];
}

/**
 * Generate flight selection message
 */
export function generateFlightMessage(destination: string): ConversationMessage {
    const flights = FLIGHTS_BY_DESTINATION[destination.toLowerCase()] || FLIGHTS_BY_DESTINATION.switzerland;

    return {
        id: 'flight-msg',
        type: 'agent',
        content: `I've found ${flights.length} great flight options for you. The fastest is ${flights[0].duration} with ${flights[0].airline}.

**My top pick:** ${flights[0].flightNumber} - Direct flight at ${flights[0].departureTime}, arriving refreshed and ready to explore!

The most budget-friendly option is ${flights[flights.length - 1].airline} at $${flights[flights.length - 1].price.toLocaleString('en-US')}.

Select the flight that works best for you, then we'll find the perfect accommodation.`,
        author: 'flight_agent',
    };
}

/**
 * Generate hotel selection message
 */
export function generateHotelMessage(destination: string, nights: number): ConversationMessage {
    const hotels = HOTELS_BY_DESTINATION[destination.toLowerCase()] || HOTELS_BY_DESTINATION.switzerland;

    return {
        id: 'hotel-msg',
        type: 'agent',
        content: `Excellent flight choice! Now let's find you the perfect place to stay for ${nights} nights.

I've curated ${hotels.length} top options:

**Luxury pick:** ${hotels[0].name} - ${hotels[0].rating}★ with ${hotels[0].amenities.join(', ')}
**Best value:** ${hotels[hotels.length - 1]?.name || hotels[0].name} - Starting at $${hotels[hotels.length - 1]?.pricePerNight || hotels[0].pricePerNight}/night

Each hotel is within walking distance of the main attractions. Select your preference and then we'll plan your daily activities!`,
        author: 'hotel_agent',
    };
}

/**
 * Generate itinerary planning message
 */
export function generateItineraryMessage(destination: string, nights: number): ConversationMessage {
    const activities = ACTIVITIES_BY_DESTINATION[destination.toLowerCase()] || ACTIVITIES_BY_DESTINATION.switzerland;
    const dayCount = Math.min(nights, Object.keys(activities).length);

    return {
        id: 'itinerary-msg',
        type: 'agent',
        content: `Your hotel is booked! Now for the fun part - planning your ${dayCount} days of adventure.

I've prepared amazing activities for each day, mixing adventure, culture, and relaxation. You can choose your favorites or let me surprise you!

Each activity is hand-picked to give you an authentic ${DESTINATIONS[destination.toLowerCase()]?.name || destination} experience.`,
        author: 'poi_agent',
    };
}

/**
 * Generate review/confirmation message
 */
export function generateReviewMessage(totalPrice: number, travelers: number): ConversationMessage {
    const pricePerPerson = Math.round(totalPrice / travelers);

    return {
        id: 'review-msg',
        type: 'agent',
        content: `**Your trip is ready for booking!** 🎉

I've put together an amazing itinerary with:
✅ Flights booked and confirmed
✅ Premium accommodation secured
✅ Exciting daily activities planned

**Total: $${totalPrice.toLocaleString('en-US')}** ($${pricePerPerson.toLocaleString('en-US')} per person)

Would you like to proceed with payment? I'll handle all the booking details.`,
        author: 'booking_agent',
    };
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get flights for a destination, with fallback
 */
export function getFlightsForDestination(destinationId: string, direction: 'outbound' | 'return' = 'outbound'): FlightOption[] {
    if (direction === 'return') {
        return RETURN_FLIGHTS_BY_DESTINATION[destinationId.toLowerCase()] || RETURN_FLIGHTS_BY_DESTINATION.switzerland;
    }
    return FLIGHTS_BY_DESTINATION[destinationId.toLowerCase()] || FLIGHTS_BY_DESTINATION.switzerland;
}

/**
 * Get hotels for a destination, with fallback
 */
export function getHotelsForDestination(destinationId: string): HotelOption[] {
    return HOTELS_BY_DESTINATION[destinationId.toLowerCase()] || HOTELS_BY_DESTINATION.switzerland;
}

/**
 * Get activities for a destination and day, with fallback
 */
export function getActivitiesForDestination(destinationId: string, day: number): ActivityOption[] {
    const activities = ACTIVITIES_BY_DESTINATION[destinationId.toLowerCase()] || ACTIVITIES_BY_DESTINATION.switzerland;
    return activities[day] || activities[1] || [];
}

/**
 * Get destination data with fallback
 */
export function getDestinationData(destinationId: string): DestinationData {
    return DESTINATIONS[destinationId.toLowerCase()] || DESTINATIONS.switzerland;
}

// =============================================================================
// PHASE 4: ANXIETY KILLER DATA
// =============================================================================

export interface WeatherAlert {
    id: string;
    type: 'cold_front' | 'storm' | 'snow' | 'heat' | 'rain';
    title: string;
    description: string;
    icon: string;
    severity: 'info' | 'warning' | 'critical';
    affectedDays: number[];
    temperature?: string;
}

export interface PackingItem {
    id: string;
    name: string;
    category: 'clothing' | 'electronics' | 'documents' | 'accessories' | 'toiletries';
    essential: boolean;
    reason: string;
    weatherRelated?: boolean;
    icon: string;
    packed?: boolean;
}

export interface VisaRequirement {
    id: string;
    country: string;
    requirement: 'none' | 'visa_required' | 'eta' | 'visa_on_arrival';
    validityRequired: string;
    notes: string;
    icon: string;
}

export interface PreTripAlert {
    id: string;
    type: 'weather' | 'packing' | 'document' | 'travel' | 'health';
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high';
    icon: string;
    actionRequired?: string;
}

export interface AnxietyKillerData {
    weatherAlerts: WeatherAlert[];
    packingList: PackingItem[];
    visaInfo: VisaRequirement;
    preTripAlerts: PreTripAlert[];
    daysUntilTrip: number;
    countdownMode: boolean;
}

// Weather data by destination
const WEATHER_BY_DESTINATION: Record<string, { winter: { temp: string; conditions: string }; summer: { temp: string; conditions: string } }> = {
    switzerland: {
        winter: { temp: "-5°C to 5°C", conditions: "Snow likely, clear skies at altitude" },
        summer: { temp: "10°C to 20°C", conditions: "Pleasant with afternoon clouds" },
    },
    zermatt: {
        winter: { temp: "-5°C to 5°C", conditions: "Snow likely, clear skies at altitude" },
        summer: { temp: "10°C to 20°C", conditions: "Pleasant with afternoon clouds" },
    },
    cortina: {
        winter: { temp: "-3°C to 7°C", conditions: "Snow showers, sunny spells" },
        summer: { temp: "12°C to 22°C", conditions: "Warm with mountain storms possible" },
    },
    innsbruck: {
        winter: { temp: "-2°C to 6°C", conditions: "Cold with snow in mountains" },
        summer: { temp: "14°C to 25°C", conditions: "Warm, thunderstorms possible" },
    },
    triglav: {
        winter: { temp: "-3°C to 5°C", conditions: "Snow in higher passes, chilly valleys" },
        summer: { temp: "10°C to 22°C", conditions: "Pleasant with occasional storms" },
    },
    chamonix: {
        winter: { temp: "-5°C to 4°C", conditions: "Frequent snow, powder days in the high alpine" },
        summer: { temp: "12°C to 24°C", conditions: "Warm in town, cooler on high trails" },
    },
    lofoten: {
        winter: { temp: "-4°C to 3°C", conditions: "Coastal cold with wind and snow showers" },
        summer: { temp: "10°C to 16°C", conditions: "Cool, bright nights and changeable skies" },
    },
};


// Visa requirements by destination country
const VISA_REQUIREMENTS: Record<string, VisaRequirement> = {
    switzerland: {
        id: "visa-ch",
        country: "Switzerland",
        requirement: "none",
        validityRequired: "6 months beyond stay",
        notes: "No visa needed for US Citizens. Part of Schengen Area (90 days in 180-day period).",
        icon: "🛂",
    },
    italy: {
        id: "visa-it",
        country: "Italy",
        requirement: "none",
        validityRequired: "3 months beyond stay",
        notes: "No visa needed for US Citizens. Schengen Area member.",
        icon: "🛂",
    },
    austria: {
        id: "visa-at",
        country: "Austria",
        requirement: "none",
        validityRequired: "3 months beyond stay",
        notes: "No visa needed for US Citizens. Schengen Area member.",
        icon: "🛂",
    },
    slovenia: {
        id: "visa-si",
        country: "Slovenia",
        requirement: "none",
        validityRequired: "3 months beyond stay",
        notes: "No visa needed for US Citizens. Schengen Area member.",
        icon: "🛂",
    },
    france: {
        id: "visa-fr",
        country: "France",
        requirement: "none",
        validityRequired: "3 months beyond stay",
        notes: "No visa needed for US Citizens. Schengen Area member.",
        icon: "🛂",
    },
    norway: {
        id: "visa-no",
        country: "Norway",
        requirement: "none",
        validityRequired: "3 months beyond stay",
        notes: "No visa needed for US Citizens. Schengen Area member (EEA).",
        icon: "🛂",
    },
};

// Packing lists by destination type
const PACKING_TEMPLATES: Record<string, PackingItem[]> = {
    alpine_winter: [
        { id: "pack-1", name: "Heavy Thermal Jacket", category: "clothing", essential: true, reason: "-5°C to -10°C predicted", weatherRelated: true, icon: "🧥" },
        { id: "pack-2", name: "Waterproof Snow Boots", category: "clothing", essential: true, reason: "Deep snow expected on hiking trails", weatherRelated: true, icon: "🥾" },
        { id: "pack-3", name: "Thermal Base Layers", category: "clothing", essential: true, reason: "Sub-zero temperatures at altitude", weatherRelated: true, icon: "🧵" },
        { id: "pack-4", name: "Insulated Gloves", category: "clothing", essential: true, reason: "Frostbite prevention at high altitude", weatherRelated: true, icon: "🧤" },
        { id: "pack-5", name: "Wool Beanie & Neck Gaiter", category: "clothing", essential: true, reason: "Wind chill protection", weatherRelated: true, icon: "🧣" },
        { id: "pack-6", name: "Universal Power Adapter", category: "electronics", essential: true, reason: "Switzerland uses Type J plugs (different from EU)", icon: "🔌" },
        { id: "pack-7", name: "Passport", category: "documents", essential: true, reason: "Valid 6+ months, No visa needed for US citizens", icon: "🛂" },
        { id: "pack-8", name: "Travel Insurance Documents", category: "documents", essential: true, reason: "Mountain activities coverage recommended", icon: "📄" },
        { id: "pack-9", name: "Sunglasses (UV400)", category: "accessories", essential: true, reason: "Intense UV reflection from snow", weatherRelated: true, icon: "🕶️" },
        { id: "pack-10", name: "High SPF Sunscreen", category: "toiletries", essential: true, reason: "Snow glare causes severe sunburn", weatherRelated: true, icon: "🧴" },
        { id: "pack-11", name: "Lip Balm with SPF", category: "toiletries", essential: false, reason: "Dry mountain air", weatherRelated: true, icon: "💋" },
        { id: "pack-12", name: "Camera/Phone with Cold Battery", category: "electronics", essential: false, reason: "Batteries drain fast in cold", weatherRelated: true, icon: "📷" },
    ],
    alpine_summer: [
        { id: "pack-s1", name: "Layered Hiking Clothing", category: "clothing", essential: true, reason: "Temperature varies with altitude", weatherRelated: true, icon: "👕" },
        { id: "pack-s2", name: "Rain Jacket", category: "clothing", essential: true, reason: "Afternoon mountain storms common", weatherRelated: true, icon: "🧥" },
        { id: "pack-s3", name: "Sturdy Hiking Boots", category: "clothing", essential: true, reason: "Rocky alpine trails", icon: "🥾" },
        { id: "pack-s4", name: "Universal Power Adapter", category: "electronics", essential: true, reason: "Switzerland uses Type J plugs", icon: "🔌" },
        { id: "pack-s5", name: "Passport", category: "documents", essential: true, reason: "Valid 6+ months", icon: "🛂" },
        { id: "pack-s6", name: "Sunglasses & Sunscreen", category: "accessories", essential: true, reason: "Strong UV at altitude", icon: "🕶️" },
    ],
};

/**
 * Calculate days until trip
 */
export function calculateDaysUntilTrip(startDate: string): number {
    const start = new Date(startDate);
    const now = new Date();
    const diffTime = start.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
}

/**
 * Determine if trip is in winter (Dec-Mar)
 */
function isWinterTrip(startDate: string): boolean {
    const month = new Date(startDate).getMonth();
    return month >= 11 || month <= 2; // Dec, Jan, Feb, Mar
}

/**
 * Generate Phase 4 Anxiety Killer data based on trip details
 */
export function generateAnxietyKillerData(
    destination: string,
    startDate: string,
    endDate: string,
    travelers: number
): AnxietyKillerData {
    const destData = getDestinationData(destination);
    const daysUntilTrip = calculateDaysUntilTrip(startDate);
    const isWinter = isWinterTrip(startDate);
    const weatherData = WEATHER_BY_DESTINATION[destination.toLowerCase()] || WEATHER_BY_DESTINATION.switzerland;
    const seasonWeather = isWinter ? weatherData.winter : weatherData.summer;

    // Calculate trip duration
    const nights = Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24));

    // Format dates for display
    const formatDate = (date: string) => new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

    // Generate weather alerts
    const weatherAlerts: WeatherAlert[] = isWinter ? [
        {
            id: "weather-1",
            type: "cold_front",
            title: "Cold Front Moving In",
            description: `A cold front is expected to move into ${destData.name} around Day ${Math.min(3, nights)}. Temperatures will drop to -10°C at altitude.`,
            icon: "❄️",
            severity: "warning",
            affectedDays: [3, 4],
            temperature: "-10°C",
        },
        {
            id: "weather-2",
            type: "snow",
            title: "Fresh Snow Expected",
            description: `15-20cm of fresh snow predicted for ${formatDate(startDate)}. Perfect for skiing but dress warmly!`,
            icon: "🌨️",
            severity: "info",
            affectedDays: [1, 2],
            temperature: "-5°C",
        },
    ] : [
        {
            id: "weather-s1",
            type: "storm",
            title: "Afternoon Thunderstorms Possible",
            description: `Mountain thunderstorms are common in the afternoons. Plan outdoor activities for mornings.`,
            icon: "⛈️",
            severity: "info",
            affectedDays: [2, 3],
        },
    ];

    // Get packing list based on season
    const packingTemplate = isWinter ? PACKING_TEMPLATES.alpine_winter : PACKING_TEMPLATES.alpine_summer;
    const packingList: PackingItem[] = packingTemplate.map(item => ({
        ...item,
        // Customize reasons based on actual trip data
        reason: item.reason
            .replace('-5°C to -10°C', seasonWeather.temp)
            .replace('Switzerland', destData.country),
    }));

    // Get visa info
    const visaInfo = VISA_REQUIREMENTS[destData.country.toLowerCase()] || VISA_REQUIREMENTS.switzerland;

    // Generate pre-trip alerts based on days until trip
    const preTripAlerts: PreTripAlert[] = [];

    if (daysUntilTrip <= 7) {
        preTripAlerts.push({
            id: "alert-1",
            type: "packing",
            title: "Start Packing",
            description: `Your ${destData.name} trip is in ${daysUntilTrip} days! I've prepared a weather-optimized packing list for you.`,
            priority: "high",
            icon: "🧳",
            actionRequired: "Review packing checklist",
        });
    }

    if (daysUntilTrip <= 3) {
        preTripAlerts.push({
            id: "alert-2",
            type: "weather",
            title: "Weather Update",
            description: `${seasonWeather.conditions}. Expected temperatures: ${seasonWeather.temp}`,
            priority: "medium",
            icon: "🌡️",
        });

        preTripAlerts.push({
            id: "alert-3",
            type: "document",
            title: "Documents Ready",
            description: `Passport verified ✓ | ${visaInfo.notes}`,
            priority: "medium",
            icon: "✅",
        });
    }

    if (daysUntilTrip <= 1) {
        preTripAlerts.push({
            id: "alert-4",
            type: "travel",
            title: "Tomorrow's Journey",
            description: `Your flight departs early tomorrow. Set your alarm and check in online if you haven't already!`,
            priority: "high",
            icon: "✈️",
            actionRequired: "Complete online check-in",
        });
    }

    // Add traveler-specific alerts
    if (travelers >= 3) {
        preTripAlerts.push({
            id: "alert-group",
            type: "travel",
            title: "Group Coordination",
            description: `Traveling with ${travelers} people? I've shared the itinerary with all group members.`,
            priority: "low",
            icon: "👥",
        });
    }

    return {
        weatherAlerts,
        packingList,
        visaInfo,
        preTripAlerts,
        daysUntilTrip,
        countdownMode: daysUntilTrip <= 7,
    };
}

/**
 * Generate AR Packing checklist message for chat
 * Tuned for Alex's Scenario: 3 days before Zermatt trip with Gornergrat Hike
 */
export function generatePackingMessage(destination: string, startDate: string, activities?: string[]): ConversationMessage {
    const destData = getDestinationData(destination);
    const isWinter = isWinterTrip(startDate);
    const daysUntilTrip = calculateDaysUntilTrip(startDate);

    // Check for specific activities like Gornergrat Hike
    const hasGornergratHike = activities?.some(a => a.toLowerCase().includes('gornergrat')) ?? true;

    return {
        id: 'packing-msg',
        type: 'agent',
        content: `**🧳 Alex's ${destData.name} Packing Checklist** ${destData.emoji}

⏰ **Countdown Mode Active** — Your trip is **${daysUntilTrip} days away**!

I've analyzed the weather forecast${hasGornergratHike ? ' and your **Gornergrat Hike** itinerary' : ''} to create your personalized packing list.

**🌡️ Weather Alert:**
${isWinter ? `❄️ **Cold front detected** moving into ${destData.name}
📉 Expected temperature: **-5°C on Day 4** at altitude
🌨️ Fresh snow predicted - perfect conditions but dress warmly!` : `☀️ Pleasant alpine weather expected
⛈️ Afternoon thunderstorms possible`}

**📦 AR Suitcase Checklist:**

🧥 **Item 1: Heavy Thermal Jacket**
   └─ *Reason: -5°C predicted on Day 4*${hasGornergratHike ? ` — essential for Gornergrat Hike at 3,089m` : ''}

🔌 **Item 2: Universal Adapter**
   └─ *Reason: Switzerland uses Type J plugs, different from rest of EU*

🛂 **Item 3: Passports** ✓
   └─ *Checked against visa_requirements — No Visa needed for US Citizens*
   └─ *Validity: 6+ months remaining ✓*

${isWinter && hasGornergratHike ? `🥾 **Item 4: Waterproof Hiking Boots**
   └─ *Reason: Gornergrat trail may have ice and snow*

🕶️ **Item 5: UV400 Sunglasses**
   └─ *Reason: Intense UV reflection at 3,089m altitude*` : ''}

---
*Agents Active: pre_trip_agent → storm_monitor, what_to_pack_agent, visa_requirements*

Would you like me to send this checklist to your phone for AR packing assistance?`,
        author: 'pre_trip_agent',
    };
}

// =============================================================================
// FLIGHT STRATEGY GRAPH DATA
// =============================================================================

export interface GraphPoint {
    date: string; // "2025-09-25"
    price: number;
    displayDate: string; // "Sep 25"
    isLowPrice?: boolean;
}

export interface FlightStrategyData {
    baseParams: {
        origin: string;
        destination: string;
        initialDeparture: string;
        initialDuration: number;
    };
    outboundGraph: GraphPoint[];
    returnGraph: GraphPoint[];
}

export const EXTENDED_FLIGHT_DATA: Record<string, number> = {
    // Outbound Range: $265 - $556
    "2026-09-18": 285,
    "2026-09-19": 345,
    "2026-09-20": 380,
    "2026-09-21": 320,
    "2026-09-22": 495,
    "2026-09-23": 435,
    "2026-09-24": 295,
    "2026-09-25": 420,
    "2026-09-26": 556,
    "2026-09-27": 480,
    "2026-09-28": 365,
    "2026-09-29": 410,
    // Return Range: $512 - $1169
    "2026-09-30": 518,
    "2026-10-01": 573,
    "2026-10-02": 822,
    "2026-10-03": 645,
    "2026-10-04": 730,
    "2026-10-05": 575,
    "2026-10-06": 620,
    "2026-10-07": 1169,
    "2026-10-08": 895,
    "2026-10-09": 750,
    "2026-10-10": 885,
    "2026-10-11": 955,
    "2026-10-12": 810,
    "2026-10-13": 745,
    "2026-10-14": 690,
    "2026-10-15": 565,
};

export const FLIGHT_GRAPH_DATA: FlightStrategyData = {
    baseParams: {
        origin: "DEL",
        destination: "ZRH",
        initialDeparture: "2026-09-26",
        initialDuration: 7
    },
    outboundGraph: [
        { date: "2026-09-22", price: 495, displayDate: "Sep 22" },
        { date: "2026-09-23", price: 435, displayDate: "Sep 23" },
        { date: "2026-09-24", price: 295, displayDate: "Sep 24", isLowPrice: true },
        { date: "2026-09-25", price: 420, displayDate: "Sep 25" },
        { date: "2026-09-26", price: 556, displayDate: "Sep 26" },
        { date: "2026-09-27", price: 480, displayDate: "Sep 27" },
        { date: "2026-09-28", price: 365, displayDate: "Sep 28" },
    ],
    returnGraph: [
        { date: "2026-09-30", price: 518, displayDate: "Sep 30", isLowPrice: true },
        { date: "2026-10-01", price: 573, displayDate: "Oct 01" },
        { date: "2026-10-02", price: 822, displayDate: "Oct 02" },
        { date: "2026-10-03", price: 645, displayDate: "Oct 03" },
        { date: "2026-10-04", price: 730, displayDate: "Oct 04" },
        { date: "2026-10-05", price: 575, displayDate: "Oct 05" },
        { date: "2026-10-06", price: 620, displayDate: "Oct 06" },
    ]
};

