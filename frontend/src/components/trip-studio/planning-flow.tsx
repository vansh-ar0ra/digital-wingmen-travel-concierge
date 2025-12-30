"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import {
    Airplane,
    Bed,
    MapPin,
    Check,
    ArrowRight,
    ArrowLeft,
    CaretRight,
    CreditCard,
    CheckCircle,
    Sparkle,
    Calendar,
    Users,
    Clock,
    Star,
    Suitcase,
    Lock,
    Lightning,
    Circle,
    Warning,
    CloudRain,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { FlightSelectionPanel, FlightData } from "./flight-selection";
import { HotelSelectionPanel, HotelData, RoomData, HotelCard, RoomCard } from "./hotel-selection";
import { SwitzerlandMap } from "./switzerland-map";
import { CityDiscoveryPanel } from "./city-discovery";
import {
    PaymentMethodSelector,
    BookingSummary,
    BookingConfirmation,
    ProcessingPayment,
    PaymentMethod,
} from "./booking-flow";
import {
    getFlightsForDestination,
    getHotelsForDestination,
    getActivitiesForDestination,
    getDestinationData,
    HOTELS_BY_DESTINATION,
    ROOMS,
    ActivityOption,
    generateAnxietyKillerData,
    NEARBY_CITIES,
} from "@/lib/mock-data";
import { useTripStore } from "@/stores/trip-store";
import { Calendar as DateRangeCalendar } from "@/components/ui/calendar";
import { TripCalendarOverlay } from "./trip-calendar-overlay";
import { CountdownWidget, TravelChecklist, PackingList, DocumentReminder, defaultChecklistItems } from "./pre-trip";
import { useAgentActivityStore } from "@/stores/agent-activity-store";
import { DualGraphScheduler } from "./dual-graph-scheduler";
import { useSessionStore } from "@/stores/session-store";

// Itinerary Canvas imports
import { DndContext, DragEndEvent } from "@dnd-kit/core";
import { ChronoView } from "./chrono-view";
import { Layer1Config } from "./layer1-config";
import { ActivityPalette } from "./activity-palette";
import { DayDeck } from "./day-deck";
import { DayOverview } from "./day-overview";
import {
    AVAILABLE_LOCATIONS,
    DAY_CONFIGS,
    getCommuteDuration,
    getActivityBorderColor,
    getMealBorderColor,
} from "@/data/itinerary-mock-data";
import type { PlacedEvent, TransportMode, LocationSegment, ItineraryActivity, ItineraryMeal } from "@/types/calendar.types";

// Planning sub-phases - includes pre-trip, in-trip, and post-trip phases
type PlanningSubPhase = "flights" | "hotels" | "itinerary" | "review" | "payment" | "success" | "pre-trip" | "in-trip" | "post-trip";

const SUB_PHASES = [
    { id: "flights", name: "Flights", icon: Airplane },
    { id: "hotels", name: "Hotels", icon: Bed },
    { id: "itinerary", name: "Itinerary", icon: MapPin },
    { id: "review", name: "Review", icon: CheckCircle },
];

// Activity type for internal use
interface Activity {
    id: string;
    title: string;
    description: string;
    duration: string;
    price: number;
    image: string;
    category: string;
}

/**
 * In-Trip Phase Content Component
 * Phase 5: Co-Pilot - Alex's Day 4 Snowstorm Scenario
 */
interface InTripPhaseContentProps {
    destination: string;
    country: string;
    startDate?: string;
    endDate?: string;
    onBack: () => void;
    onShowTripPlan: () => void;
    onPlanSwitch: () => void;
    onEndTrip: () => void;
}

function InTripPhaseContent({ destination, country, startDate, endDate, onBack, onShowTripPlan, onPlanSwitch, onEndTrip }: InTripPhaseContentProps) {
    const [planSwitched, setPlanSwitched] = React.useState(false);
    const [isSwitching, setIsSwitching] = React.useState(false);

    // Format a date for display
    const formatDate = (dateStr?: string, addDays: number = 0) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        date.setDate(date.getDate() + addDays);
        return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    };

    // Day 4 date (3 days after start)
    const day4Date = formatDate(startDate, 3);

    const handleSwitchPlan = () => {
        setIsSwitching(true);
        // Simulate refund + new booking
        setTimeout(() => {
            setIsSwitching(false);
            setPlanSwitched(true);
            onPlanSwitch(); // Notify parent about plan change
        }, 2000);
    };

    return (
        <motion.div
            key="in-trip"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="p-6 max-w-4xl mx-auto"
        >
            {/* Day 4 Header */}
            <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-purple-500/20 to-violet-500/10 border border-purple-500/30">
                <div className="flex items-center gap-2 mb-2">
                    <div className="px-2 py-1 rounded bg-purple-500/30 text-purple-300 text-xs font-bold">
                        DAY 4 {day4Date && `• ${day4Date}`}
                    </div>
                    <span className="text-purple-300 text-sm font-medium">{destination}, {country}</span>
                </div>
                <p className="text-sm text-text-secondary">
                    Agents Active: <code className="text-purple-400">in_trip_agent</code> →
                    <code className="text-blue-400 ml-1">trip_monitor_agent</code> (weather_impact_check),
                    <code className="text-emerald-400 ml-1">day_of_agent</code>
                </p>
            </div>

            {!planSwitched ? (
                <>
                    {/* Critical Update Card */}
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="mb-6 p-5 rounded-xl bg-gradient-to-r from-red-500/20 to-orange-500/10 border-2 border-red-500/50 shadow-lg shadow-red-500/10"
                    >
                        <div className="flex items-center gap-2 mb-3">
                            <div className="px-2 py-1 rounded bg-red-500/40 text-red-300 text-xs font-bold animate-pulse">
                                ⚠️ CRITICAL UPDATE
                            </div>
                            <span className="px-2 py-0.5 rounded-full bg-blue-500/30 text-blue-300 text-xs">trip_monitor_agent</span>
                        </div>
                        <div className="flex items-start gap-4">
                            <div className="text-4xl">🌨️</div>
                            <div className="flex-1">
                                <h3 className="font-bold text-white text-lg mb-2">Gornergrat Bahn Suspended</h3>
                                <p className="text-text-primary mb-2">
                                    A sudden <span className="text-red-300 font-medium">snowstorm</span> has hit the mountain.
                                    The Gornergrat Bahn (train) is <span className="text-red-300 font-medium">suspended due to high winds</span>.
                                </p>
                                <div className="flex items-center gap-2 text-sm text-emerald-400">
                                    <CheckCircle className="h-4 w-4" weight="fill" />
                                    <span>Your tickets are <strong>refundable</strong></span>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Dynamic Suggestion from day_of_agent */}
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="mb-6 p-5 rounded-xl bg-gradient-to-r from-emerald-500/20 to-teal-500/10 border border-emerald-500/30"
                    >
                        <div className="flex items-center gap-2 mb-3">
                            <Sparkle className="h-5 w-5 text-emerald-400" weight="fill" />
                            <h3 className="font-semibold text-white">Alternative Suggestion</h3>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/30 text-emerald-300 text-xs">day_of_agent</span>
                        </div>
                        <p className="text-text-primary mb-4">
                            The <strong className="text-white">Matterhorn Museum</strong> is open and indoor.
                            Would you like to switch your reservation there and grab lunch at
                            <strong className="text-amber-300"> 'Whymper-Stube'</strong> instead?
                        </p>

                        {/* New Plan Preview */}
                        <div className="p-4 rounded-lg bg-canvas-surface border border-white/10 mb-4">
                            <h4 className="text-sm font-medium text-text-secondary mb-3">New Day 4 Plan:</h4>
                            <div className="space-y-2">
                                <div className="flex items-center gap-3">
                                    <img
                                        src="https://images.unsplash.com/photo-1543244532-2f474c66b3fa?auto=format&fit=crop&w=120&q=80"
                                        alt="Matterhorn Museum exhibit"
                                        className="h-10 w-10 rounded-lg object-cover border border-white/10"
                                    />
                                    <div>
                                        <span className="text-white font-medium">10:00 - Matterhorn Museum</span>
                                        <p className="text-xs text-text-tertiary">Underground museum about the Matterhorn's history</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-xl">🍽️</span>
                                    <div>
                                        <span className="text-white font-medium">12:30 - Lunch at Whymper-Stube</span>
                                        <p className="text-xs text-text-tertiary">Traditional Swiss cuisine, cozy atmosphere</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Switch Plan Button */}
                        <button
                            onClick={handleSwitchPlan}
                            disabled={isSwitching}
                            className={cn(
                                "w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium transition-all",
                                isSwitching
                                    ? "bg-canvas-surface text-text-tertiary cursor-wait"
                                    : "bg-emerald-500 text-white hover:bg-emerald-600"
                            )}
                        >
                            {isSwitching ? (
                                <>
                                    <motion.div
                                        animate={{ rotate: 360 }}
                                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                        className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full"
                                    />
                                    Processing refund & booking...
                                </>
                            ) : (
                                <>
                                    <Check className="h-5 w-5" weight="bold" />
                                    Switch Plan
                                </>
                            )}
                        </button>
                    </motion.div>
                </>
            ) : (
                /* Plan Switched Confirmation */
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="mb-6 p-6 rounded-xl bg-gradient-to-b from-emerald-500/20 to-canvas-elevated border border-emerald-500/30 text-center"
                >
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                        className="h-16 w-16 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-4"
                    >
                        <CheckCircle className="h-8 w-8 text-emerald-400" weight="fill" />
                    </motion.div>
                    <h3 className="text-xl font-bold text-white mb-2">Plan Updated!</h3>
                    <p className="text-text-secondary mb-4">
                        Your Gornergrat tickets have been refunded and new reservations confirmed.
                    </p>

                    {/* Updated Itinerary */}
                    <div className="p-4 rounded-lg bg-canvas-surface border border-white/10 text-left">
                        <h4 className="text-sm font-medium text-emerald-400 mb-3">✓ New Day 4 Itinerary Confirmed:</h4>
                        <div className="space-y-3">
                            <div className="flex items-start gap-3">
                                <div className="px-2 py-1 rounded bg-purple-500/30 text-purple-300 text-xs font-mono">10:00</div>
                                <div>
                                    <span className="text-white font-medium">Matterhorn Museum</span>
                                    <p className="text-xs text-text-tertiary">Reservation confirmed • Free entry with Swiss Pass</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="px-2 py-1 rounded bg-purple-500/30 text-purple-300 text-xs font-mono">12:30</div>
                                <div>
                                    <span className="text-white font-medium">Whymper-Stube Restaurant</span>
                                    <p className="text-xs text-text-tertiary">Table for 2 booked • Window seat</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Refund Status */}
                    <div className="mt-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center gap-2 text-left">
                        <span className="text-xl">💰</span>
                        <div>
                            <span className="text-amber-300 font-medium">CHF 75.00 refund processed</span>
                            <p className="text-xs text-text-tertiary">Gornergrat Bahn tickets • Credited to original payment</p>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Navigation */}
            <div className="mt-6 flex justify-between">
                <button
                    onClick={onBack}
                    className="flex items-center gap-2 px-4 py-2 text-text-secondary hover:text-white transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Pre-Trip
                </button>
                {planSwitched && (
                    <div className="flex gap-3">
                        <button
                            onClick={onShowTripPlan}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl font-medium border border-white/20 text-white hover:bg-white/5 transition-all"
                        >
                            <Calendar className="h-4 w-4" weight="fill" />
                            Show Trip Plan
                        </button>
                        <button
                            onClick={onEndTrip}
                            className="flex items-center gap-2 px-6 py-3 rounded-xl font-medium bg-rose-600 text-white hover:bg-rose-700 transition-all"
                        >
                            End Trip
                            <ArrowRight className="h-4 w-4" />
                        </button>
                    </div>
                )}
            </div>
        </motion.div>
    );
}

/**
 * Post-Trip Phase Content Component
 * Phase 6: Memory Loop - "Your Swiss Story" and preference learning
 */
interface PostTripPhaseContentProps {
    destination: string;
    country: string;
    startDate?: string;
    endDate?: string;
    onBack: () => void;
}

function PostTripPhaseContent({ destination, country, startDate, endDate, onBack }: PostTripPhaseContentProps) {
    const [preferenceAnswered, setPreferenceAnswered] = React.useState(false);
    const [preferenceChoice, setPreferenceChoice] = React.useState<'indoor' | 'outdoor' | null>(null);
    const [memorySaved, setMemorySaved] = React.useState(false);

    // Format dates for display
    const formatDate = (dateStr?: string) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const formatDateFull = (dateStr?: string) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    };

    const tripDateRange = startDate && endDate
        ? `${formatDate(startDate)} - ${formatDate(endDate)}`
        : '';
    const tripMonth = formatDateFull(startDate);

    const handlePreferenceChoice = (choice: 'indoor' | 'outdoor') => {
        setPreferenceChoice(choice);
        setPreferenceAnswered(true);
        // Simulate saving to memory database
        setTimeout(() => setMemorySaved(true), 1500);
    };

    return (
        <motion.div
            key="post-trip"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="p-6 max-w-4xl mx-auto"
        >
            {/* Post-Trip Header */}
            <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-rose-500/20 to-pink-500/10 border border-rose-500/30">
                <div className="flex items-center gap-2 mb-2">
                    <div className="px-2 py-1 rounded bg-rose-500/30 text-rose-300 text-xs font-bold">
                        POST-TRIP • MEMORY LOOP
                    </div>
                    <span className="text-rose-300 text-sm font-medium">Back home, nostalgic 🏡</span>
                </div>
                <p className="text-sm text-text-secondary">
                    Agent Active: <code className="text-rose-400">post_trip_agent</code>
                    {tripDateRange && <span className="ml-2">• Trip: {tripDateRange}</span>}
                </p>
            </div>

            {/* Your Swiss Story - Video/Timeline */}
            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="mb-6 p-5 rounded-xl bg-gradient-to-b from-canvas-elevated to-canvas-surface border border-white/10 overflow-hidden"
            >
                <div className="flex items-center gap-2 mb-4">
                    <span className="text-2xl">🎬</span>
                    <h3 className="font-bold text-white text-lg">Your Swiss Story</h3>
                    <span className="px-2 py-0.5 rounded-full bg-rose-500/30 text-rose-300 text-xs">Generated</span>
                </div>

                {/* Video Timeline Preview */}
                <div className="relative rounded-xl overflow-hidden bg-canvas-base border border-white/5 mb-4">
                    <div className="aspect-video bg-gradient-to-br from-blue-900/50 via-indigo-900/50 to-purple-900/50 flex items-center justify-center">
                        <div className="text-center">
                            <motion.div
                                animate={{ scale: [1, 1.1, 1] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="text-6xl mb-3"
                            >
                                🏔️
                            </motion.div>
                            <h4 className="text-xl font-bold text-white mb-1">{destination} Adventure</h4>
                            <p className="text-text-secondary text-sm">{country} • {tripMonth || 'Your Trip'}</p>
                            <button className="mt-4 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm transition-colors">
                                ▶️ Play Video Story
                            </button>
                        </div>
                    </div>
                </div>

                {/* Trip Highlights Timeline - Dynamic based on trip duration */}
                <div className="space-y-3">
                    <h4 className="text-sm font-medium text-text-secondary">Trip Highlights</h4>
                    {(() => {
                        // Calculate trip duration in days
                        const getTripDays = () => {
                            if (!startDate || !endDate) return 3; // Default to 3 days
                            const start = new Date(startDate);
                            const end = new Date(endDate);
                            const diffTime = Math.abs(end.getTime() - start.getTime());
                            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                            return diffDays; // This gives us the nights, which equals activity days
                        };

                        const tripDays = getTripDays();
                        const dayColors = [
                            { bg: 'bg-sky-500/30', text: 'text-sky-300' },
                            { bg: 'bg-emerald-500/30', text: 'text-emerald-300' },
                            { bg: 'bg-amber-500/30', text: 'text-amber-300' },
                            { bg: 'bg-purple-500/30', text: 'text-purple-300' },
                            { bg: 'bg-rose-500/30', text: 'text-rose-300' },
                            { bg: 'bg-indigo-500/30', text: 'text-indigo-300' },
                            { bg: 'bg-teal-500/30', text: 'text-teal-300' },
                            { bg: 'bg-orange-500/30', text: 'text-orange-300' },
                            { bg: 'bg-pink-500/30', text: 'text-pink-300' },
                            { bg: 'bg-cyan-500/30', text: 'text-cyan-300' },
                        ];

                        const highlights = [
                            { emoji: '✈️', text: `Arrived in Zurich → Train to ${destination}` },
                            { emoji: '🎿', text: 'First ski day - Sunny conditions' },
                            { emoji: '🍫', text: 'Chocolate making class in town' },
                            { emoji: '🏛️', text: <><strong>Matterhorn Museum</strong> (swapped from Gornergrat due to weather)</>, extra: '+ Lunch at Whymper-Stube' },
                            { emoji: '👋', text: 'Departure - Return flight home' },
                            { emoji: '🥾', text: 'Guided alpine hiking tour' },
                            { emoji: '🧀', text: 'Swiss cheese factory visit' },
                            { emoji: '🚡', text: 'Gornergrat Railway excursion' },
                            { emoji: '🌅', text: 'Sunrise photography session' },
                            { emoji: '🎁', text: 'Souvenir shopping & farewell dinner' },
                        ];

                        return Array.from({ length: tripDays }, (_, i) => {
                            const dayNum = i + 1;
                            const color = dayColors[i % dayColors.length];
                            const highlight = highlights[i] || { emoji: '📸', text: `Day ${dayNum} activities` };

                            return (
                                <div key={dayNum} className="flex items-start gap-3">
                                    <div className={`px-2 py-1 rounded ${color.bg} ${color.text} text-xs font-mono`}>Day {dayNum}</div>
                                    <div className="flex-1">
                                        <span className="text-white text-sm">{highlight.emoji} {highlight.text}</span>
                                        {highlight.extra && <p className="text-xs text-text-tertiary mt-0.5">{highlight.extra}</p>}
                                    </div>
                                </div>
                            );
                        });
                    })()}
                </div>
            </motion.div>

            {/* Preference Learning Question */}
            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="mb-6 p-5 rounded-xl bg-gradient-to-r from-indigo-500/20 to-violet-500/10 border border-indigo-500/30"
            >
                <div className="flex items-center gap-2 mb-3">
                    <span className="text-xl">🧠</span>
                    <h3 className="font-semibold text-white">Learning Your Preferences</h3>
                    <span className="px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-300 text-xs">post_trip_agent</span>
                </div>

                {!preferenceAnswered ? (
                    <>
                        <p className="text-text-primary mb-4">
                            You swapped the <strong className="text-amber-300">Gornergrat hike</strong> for the{" "}
                            <strong className="text-emerald-300">Matterhorn Museum</strong>—do you generally prefer{" "}
                            <strong className="text-white">indoor cultural activities</strong> when weather is below 0°C?
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => handlePreferenceChoice('indoor')}
                                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/30 transition-colors"
                            >
                                <span>🏛️</span>
                                Yes, prefer indoor
                            </button>
                            <button
                                onClick={() => handlePreferenceChoice('outdoor')}
                                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-300 hover:bg-amber-500/30 transition-colors"
                            >
                                <span>🥾</span>
                                No, keep outdoor
                            </button>
                        </div>
                    </>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center py-4"
                    >
                        {!memorySaved ? (
                            <div className="flex items-center justify-center gap-2 text-indigo-300">
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                    className="h-5 w-5 border-2 border-indigo-300/30 border-t-indigo-300 rounded-full"
                                />
                                Saving to your preference profile...
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <div className="flex items-center justify-center gap-2 text-emerald-400">
                                    <CheckCircle className="h-5 w-5" weight="fill" />
                                    Preference saved!
                                </div>
                                <p className="text-sm text-text-secondary">
                                    {preferenceChoice === 'indoor'
                                        ? "I'll suggest indoor cultural activities when weather is harsh on your next trip! 🏛️"
                                        : "I'll keep suggesting outdoor adventures, even in challenging weather! 🥾"}
                                </p>
                            </div>
                        )}
                    </motion.div>
                )}
            </motion.div>

            {/* Memory Stats */}
            {memorySaved && (
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="mb-6 p-4 rounded-xl bg-canvas-surface border border-white/10"
                >
                    <h4 className="text-sm font-medium text-text-secondary mb-3">📊 Trip Statistics</h4>
                    <div className="grid grid-cols-3 gap-4">
                        <div className="text-center">
                            <div className="text-2xl font-bold text-white">5</div>
                            <div className="text-xs text-text-tertiary">Days</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-white">4</div>
                            <div className="text-xs text-text-tertiary">Activities</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-emerald-400">1</div>
                            <div className="text-xs text-text-tertiary">Plan Swap</div>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Navigation */}
            <div className="mt-6 flex justify-between">
                <button
                    onClick={onBack}
                    className="flex items-center gap-2 px-4 py-2 text-text-secondary hover:text-white transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to In-Trip
                </button>
                <button
                    onClick={() => {
                        // Clear session storage and navigate to home
                        sessionStorage.clear();
                        window.location.href = '/';
                    }}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl font-medium bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg"
                >
                    <Sparkle className="h-4 w-4" weight="fill" />
                    New Adventure
                </button>
            </div>
        </motion.div>
    );
}

interface PlanningFlowProps {
    tripData?: {
        destination?: string;
        country?: string;
        emoji?: string;
        startDate?: string;
        endDate?: string;
        travelers?: number;
    };
    className?: string;
    onPhaseChange?: (phase: number, completedPhases: number[]) => void;
    onViewTrip?: () => void;
    onTripDataChange?: (data: Partial<NonNullable<PlanningFlowProps['tripData']>>) => void;
}

export function PlanningFlow({ tripData, className, onPhaseChange, onViewTrip, onTripDataChange }: PlanningFlowProps) {
    const router = useRouter();
    const params = useParams();
    const searchParams = useSearchParams();
    const tripId = params?.id as string;

    // Phase name mapping for terminal display (moved up for initialization use)
    const phaseNames: Record<PlanningSubPhase, string> = {
        flights: "Flight Selection",
        hotels: "Hotel Selection",
        itinerary: "Itinerary Planning",
        review: "Booking Review",
        payment: "Payment Processing",
        success: "Booking Complete",
        "pre-trip": "Pre-Trip Preparation",
        "in-trip": "In-Trip Co-Pilot",
        "post-trip": "Memory Loop"
    };

    const [currentPhase, setCurrentPhase] = React.useState<PlanningSubPhase>(() => {
        if (typeof window !== 'undefined') {
            // Priority 1: URL Search Param
            const paramPhase = searchParams?.get('phase');
            if (paramPhase && Object.keys(phaseNames).includes(paramPhase)) {
                return paramPhase as PlanningSubPhase;
            }

            // Priority 2: Session Storage
            if (tripId) {
                try {
                    const saved = sessionStorage.getItem(`planning-phase-${tripId}`);
                    if (saved && Object.keys(phaseNames).includes(saved)) {
                        return saved as PlanningSubPhase;
                    }
                } catch (e) {
                    console.error("Failed to load saved phase", e);
                }
            }
        }
        return "flights";
    });

    const currentPhaseRef = React.useRef(currentPhase);
    React.useEffect(() => {
        currentPhaseRef.current = currentPhase;
        if (currentPhase === 'in-trip') {
            router.push('/gg');
        }
    }, [currentPhase, router]);

    // Sync URL changes (e.g. Back button) to State
    // Only run when searchParams changes to avoid race conditions with local state updates
    React.useEffect(() => {
        const paramPhase = searchParams?.get('phase');
        if (paramPhase && Object.keys(phaseNames).includes(paramPhase) && paramPhase !== currentPhaseRef.current) {
            setCurrentPhase(paramPhase as PlanningSubPhase);
        }
    }, [searchParams]);

    // Helper to update phase and URL simultaneously
    const handlePhaseTransition = (phase: PlanningSubPhase) => {
        if (phase === 'in-trip') {
            router.push('/gg');
            return;
        }
        setCurrentPhase(phase);
        
        if (tripId && typeof window !== 'undefined') {
            sessionStorage.setItem(`planning-phase-${tripId}`, phase);
            
            const newParams = new URLSearchParams(searchParams?.toString());
            newParams.set('phase', phase);
            router.push(`?${newParams.toString()}`);
        }
    };

    // Pre-Trip Checklist States
    const [checklistItems, setChecklistItems] = React.useState(defaultChecklistItems);
    const [arPackingItems, setArPackingItems] = React.useState([
        { id: 'ar-1', title: 'Heavy Thermal Jacket', emoji: '🧥', reason: '-5°C predicted on Day 4 — essential for Gornergrat Hike at 3,089m', packed: false, urgent: true },
        { id: 'ar-2', title: 'Universal Adapter', emoji: '🔌', reason: 'Switzerland uses Type J plugs, different from rest of EU', packed: false },
        { id: 'ar-3', title: 'Passports', emoji: '🛂', reason: 'Checked against visa_requirements — No Visa needed for US Citizens', packed: true, verified: true },
        { id: 'ar-4', title: 'Waterproof Hiking Boots', emoji: '🥾', reason: 'Gornergrat trail may have ice and snow', packed: false },
        { id: 'ar-5', title: 'UV400 Sunglasses', emoji: '🕶️', reason: 'Intense UV reflection at 3,089m altitude', packed: false },
    ]);

    const handleToggleChecklistItem = (id: string) => {
        setChecklistItems(prev => prev.map(item => 
            item.id === id ? { ...item, status: item.status === 'completed' ? 'pending' : 'completed' } : item
        ));
    };

    const handleToggleArPackingItem = (id: string) => {
        setArPackingItems(prev => prev.map(item => 
            item.id === id ? { ...item, packed: !item.packed } : item
        ));
    };

    // Initialize session storage on mount if needed (for non-URL entry)
    React.useEffect(() => {
        if (tripId && typeof window !== 'undefined' && !searchParams?.get('phase')) {
             sessionStorage.setItem(`planning-phase-${tripId}`, currentPhase);
        }
    }, [tripId, currentPhase, searchParams]);
    const [flightMode, setFlightMode] = React.useState<"outbound" | "return">("outbound");
    const [selectedOutboundFlight, setSelectedOutboundFlight] = React.useState<FlightData | null>(null);
    const [selectedReturnFlight, setSelectedReturnFlight] = React.useState<FlightData | null>(null);
    const [selectedHotel, setSelectedHotel] = React.useState<HotelData | null>(null);
    const [selectedRoom, setSelectedRoom] = React.useState<RoomData | null>(null);
    const [selectedActivities, setSelectedActivities] = React.useState<Record<number, Activity>>({});
    const [selectedPaymentMethod, setSelectedPaymentMethod] = React.useState<PaymentMethod | undefined>();
    const [isProcessing, setIsProcessing] = React.useState(false);
    const [isCalendarOpen, setIsCalendarOpen] = React.useState(false);
    const [bookingReference, setBookingReference] = React.useState<string>(() => {
        if (typeof window !== 'undefined' && tripId) {
            try {
                const bookingData = sessionStorage.getItem(`booking-${tripId}`);
                if (bookingData) {
                    const parsed = JSON.parse(bookingData);
                    if (parsed.bookingReference) return parsed.bookingReference;
                }
            } catch (e) {
                console.error("Failed to load booking reference", e);
            }
        }
        return "";
    });
    const [inTripPlanSwitched, setInTripPlanSwitched] = React.useState(false);
    const [hotelsPhaseMessageSent, setHotelsPhaseMessageSent] = React.useState(false);

    // Itinerary Canvas State
    const {
        layer1Segments,
        placedEvents,
        selectedLayer1Id,
        initializeDayWithHotel,
        addLocation,
        updateCommute,
        setSelectedLayer1,
        addPlacedEvent,
        removePlacedEvent,
        updatePlacedEvent,
        clearDayEvents,
        undoClearDayEvents,
        lastClearedEvents,
        lastClearedLayer1Segments,
        updateHotelDetails,
        currentDayIndex,
        setCurrentDayIndex,
    } = useTripStore();

    // Itinerary view mode: "overview" (default) or "workbench" (editing a specific day)
    const [itineraryViewMode, setItineraryViewMode] = React.useState<"overview" | "workbench">("overview");

    // Handler to open a specific day's workbench
    const handleOpenDayWorkbench = (dayIndex: number) => {
        setCurrentDayIndex(dayIndex);
        setItineraryViewMode("workbench");
    };

    // Handler to go back to overview
    const handleBackToOverview = () => {
        setItineraryViewMode("overview");
        setSelectedLayer1(null); // Clear any selected location
    };

    // Derive currentDayId from currentDayIndex (0-indexed)
    const currentDayId = `day-${currentDayIndex + 1}`;
    const currentDayConfig = DAY_CONFIGS[currentDayIndex];

    // Get selected location name for display
    const selectedLocationName = React.useMemo(() => {
        if (!selectedLayer1Id) return undefined;
        const segment = layer1Segments[currentDayId]?.find(s => s.id === selectedLayer1Id);
        if (segment?.type === 'location') {
            return (segment as LocationSegment).locationName;
        }
        return undefined;
    }, [selectedLayer1Id, layer1Segments, currentDayId]);

    // Get the location ID for filtering activities (handling hotel segment IDs)
    const selectedLocationIdForFilter = React.useMemo(() => {
        if (!selectedLayer1Id) return null;
        const segment = layer1Segments[currentDayId]?.find(s => s.id === selectedLayer1Id);
        if (segment?.type === 'location') {
            const loc = segment as LocationSegment;
            // Check if this matches an available location by name
            const matchedLoc = AVAILABLE_LOCATIONS.find(al => loc.locationName === al.name);
            return matchedLoc?.id || loc.id;
        }
        return null;
    }, [selectedLayer1Id, layer1Segments, currentDayId]);

    // Helper: Add minutes to time string
    const addMinutesToTime = (time: string, minutes: number): string => {
        const [hours, mins] = time.split(':').map(Number);
        const totalMinutes = hours * 60 + mins + minutes;
        const newHours = Math.floor(totalMinutes / 60) % 24;
        const newMins = totalMinutes % 60;
        return `${String(newHours).padStart(2, '0')}:${String(newMins).padStart(2, '0')}`;
    };

    // Handle drag-and-drop from activity palette to chrono view
    const handleItineraryDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over) return;

        const dragData = active.data.current as { type: 'activity' | 'meal'; item: ItineraryActivity | ItineraryMeal } | undefined;
        const dropData = over.data.current as { dayId: string; time: string; layer1SegmentId: string | null } | undefined;

        if (!dragData || !dropData) return;

        const { type, item } = dragData;
        const { dayId, time, layer1SegmentId } = dropData;

        // Validate location match
        if (item.locationId !== 'any' && item.locationId !== layer1SegmentId) {
            // Check if the layer1SegmentId contains the location
            const segment = layer1Segments[dayId]?.find(s => s.id === layer1SegmentId);
            if (segment?.type === 'location') {
                const loc = segment as LocationSegment;
                const matchedLoc = AVAILABLE_LOCATIONS.find(al => loc.locationName === al.name);
                if (matchedLoc?.id !== item.locationId) {
                    addCanvasInteractionMessage(
                        `Tried to add ${item.title}`,
                        `This activity is only available at a different location. Try dropping it in the correct time block.`,
                        'itinerary_agent'
                    );
                    return;
                }
            } else {
                return; // Can't drop on commute
            }
        }

        // Create placed event
        const borderColor = type === 'activity'
            ? getActivityBorderColor((item as ItineraryActivity).type)
            : getMealBorderColor((item as ItineraryMeal).type);

        const placedEvent: PlacedEvent = {
            id: `placed-${Date.now()}`,
            sourceId: item.id,
            sourceType: type,
            parentLayer1Id: layer1SegmentId || '',
            startTime: time,
            endTime: addMinutesToTime(time, item.duration),
            title: item.title,
            borderColor,
            image: item.image,
        };

        addPlacedEvent(dayId, placedEvent);

        addCanvasInteractionMessage(
            `Added ${item.title} at ${time}`,
            `Great choice! I've added ${item.title} to your itinerary.`,
            'itinerary_agent'
        );
    };

    // Handle add location from Layer1Config
    const handleAddLocation = (locationId: string, startTime: string, endTime: string) => {
        const location = AVAILABLE_LOCATIONS.find(l => l.id === locationId);
        if (!location) return;

        const commuteDuration = getCommuteDuration('train'); // Default to train

        addLocation(currentDayId, {
            locationName: location.name,
            startTime,
            endTime,
            color: location.color,
        }, commuteDuration);

        addCanvasInteractionMessage(
            `Added ${location.name} to my itinerary`,
            `I've added ${location.name} from ${startTime} to ${endTime}. You can now drag activities specific to that location.`,
            'itinerary_agent'
        );
    };

    // Handle commute mode change
    const handleCommuteChange = (commuteId: string, mode: TransportMode) => {
        const newDuration = getCommuteDuration(mode);
        updateCommute(currentDayId, commuteId, mode, newDuration);
    };

    // Traveller details captured during Review
    type Traveler = { name: string; dob?: string; passportNumber?: string; passportExpiry?: string };
    const [travelerDetails, setTravelerDetails] = React.useState<Traveler[]>([]);
    const formatCurrency = (amount: number, currency: string = "USD") => {
        try {
            return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount);
        } catch {
            return `$${amount.toLocaleString()}`;
        }
    };

    const parsePriceString = (price: unknown): number => {
        if (typeof price === 'number') return price;
        if (typeof price === 'string') {
            const val = parseFloat(price.replace(/[^0-9.\-]/g, ''));
            return isNaN(val) ? 0 : val;
        }
        return 0;
    };


    // Flight strategy state
    const [flightStrategy, setFlightStrategyLocal] = React.useState<'pending' | 'fixed' | 'flexible'>('fixed');

    // Session store for sync with chat
    const { flightStrategy: sessionFlightStrategy, setFlightStrategy, addCanvasInteractionMessage } = useSessionStore();

    // Agent activity logging
    const { addLog } = useAgentActivityStore();

    // Backward compatibility - selectedFlight points to outbound
    const selectedFlight = selectedOutboundFlight;

    // Phase name mapping for terminal display
    // phaseNames is defined at the top of the component for initialization use

    // Auto-skip to fixed dates when entering flights phase with pending strategy
    React.useEffect(() => {
        if (currentPhase === "flights" && flightStrategy === 'pending') {
            // Automatically set to fixed dates (like clicking skip strategy selection)
            setFlightStrategyLocal('fixed');
            setFlightStrategy('fixed');
            addCanvasInteractionMessage(
                "I'll skip strategy selection",
                "No problem! Let's look at the available flights.",
                'flights_agent'
            );
        }
    }, [currentPhase, flightStrategy, setFlightStrategy, addCanvasInteractionMessage]);

    // Reverse sync: Listen for session store changes (from chat clicks) and update local state
    React.useEffect(() => {
        if (sessionFlightStrategy && sessionFlightStrategy !== flightStrategy && sessionFlightStrategy !== 'pending') {
            // Chat button was clicked - update local state to trigger canvas transition
            setFlightStrategyLocal(sessionFlightStrategy);
        }
    }, [sessionFlightStrategy, flightStrategy]);

    // Log phase transitions
    React.useEffect(() => {
        const phaseName = phaseNames[currentPhase];
        addLog({ agent: "phase_controller", action: `Entered: ${phaseName}`, status: "info" });

        // Add phase-specific activity
        if (currentPhase === "flights") {
            setTimeout(() => addLog({ agent: "flights_agent", action: "Loading available flights", status: "start" }), 300);
            setTimeout(() => addLog({ agent: "flights_agent", action: `Found flights to ${tripData?.destination || 'destination'}`, status: "success" }), 800);
        } else if (currentPhase === "hotels") {
            setTimeout(() => addLog({ agent: "hotels_agent", action: "Searching accommodations", status: "start" }), 300);
            setTimeout(() => addLog({ agent: "hotels_agent", action: "Loaded hotel options", status: "success" }), 700);
        } else if (currentPhase === "itinerary") {
            setTimeout(() => addLog({ agent: "itinerary_agent", action: "Building daily schedule", status: "start" }), 300);
            setTimeout(() => addLog({ agent: "activities_agent", action: "AI-selecting recommended activities", status: "start" }), 600);
            setTimeout(() => addLog({ agent: "activities_agent", action: "Activities auto-selected", status: "success" }), 1000);
        } else if (currentPhase === "review") {
            setTimeout(() => addLog({ agent: "booking_agent", action: "Preparing booking summary", status: "start" }), 300);
            setTimeout(() => addLog({ agent: "pricing_agent", action: "Calculating total cost", status: "start" }), 500);
            setTimeout(() => addLog({ agent: "pricing_agent", action: "Price finalized", status: "success" }), 900);
        } else if (currentPhase === "payment") {
            setTimeout(() => addLog({ agent: "payment_gateway", action: "Initializing secure payment", status: "start" }), 300);
        } else if (currentPhase === "pre-trip") {
            setTimeout(() => addLog({ agent: "pre_trip_agent", action: "Loading countdown and checklist", status: "start" }), 300);
            setTimeout(() => addLog({ agent: "document_agent", action: "Verifying travel documents", status: "start" }), 600);
            setTimeout(() => addLog({ agent: "weather_agent", action: "Fetching forecast for trip dates", status: "start" }), 900);
        } else if (currentPhase === "in-trip") {
            setTimeout(() => addLog({ agent: "copilot_agent", action: "Real-time trip monitoring active", status: "info" }), 300);
            setTimeout(() => addLog({ agent: "weather_agent", action: "Checking local conditions", status: "start" }), 600);
        } else if (currentPhase === "post-trip") {
            setTimeout(() => addLog({ agent: "memory_agent", action: "Processing trip highlights", status: "start" }), 300);
            setTimeout(() => addLog({ agent: "analytics_agent", action: "Generating trip statistics", status: "start" }), 600);
            setTimeout(() => addLog({ agent: "memory_agent", action: "Memory loop created", status: "success" }), 1000);
        }
    }, [currentPhase, addLog, tripData?.destination]);

    // Notify parent of main phase changes based on current sub-phase
    React.useEffect(() => {
        if (!onPhaseChange) return;

        // Determine main journey phase based on current sub-phase
        // flights/hotels/itinerary = Phase 2 (Dynamic Canvas/Planning)
        // review/payment = Phase 3 (Smart Checkout)
        // success = Phase 3 completed
        // pre-trip = Phase 4 (Anxiety Killer)
        // in-trip = Phase 5 (Co-Pilot)
        let activePhase = 2;
        let completedPhases = [1]; // Phase 1 (Vibe Check) is always completed when here

        if (currentPhase === "review" || currentPhase === "payment") {
            activePhase = 3;
            completedPhases = [1, 2]; // Planning is completed
        } else if (currentPhase === "success") {
            activePhase = 3;
            completedPhases = [1, 2, 3]; // Checkout is completed
        } else if (currentPhase === "pre-trip") {
            activePhase = 4; // Anxiety Killer phase
            completedPhases = [1, 2, 3]; // All previous phases completed
        } else if (currentPhase === "in-trip") {
            activePhase = 5; // Co-Pilot phase
            completedPhases = [1, 2, 3, 4]; // All previous phases completed
        } else if (currentPhase === "post-trip") {
            activePhase = 6; // Memory Loop phase
            completedPhases = [1, 2, 3, 4, 5]; // All previous phases completed
        }

        onPhaseChange(activePhase, completedPhases);
    }, [currentPhase, onPhaseChange]);

    // Calculate number of nights
    const nights = tripData?.startDate && tripData?.endDate
        ? Math.ceil((new Date(tripData.endDate).getTime() - new Date(tripData.startDate).getTime()) / (1000 * 60 * 60 * 24))
        : 3;

    // Get destination-specific data from centralized mock data
    const destinationId = tripData?.destination?.toLowerCase() || 'zermatt';

    const flights = React.useMemo(() =>
        getFlightsForDestination(destinationId, flightMode) as unknown as FlightData[],
        [destinationId, flightMode]
    );

    const hotels = React.useMemo(() =>
        getHotelsForDestination(destinationId) as unknown as HotelData[],
        [destinationId]
    );

    const rooms = React.useMemo(() =>
        ROOMS as unknown as RoomData[],
        []
    );

    // Per-city date selections
    // City-level stay duration via date range (before revealing hotels)
    const [cityDates, setCityDates] = React.useState<Record<string, { start?: string; end?: string }>>({});
    const [openCalendarForCity, setOpenCalendarForCity] = React.useState<string | null>(null);

    // Per-city multi-hotel selections with per-hotel dates/room
    const [selectedHotelsByCity, setSelectedHotelsByCity] = React.useState<Record<string, Record<string, { start?: string; end?: string; roomId?: string }>>>({});
    const [openHotelPanel, setOpenHotelPanel] = React.useState<{ city: string; hotelId: string } | null>(null);
    const [openCalendarForHotel, setOpenCalendarForHotel] = React.useState<{ city: string; hotelId: string } | null>(null);
    const [hotelSelectionConfirmed, setHotelSelectionConfirmed] = React.useState(false);
    const prevSubPhaseRef = React.useRef<PlanningSubPhase>(currentPhase);
    const updateTripMetadata = useTripStore((s) => s.updateTripMetadata);

    // City discovery panel selections (multi-select)
    const nearbyCities = React.useMemo(() => NEARBY_CITIES[destinationId] || [], [destinationId]);
    const defaultMainCityId = React.useMemo(() => (NEARBY_CITIES[destinationId]?.[0]?.id) || destinationId, [destinationId]);
    const [selectedCityIds, setSelectedCityIds] = React.useState<string[]>([]);
    const [hotelSubStep, setHotelSubStep] = React.useState<"city" | "hotels">("city");
    const [citiesLocked, setCitiesLocked] = React.useState(false);
    const [activeHotelCity, setActiveHotelCity] = React.useState<string | null>(null);
    const [expandedCities, setExpandedCities] = React.useState<Record<string, boolean>>({});

    // Soft-warning helper: detect if any hotels are selected in any city
    const hasAnySelectedHotels = React.useMemo(() => {
        return Object.keys(selectedHotelsByCity).some((city) =>
            Object.keys(selectedHotelsByCity[city] || {}).length > 0
        );
    }, [selectedHotelsByCity]);

    // Initialize selection with main destination
    React.useEffect(() => {
        const main = defaultMainCityId;
        setSelectedCityIds((prev) => (prev.includes(main) ? prev : [main, ...prev]));
    }, [defaultMainCityId]);

    // On entering Hotels phase, show City Selection unless locked
    React.useEffect(() => {
        if (currentPhase === "hotels") {
            setHotelSubStep(citiesLocked ? "hotels" : "city");
        }
    }, [currentPhase, citiesLocked]);

    // Keep active city aligned with selections
    React.useEffect(() => {
        const idToName = (id: string) => nearbyCities.find((c) => c.id === id)?.name || id;
        const names = selectedCityIds.map(idToName);
        if (!activeHotelCity && names.length > 0) {
            setActiveHotelCity(names[0]);
        } else if (activeHotelCity && !names.includes(activeHotelCity)) {
            setActiveHotelCity(names[0] || null);
        }
    }, [selectedCityIds, nearbyCities, activeHotelCity]);

    const toggleCity = React.useCallback((id: string) => {
        setSelectedCityIds((prev) => {
            const next = prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id];
            // Clean up any state tied to an unselected city
            if (!next.includes(id)) {
                const displayName = nearbyCities.find((c) => c.id === id)?.name || id;
                setCityDates((d) => {
                    const { [displayName]: _, ...rest } = d as any;
                    return rest;
                });
                setSelectedHotelsByCity((m) => {
                    const { [displayName]: _, ...rest } = m as any;
                    return rest;
                });
                if (openHotelPanel?.city === displayName) setOpenHotelPanel(null);
                if (openCalendarForCity === displayName) setOpenCalendarForCity(null);
                if (openCalendarForHotel?.city === displayName) setOpenCalendarForHotel(null);
            }
            return next;
        });
    }, [nearbyCities, openCalendarForCity, openCalendarForHotel, openHotelPanel]);

    const formatDisplayDate = (iso?: string) =>
        iso ? new Date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : 'Select';

    const handleCityDateSelect = React.useCallback((city: string, date: string, isStart: boolean) => {
        setCityDates((prev) => {
            const existing = prev[city] || {};
            const next = { ...existing } as { start?: string; end?: string };
            if (isStart) {
                next.start = date;
                if (next.end && new Date(next.end) < new Date(date)) next.end = undefined;
            } else {
                next.end = date;
            }
            return { ...prev, [city]: next };
        });
        // Modifying dates collapses the city chip (refresh availability UX)
        setExpandedCities((prev) => ({ ...prev, [city]: false }));
    }, []);

    // Initialize traveller details slots when entering Review or traveler count changes
    React.useEffect(() => {
        if (currentPhase !== "review") return;
        setTravelerDetails((prev) => {
            const count = Math.max(1, tripData?.travelers || 1);
            const next = prev.slice(0, count);
            while (next.length < count) next.push({ name: "" });
            return next;
        });
    }, [currentPhase, tripData?.travelers]);

    // Persist traveller details
    React.useEffect(() => {
        try {
            const tripIdMatch = typeof window !== 'undefined' ? window.location.pathname.match(/\/trip\/([^\/?#]+)/) : null;
            const tripId = tripIdMatch?.[1];
            if (!tripId) return;
            const raw = sessionStorage.getItem(`trip-${tripId}`);
            const data = raw ? JSON.parse(raw) : {};
            
            // Store details separately from count
            data.travelerDetails = travelerDetails;
            
            // Update count if we have details, otherwise respect existing count (don't zero it out)
            if (travelerDetails.length > 0) {
                data.travelers = travelerDetails.length;
            } else if (Array.isArray(data.travelers) && data.travelers.length === 0) {
                 // If it was already an empty array (legacy bug), try to recover or leave as is
                 // But TripPage expects number. If we have no details, maybe we shouldn't touch it if it's a number.
            }
            
            sessionStorage.setItem(`trip-${tripId}`, JSON.stringify(data));
        } catch { }
    }, [travelerDetails]);

    // Initialize traveler details from tripData count if needed
    React.useEffect(() => {
        if (tripData?.travelers && (!travelerDetails || travelerDetails.length === 0)) {
            const count = tripData.travelers;
            if (count > 0) {
                const initial: Traveler[] = Array(count).fill(null).map(() => ({ 
                    name: "", 
                    dob: "", 
                    passportNumber: "", 
                    passportExpiry: "" 
                }));
                setTravelerDetails(initial);
            }
        }
    }, [tripData?.travelers]);

    const calcCityNights = (city: string) => {
        const d = cityDates[city];
        if (!d?.start || !d?.end) return 0;
        const start = new Date(d.start).getTime();
        const end = new Date(d.end).getTime();
        const nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
        return nights > 0 ? nights : 0;
    };

    const toggleHotelSelection = (city: string, hotelId: string) => {
        setSelectedHotelsByCity((prev) => {
            const cityMap = prev[city] ? { ...prev[city] } : {};
            if (cityMap[hotelId]) {
                delete cityMap[hotelId];
            } else {
                cityMap[hotelId] = {};
            }
            return { ...prev, [city]: cityMap };
        });
        setOpenHotelPanel({ city, hotelId });
    };

    const setHotelDates = (city: string, hotelId: string, date: string, isStart: boolean) => {
        setSelectedHotelsByCity((prev) => {
            const cityMap = { ...(prev[city] || {}) };
            const details = { ...(cityMap[hotelId] || {}) } as { start?: string; end?: string; roomId?: string };
            if (isStart) {
                details.start = date;
                if (details.end && new Date(details.end) < new Date(date)) details.end = undefined;
            } else {
                details.end = date;
            }
            cityMap[hotelId] = details;
            return { ...prev, [city]: cityMap };
        });
    };

    const setHotelRoom = (city: string, hotelId: string, roomId: string, hotelObj: HotelData, roomObj: RoomData) => {
        setSelectedHotelsByCity((prev) => {
            const cityMap = { ...(prev[city] || {}) };
            const details = { ...(cityMap[hotelId] || {}) } as { start?: string; end?: string; roomId?: string };
            details.roomId = roomId;
            cityMap[hotelId] = details;
            return { ...prev, [city]: cityMap };
        });
        // Keep legacy selection for downstream flow
        setSelectedHotel(hotelObj);
        setSelectedRoom(roomObj);
    };

    // Reset confirmation if user changes selections or dates
    React.useEffect(() => {
        setHotelSelectionConfirmed(false);
    }, [selectedHotelsByCity, cityDates]);

    const hasCompleteHotelSelection = React.useMemo(() => {
        for (const city of Object.keys(selectedHotelsByCity)) {
            const hotelsMap = selectedHotelsByCity[city];
            for (const hid of Object.keys(hotelsMap)) {
                const det = hotelsMap[hid];
                if (det.start && det.end && det.roomId) return true;
            }
        }
        return false;
    }, [selectedHotelsByCity]);

    const buildCityHotelMap = React.useCallback((groups: Array<{ city: string; hotels: HotelData[] }> | null | undefined) => {
        const map: Record<string, Record<string, HotelData>> = {};
        (groups || []).forEach((g) => {
            map[g.city] = {} as Record<string, HotelData>;
            g.hotels.forEach((h: HotelData) => (map[g.city][h.id] = h));
        });
        return map;
    }, []);

    const formatIso = (iso?: string) =>
        iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';

    const calcNightsRange = (start?: string, end?: string) => {
        if (!start || !end) return 0;
        const s = new Date(start).getTime();
        const e = new Date(end).getTime();
        const n = Math.ceil((e - s) / (1000 * 60 * 60 * 24));
        return n > 0 ? n : 0;
    };

    const handleConfirmHotels = () => {
        const hotelMap = buildCityHotelMap(cityGroups as any);
        let total = 0;
        const lines: string[] = [];

        // Cities and city date ranges
        Object.keys(cityDates).forEach((city) => {
            const d = cityDates[city];
            if (d?.start && d?.end) {
                const n = calcNightsRange(d.start, d.end);
                lines.push(`• ${city}: ${formatIso(d.start)} → ${formatIso(d.end)} (${n} ${n === 1 ? 'night' : 'nights'})`);
            }
        });

        // Selected hotels details
        const hotelLines: string[] = [];
        Object.keys(selectedHotelsByCity).forEach((city) => {
            const hotelsMap = selectedHotelsByCity[city];
            Object.keys(hotelsMap).forEach((hid) => {
                const det = hotelsMap[hid];
                if (!det.start || !det.end || !det.roomId) return;
                const hotel = hotelMap[city]?.[hid];
                const room = rooms.find((r) => r.id === det.roomId);
                const nights = calcNightsRange(det.start, det.end);
                const cost = room ? room.pricePerNight * nights : 0;
                total += cost;
                const roomName = room?.name || 'Room';
                hotelLines.push(`• ${city} — ${hotel?.name || 'Hotel'}\n  Check-in: ${formatIso(det.start)} • Check-out: ${formatIso(det.end)} • ${nights} ${nights === 1 ? 'night' : 'nights'}\n  Room: ${roomName} • Est. ${cost > 0 ? `$${cost.toLocaleString()}` : '—'}`);
            });
        });

        const content = [
            `I've captured your hotel selections. Here's a quick summary:`,
            '',
            lines.length ? `Stays by city:\n${lines.join('\n')}` : 'Stays by city: —',
            '',
            hotelLines.length ? `Selected hotels:\n${hotelLines.join('\n')}` : 'Selected hotels: —',
            '',
            `Estimated total for hotels: ${total > 0 ? `$${total.toLocaleString()}` : '—'}`,
            '',
            `If everything looks good, you can proceed to the itinerary. Feel free to adjust any dates or rooms before continuing.`,
        ].join('\n');

        useSessionStore.setState((state) => ({
            messages: [
                ...state.messages,
                {
                    id: `hotels_confirm_${Date.now()}`,
                    type: 'agent',
                    content,
                    author: 'hotel_search_agent',
                    timestamp: new Date(),
                },
            ],
        }));

        setHotelSelectionConfirmed(true);
    };

    // Remove confirmation message when navigating back from Hotels to Flights
    React.useEffect(() => {
        const prev = prevSubPhaseRef.current;
        if (prev === "hotels" && currentPhase === "flights") {
            useSessionStore.setState((state) => ({
                messages: state.messages.filter((m) => !m.id.startsWith("hotels_confirm_")),
            }));
            setHotelSelectionConfirmed(false);
        }
        prevSubPhaseRef.current = currentPhase;
    }, [currentPhase]);

    // On initial mount, if we are at Flights, ensure no leftover hotel confirmation message is shown
    React.useEffect(() => {
        if (currentPhase === "flights") {
            useSessionStore.setState((state) => ({
                messages: state.messages.filter((m) => !m.id.startsWith("hotels_confirm_")),
            }));
            setHotelSelectionConfirmed(false);
        }
        // run once on mount
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const getActivitiesForDay = React.useCallback((day: number): Activity[] => {
        const activities = getActivitiesForDestination(destinationId, day);
        return activities.map(a => ({
            id: a.id,
            title: a.title,
            description: a.description,
            duration: a.duration,
            price: a.price,
            image: a.image,
            category: a.category,
        }));
    }, [destinationId]);

    // Append guidance message in chat when entering the Hotels phase (once)
    React.useEffect(() => {
        if (currentPhase === "hotels" && !hotelsPhaseMessageSent) {
            const destName = tripData?.destination || "your destination";
            const days = nights || 3;
            const msg = `I see you're planning a trip to ${destName} for ${days} ${days === 1 ? 'day' : 'days'}. To make the experience more enjoyable and give you a chance to explore more, I'd suggest considering one additional city alongside your current choice. That said, given the length of your trip, I'd recommend limiting it to no more than 4 cities in total.`;
            useSessionStore.setState((state) => ({
                messages: [
                    ...state.messages,
                    {
                        id: `hotels_hint_${Date.now()}`,
                        type: "agent",
                        content: msg,
                        author: "hotel_search_agent",
                        timestamp: new Date(),
                    },
                ],
            }));
            setHotelsPhaseMessageSent(true);
        }
    }, [currentPhase, hotelsPhaseMessageSent, tripData?.destination, nights]);

    // Remove the Hotels hint message when leaving the Hotels phase
    React.useEffect(() => {
        if (currentPhase !== "hotels") {
            useSessionStore.setState((state) => ({
                messages: state.messages.filter((m) => !m.id.startsWith("hotels_hint_")),
            }));
            setHotelsPhaseMessageSent(false);
        }
    }, [currentPhase]);

    // Cleanup on unmount to ensure hint doesn't persist if navigating away entirely
    React.useEffect(() => {
        return () => {
            useSessionStore.setState((state) => ({
                messages: state.messages.filter((m) => !m.id.startsWith("hotels_hint_")),
            }));
        };
    }, []);

    // City groups for Zermatt multi-city suggestion
    const cityGroups = React.useMemo(() => {
        const destLower = (tripData?.destination || "").toLowerCase();

        const clampPrice = (p: number) => Math.min(450, Math.max(150, p));

        const makeHotel = (id: string, name: string, address: string, rating: number, price: number, image: string): HotelData => ({
            id,
            name,
            address,
            rating,
            reviewCount: Math.floor(400 + Math.random() * 900),
            pricePerNight: clampPrice(price),
            image,
            amenities: ["wifi", "breakfast"],
            distanceFromCenter: `${(Math.random() * 1.2 + 0.1).toFixed(1)} km`,
        });

        // Helper to generate default hotels for any city
        const generateDefaultHotels = (cityName: string, cityId: string, count: number = 3): HotelData[] => {
            const basePrice = 200;
            const priceVariations = [180, 220, 260, 300, 350];
            const ratings = [4, 4.5, 5];
            
            // Custom image mapping for specific cities
            const cityImages: Record<string, string[]> = {
                "thun": ["/hotel1.jpeg", "/hotel2.jpg", "/hotel4.jpeg"],
                "interlaken": ["/hotel5.jpeg", "/hotel6.jpeg", "/hotel7.jpeg"],
                "grindelwald": ["/hotel8.jpg", "/hotel9.jpeg", "/hotel10.jpeg"],
                "lucerne": ["/hotel12.jpeg", "/hotel13.jpeg", "/hotel14.jpeg"],
                "zurich": ["/hotel15.jpeg", "/hotel16.jpeg", "/hotel17.jpeg"],
                "brienz": ["/hotel18.jpeg", "/hotel19.jpeg", "/hotel20.jpeg"],
                "lauterbrunnen": ["/hotel21.jpeg", "/hotel22.jpeg", "/hotel23.jpg"],
                "munsingen": ["/hotel24.jpeg", "/hotel3.jpeg", "/hotel11.jpeg"],
            };

            const defaultImages = [
                "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=400&q=80",
                "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=400&q=80",
                "https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=400&q=80",
                "https://images.unsplash.com/photo-1549740425-5e9ed4d8a2df?auto=format&fit=crop&w=400&q=80",
                "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80",
            ];

            const hotelNames = [
                [`${cityName} Grand Hotel`, `${cityName} Boutique Hotel`, `${cityName} Alpine Lodge`],
                [`Hotel ${cityName}`, `The ${cityName}`, `${cityName} Plaza`],
                [`${cityName} Central`, `${cityName} View Hotel`, `${cityName} Resort`],
            ];
            const addresses = [
                [`Main Street 1, ${cityName}`, `City Center, ${cityName}`, `Mountain View 5, ${cityName}`],
                [`Bahnhofstrasse 10, ${cityName}`, `Lakefront 2, ${cityName}`, `Old Town Square, ${cityName}`],
                [`Alpine Road 8, ${cityName}`, `Riverside 3, ${cityName}`, `Historic District, ${cityName}`],
            ];

            const nameSet = hotelNames[cityId.charCodeAt(0) % hotelNames.length];
            const addressSet = addresses[cityId.charCodeAt(0) % addresses.length];

            // Determine which images to use - use cityId (already lowercase) for lookup
            const hasCityImages = cityImages[cityId] !== undefined;
            const images = hasCityImages ? cityImages[cityId]! : defaultImages;

            return Array.from({ length: count }, (_, i) => {
                const seed = cityId.charCodeAt(0) + i;
                // For cities with custom images, use them sequentially; for others, use seed-based selection
                const image = hasCityImages 
                    ? images[i % images.length] 
                    : images[seed % images.length];

                return makeHotel(
                    `${cityId}-${i + 1}`,
                    nameSet[i % nameSet.length],
                    addressSet[i % addressSet.length],
                    ratings[seed % ratings.length],
                    basePrice + priceVariations[seed % priceVariations.length],
                    image
                );
            });
        };

        if (destLower === "zermatt") {
            const zermattHotels = (hotels || []).slice(0, 3);

            // Hardcoded hotel groups for specific cities
            const hardcodedGroups: Record<string, HotelData[]> = {
                "Zermatt": zermattHotels,
                // Cities removed from here (Thun, Zurich, Lucerne, Interlaken) to use generateDefaultHotels with custom images
                "Montreux": [
                    makeHotel("montreux-1", "Fairmont Le Montreux Palace", "Avenue Claude Nobs 2, Montreux", 5, 480, "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=400&q=80"),
                    makeHotel("montreux-2", "Eurotel Montreux", "Grand'Rue 81, Montreux", 4, 230, "https://images.unsplash.com/photo-1549740425-5e9ed4d8a2df?auto=format&fit=crop&w=400&q=80"),
                ],
                "Lausanne": [
                    makeHotel("lausanne-1", "Royal Savoy Hotel & Spa", "Avenue d'Ouchy 40, Lausanne", 5, 390, "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=400&q=80"),
                    makeHotel("lausanne-2", "Hotel de la Paix", "Avenue Benjamin-Constant 5, Lausanne", 4, 220, "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=400&q=80"),
                ],
            };

            // Build groups for all selected cities
            const groups: Array<{ city: string; hotels: HotelData[] }> = [];

            // Map selectedCityIds to city names using nearbyCities
            const idToName = (id: string) => nearbyCities.find((c) => c.id === id)?.name || id;

            // Create groups for each selected city - iterate over IDs to preserve correct ID for image lookup
            selectedCityIds.forEach((cityId) => {
                const cityName = idToName(cityId);
                if (hardcodedGroups[cityName]) {
                    groups.push({ city: cityName, hotels: hardcodedGroups[cityName] });
                } else {
                    // Generate default hotels for cities not in hardcoded list
                    groups.push({ city: cityName, hotels: generateDefaultHotels(cityName, cityId) });
                }
            });

            return groups;
        }

        if (destLower.includes("cortina")) {
            const cortinaHotels = (hotels || []).slice(0, 3);
            const groups = [
                { city: "Cortina d'Ampezzo", hotels: cortinaHotels },
                {
                    city: "Bolzano",
                    hotels: [
                        makeHotel("bolzano-1", "Parkhotel Laurin", "Via Laurin 4, Bolzano", 4.5, 240, "https://images.unsplash.com/photo-1559599101-f09722fb4948?auto=format&fit=crop&w=400&q=80"),
                        makeHotel("bolzano-2", "Hotel Greif", "Piazza Walther 1, Bolzano", 4.5, 220, "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=400&q=80"),
                    ],
                },
                {
                    city: "Ortisei",
                    hotels: [
                        makeHotel("ortisei-1", "Adler Spa Resort Dolomiti", "Via Rezia 7, Ortisei", 5, 380, "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=400&q=80"),
                        makeHotel("ortisei-2", "Hotel Angelo Engel", "Via Petlin 35, Ortisei", 4, 260, "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=400&q=80"),
                    ],
                },
                {
                    city: "Canazei",
                    hotels: [
                        makeHotel("canazei-1", "Hotel La Perla", "Via Templari 9, Canazei", 4, 210, "https://images.unsplash.com/photo-1521401830884-6c03c1c87ebb?auto=format&fit=crop&w=400&q=80"),
                        makeHotel("canazei-2", "Hotel Dolomiti", "Via Roma 87, Canazei", 3.5, 180, "https://images.unsplash.com/photo-1528909514045-2fa4ac7a08ba?auto=format&fit=crop&w=400&q=80"),
                    ],
                },
            ];
            return groups.filter((g) => selectedCityIds.includes(g.city.toLowerCase()) || selectedCityIds.includes(g.city));
        }

        if (destLower === "innsbruck") {
            const innsbruckHotels = (hotels || []).slice(0, 3);
            const groups = [
                { city: "Innsbruck", hotels: innsbruckHotels },
                {
                    city: "Hall in Tirol",
                    hotels: [
                        makeHotel("hall-1", "Hotel Kontor", "Arbesgasse 10, Hall in Tirol", 4, 170, "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=400&q=80"),
                        makeHotel("hall-2", "Gasthof Badl", "Haller Innbrücke 4, Hall in Tirol", 3.5, 140, "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=400&q=80"),
                    ],
                },
                {
                    city: "Seefeld",
                    hotels: [
                        makeHotel("seefeld-1", "Astoria Resort", "Geigenbühelstraße 185, Seefeld", 5, 320, "https://images.unsplash.com/photo-1549740425-5e9ed4d8a2df?auto=format&fit=crop&w=400&q=80"),
                        makeHotel("seefeld-2", "Hotel Eden", "Münchener Straße 136, Seefeld", 4, 210, "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80"),
                    ],
                },
                {
                    city: "Garmisch-Partenkirchen",
                    hotels: [
                        makeHotel("gapa-1", "Hyperion Hotel Garmisch", "Alpspitzstraße 12, Garmisch-Partenkirchen", 4.5, 260, "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=400&q=80"),
                        makeHotel("gapa-2", "Hotel Königshof", "St.-Martin-Straße 4, Garmisch-Partenkirchen", 4, 190, "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=400&q=80"),
                    ],
                },
            ];
            return groups.filter((g) => selectedCityIds.includes(g.city.toLowerCase()) || selectedCityIds.includes(g.city));
        }

        // Generic fallback for any other destination
        if (selectedCityIds.length > 0) {
            const groups: Array<{ city: string; hotels: HotelData[] }> = [];
            const idToName = (id: string) => nearbyCities.find((c) => c.id === id)?.name || id;

            selectedCityIds.forEach((cityId) => {
                const cityName = idToName(cityId);
                groups.push({ city: cityName, hotels: generateDefaultHotels(cityName, cityId) });
            });
            return groups;
        }

        return null;
    }, [tripData?.destination, hotels, selectedCityIds, nearbyCities]);

    // Auto-select recommended activities for all days when entering itinerary phase
    React.useEffect(() => {
        if (currentPhase === "itinerary" && Object.keys(selectedActivities).length === 0) {
            const recommendedActivities: Record<number, Activity> = {};
            const tripDays = nights; // Use nights as the number of activity days

            for (let day = 1; day <= tripDays; day++) {
                const dayActivities = getActivitiesForDay(day);
                if (dayActivities.length > 0) {
                    // Select the first activity as the AI-recommended choice
                    recommendedActivities[day] = dayActivities[0];
                }
            }

            setSelectedActivities(recommendedActivities);
        }
    }, [currentPhase, nights, getActivitiesForDay, selectedActivities]);

    // Initialize itinerary canvas with hotel when entering itinerary phase
    React.useEffect(() => {
        if (currentPhase === "itinerary") {
            const currentDayCity = currentDayConfig?.primaryLocation;
            let hotelName = (currentDayCity ? `Hotel ${currentDayCity}` : "Hotel Interlaken");

            // Check if day is already initialized
            if (!layer1Segments[currentDayId] || layer1Segments[currentDayId].length === 0) {
                const hotelColor = "#1e3a5f"; // Navy blue
                initializeDayWithHotel(currentDayId, hotelName, hotelColor);
            } else {
                // Check if update is needed to avoid infinite loop
                const needsUpdate = layer1Segments[currentDayId].some(seg => 
                    seg.type === 'location' && 
                    (seg.id.includes('hotel') || seg.id.includes('accommodation')) &&
                    (seg as LocationSegment).locationName !== hotelName
                );
                
                if (needsUpdate) {
                    // Update existing segments with the correct hotel name
                    updateHotelDetails(currentDayId, hotelName);
                }
            }
        }
    }, [currentPhase, layer1Segments, currentDayId, selectedHotel, initializeDayWithHotel, updateHotelDetails, currentDayConfig, selectedHotelsByCity, cityGroups]);

    // Compute hotel stays (multi-city, multi-hotel) and total
    const hotelStays = React.useMemo(() => {
        const stays: Array<{
            city: string;
            hotel?: HotelData;
            room?: RoomData;
            start?: string;
            end?: string;
            nights: number;
            cost: number;
        }> = [];
        let total = 0;
        const hotelMap = buildCityHotelMap(cityGroups as any);

        Object.keys(selectedHotelsByCity).forEach((city) => {
            const hotelsMap = selectedHotelsByCity[city];
            Object.keys(hotelsMap).forEach((hid) => {
                const det = hotelsMap[hid];
                let hotel = hotelMap[city]?.[hid];

                // Fallback lookup if not found in current city groups (e.g. restoration before tripData load)
                if (!hotel) {
                    Object.values(HOTELS_BY_DESTINATION).some(group => {
                        const found = group.find(h => h.id === hid);
                        if (found) {
                            hotel = found;
                            return true;
                        }
                        return false;
                    });
                }

                // Fallback to city-level or trip-level dates if per-hotel dates are missing
                const fallbackStart = cityDates[city]?.start || tripData?.startDate;
                const fallbackEnd = cityDates[city]?.end || tripData?.endDate;
                const start = det.start || fallbackStart;
                const end = det.end || fallbackEnd;
                // Choose room if set; otherwise undefined (price will fallback to hotel price)
                const room = det.roomId ? rooms.find((r) => r.id === det.roomId) : undefined;
                const n = calcNightsRange(start, end) || Math.max(1, nights || 1);
                const nightly = (room?.pricePerNight ?? hotel?.pricePerNight ?? 0);
                const cost = nightly * n;
                total += cost;
                stays.push({ city, hotel, room, start, end, nights: n, cost });
            });
        });

        // Persist hotel selections per city with dates and names in sessionStorage
        try {
            const tripIdMatch = typeof window !== 'undefined' ? window.location.pathname.match(/\/trip\/([^/?#]+)/) : null;
            const tripId = tripIdMatch?.[1];
            if (tripId) {
                const raw = sessionStorage.getItem(`trip-${tripId}`);
                const data = raw ? JSON.parse(raw) : {};
                // persist city dates too
                data.cityDates = cityDates;
                data.hotelsByCity = Object.keys(selectedHotelsByCity).reduce((acc, city) => {
                    const hotelsMap = selectedHotelsByCity[city];
                    acc[city] = Object.keys(hotelsMap).map((hid) => {
                        const det = hotelsMap[hid];
                        const hotel = (buildCityHotelMap(cityGroups as any)[city] || {})[hid];
                        const room = det?.roomId ? rooms.find((r) => r.id === det.roomId) : undefined;
                        const start = det?.start || cityDates[city]?.start || tripData?.startDate;
                        const end = det?.end || cityDates[city]?.end || tripData?.endDate;
                        const nightsLocal = calcNightsRange(start, end) || Math.max(1, nights || 1);
                        const pricePerNight = room?.pricePerNight ?? hotel?.pricePerNight ?? 0;
                        const totalCost = pricePerNight * nightsLocal;
                        return {
                            hotelId: hid,
                            hotelName: hotel?.name,
                            start,
                            end,
                            nights: nightsLocal,
                            roomId: det?.roomId,
                            roomName: room?.name,
                            pricePerNight,
                            totalCost,
                        } as {
                            hotelId: string;
                            hotelName?: string;
                            start?: string;
                            end?: string;
                            nights?: number;
                            roomId?: string;
                            roomName?: string;
                            pricePerNight?: number;
                            totalCost?: number;
                        };
                    });
                    return acc;
                }, {} as Record<string, Array<{
                    hotelId: string;
                    hotelName?: string;
                    start?: string;
                    end?: string;
                    nights?: number;
                    roomId?: string;
                    roomName?: string;
                    pricePerNight?: number;
                    totalCost?: number;
                }>>);
                sessionStorage.setItem(`trip-${tripId}`, JSON.stringify(data));
            }
        } catch { }

        return { list: stays, total };
    }, [selectedHotelsByCity, cityGroups, rooms, cityDates, tripData?.startDate, tripData?.endDate, nights]);

    // Logged flight selection handlers
    const handleSelectOutboundFlight = React.useCallback((flight: FlightData) => {
        setSelectedOutboundFlight(flight);
        addLog({ agent: "flights_agent", action: `Outbound selected: ${flight.airline}`, status: "success", details: `$${flight.price}` });
        
        // Update trip store for day-1 (outbound)
        updatePlacedEvent("day-1", "pe-d1-1", {
            title: `Flight Arrival (${flight.flightNumber})`,
            startTime: flight.arrivalTime,
        });

        // Persist outbound flight to sessionStorage
        try {
            const tripIdMatch = typeof window !== 'undefined' ? window.location.pathname.match(/\/trip\/([^/?#]+)/) : null;
            const tripId = tripIdMatch?.[1];
            if (tripId) {
                const raw = sessionStorage.getItem(`trip-${tripId}`);
                const data = raw ? JSON.parse(raw) : {};
                data.flights = { ...(data.flights || {}), outbound: flight };
                sessionStorage.setItem(`trip-${tripId}`, JSON.stringify(data));
            }
        } catch { }
    }, [addLog, updatePlacedEvent]);

    const handleSelectReturnFlight = React.useCallback((flight: FlightData) => {
        setSelectedReturnFlight(flight);
        addLog({ agent: "flights_agent", action: `Return selected: ${flight.airline}`, status: "success", details: `$${flight.price}` });
        
        // Update trip store for day-7 (return)
        updatePlacedEvent("day-7", "pe-d7-2", {
            title: `Flight Departure (${flight.flightNumber})`,
            startTime: flight.departureTime,
        });

        // Persist return flight to sessionStorage
        try {
            const tripIdMatch = typeof window !== 'undefined' ? window.location.pathname.match(/\/trip\/([^/?#]+)/) : null;
            const tripId = tripIdMatch?.[1];
            if (tripId) {
                const raw = sessionStorage.getItem(`trip-${tripId}`);
                const data = raw ? JSON.parse(raw) : {};
                data.flights = { ...(data.flights || {}), return: flight };
                sessionStorage.setItem(`trip-${tripId}`, JSON.stringify(data));
            }
        } catch { }
    }, [addLog, updatePlacedEvent]);

    // Logged hotel selection handler
    const handleSelectHotel = React.useCallback((hotel: HotelData) => {
        setSelectedHotel(hotel);
        addLog({ agent: "hotels_agent", action: `Hotel selected: ${hotel.name}`, status: "success", details: `${hotel.rating}★` });
    }, [addLog]);

    // Logged room selection handler
    const handleSelectRoom = React.useCallback((room: RoomData) => {
        setSelectedRoom(room);
        addLog({ agent: "hotels_agent", action: `Room selected: ${room.name}`, status: "success", details: `$${room.pricePerNight}/night` });
    }, [addLog]);

    // Logged activity selection handler
    const handleSelectActivity = React.useCallback((day: number, activity: Activity) => {
        setSelectedActivities(prev => ({ ...prev, [day]: activity }));
        addLog({ agent: "activities_agent", action: `Day ${day}: ${activity.title}`, status: "success", details: `$${activity.price}` });
    }, [addLog]);

    // Calculate totals from itinerary store and selected activities
    const itineraryStore = useTripStore((s) => s.itinerary);
    const storeEvents = React.useMemo(() => Object.values(itineraryStore).flat(), [itineraryStore]);
    const storeActivityEvents = React.useMemo(() => storeEvents.filter(e => e.category === 'activity'), [storeEvents]);
    const storeFoodEvents = React.useMemo(() => storeEvents.filter(e => e.category === 'food'), [storeEvents]);

    const activitiesSubtotalStore = React.useMemo(() =>
        storeActivityEvents.reduce((sum, ev) => sum + parsePriceString(ev.price), 0) +
        storeFoodEvents.reduce((sum, ev) => sum + parsePriceString(ev.price), 0),
        [storeActivityEvents, storeFoodEvents]
    );

    const selectedActivitiesSubtotal = React.useMemo(() => {
        const travelers = tripData?.travelers || 1;
        return Object.values(selectedActivities).reduce((sum, act) => sum + act.price * travelers, 0);
    }, [selectedActivities, tripData?.travelers]);

    const totalPrice = React.useMemo(() => {
        let total = 0;
        const travelers = tripData?.travelers || 1;
        if (selectedOutboundFlight) total += selectedOutboundFlight.price * travelers;
        if (selectedReturnFlight) total += selectedReturnFlight.price * travelers;
        total += hotelStays.total;
        // Add selected activities within PlanningFlow
        Object.values(selectedActivities).forEach((act) => { total += act.price * travelers; });
        // Add activities and dining from itinerary store
        total += storeActivityEvents.reduce((sum, ev) => sum + parsePriceString(ev.price), 0);
        total += storeFoodEvents.reduce((sum, ev) => sum + parsePriceString(ev.price), 0);
        return total;
    }, [selectedOutboundFlight, selectedReturnFlight, hotelStays.total, selectedActivities, tripData?.travelers, storeActivityEvents, storeFoodEvents]);

    const handleNextPhase = () => {
        const phases: PlanningSubPhase[] = ["flights", "hotels", "itinerary", "review", "payment", "success"];
        const currentIndex = phases.indexOf(currentPhase);
        if (currentIndex < phases.length - 1) {
            handlePhaseTransition(phases[currentIndex + 1]);
        }
    };

    const handlePrevPhase = () => {
        const phases: PlanningSubPhase[] = ["flights", "hotels", "itinerary", "review", "payment", "success"];
        const currentIndex = phases.indexOf(currentPhase);
        if (currentIndex > 0) {
            handlePhaseTransition(phases[currentIndex - 1]);
        }
    };

    // Restore selections from sessionStorage on mount
    React.useEffect(() => {
        try {
            const tripIdMatch = typeof window !== 'undefined' ? window.location.pathname.match(/\/trip\/([^/?#]+)/) : null;
            const tripId = tripIdMatch?.[1];
            if (!tripId) return;
            const raw = sessionStorage.getItem(`trip-${tripId}`);
            if (!raw) return;
            const data = JSON.parse(raw);
            if (data?.flights?.outbound) {
                const f = data.flights.outbound;
                setSelectedOutboundFlight(f);
                updatePlacedEvent("day-1", "pe-d1-1", {
                    title: `Flight Arrival (${f.flightNumber})`,
                    startTime: f.arrivalTime,
                });
            }
            if (data?.flights?.return) {
                const f = data.flights.return;
                setSelectedReturnFlight(f);
                updatePlacedEvent("day-7", "pe-d7-2", {
                    title: `Flight Departure (${f.flightNumber})`,
                    startTime: f.departureTime,
                });
            }
            if (data?.cityDates) setCityDates(data.cityDates);
            if (data?.selectedActivities) setSelectedActivities(data.selectedActivities);
            
            // Restore traveler details (handle both new and legacy formats)
            if (Array.isArray(data?.travelerDetails)) {
                setTravelerDetails(data.travelerDetails);
            } else if (Array.isArray(data?.travelers)) {
                setTravelerDetails(data.travelers);
            }
            
            if (data?.hotelsByCity) {
                const rebuilt: Record<string, Record<string, { start?: string; end?: string; roomId?: string }>> = {};
                Object.keys(data.hotelsByCity).forEach((city: string) => {
                    const arr = data.hotelsByCity[city] as Array<{ hotelId: string; start?: string; end?: string; roomId?: string }>;
                    rebuilt[city] = {};
                    arr.forEach((h) => {
                        rebuilt[city][h.hotelId] = { start: h.start, end: h.end, roomId: h.roomId };
                    });
                });
                setSelectedHotelsByCity(rebuilt);
            }
        } catch { }
        // run once on mount
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handlePayment = (method: PaymentMethod) => {
        setSelectedPaymentMethod(method);
        setIsProcessing(true);
        // Generate booking reference (format: VOY-MJIYFNCV)
        const randomChars = Math.random().toString(36).substring(2, 10).toUpperCase();
        const ref = `VOY-${randomChars}`;
        setTimeout(() => {
            setBookingReference(ref);
            setIsProcessing(false);
            handlePhaseTransition("success");
            
            // Save booking data to sessionStorage for the summary page
            if (tripId) {
                const bookingData = {
                    bookingReference: ref,
                    outboundFlight: selectedOutboundFlight ? {
                        airline: selectedOutboundFlight.airline,
                        flightNumber: selectedOutboundFlight.flightNumber,
                        departureTime: selectedOutboundFlight.departureTime,
                        arrivalTime: selectedOutboundFlight.arrivalTime,
                        departureAirport: selectedOutboundFlight.departureAirport,
                        arrivalAirport: selectedOutboundFlight.arrivalAirport,
                        duration: selectedOutboundFlight.duration,
                        price: selectedOutboundFlight.price,
                    } : null,
                    returnFlight: selectedReturnFlight ? {
                        airline: selectedReturnFlight.airline,
                        flightNumber: selectedReturnFlight.flightNumber,
                        departureTime: selectedReturnFlight.departureTime,
                        arrivalTime: selectedReturnFlight.arrivalTime,
                        departureAirport: selectedReturnFlight.departureAirport,
                        arrivalAirport: selectedReturnFlight.arrivalAirport,
                        duration: selectedReturnFlight.duration,
                        price: selectedReturnFlight.price,
                    } : null,
                    activities: Object.entries(selectedActivities).map(([day, act]) => ({
                        day: parseInt(day),
                        title: act.title,
                        duration: act.duration,
                        price: act.price,
                    })),
                    totalCost: totalPrice,
                };
                sessionStorage.setItem(`booking-${tripId}`, JSON.stringify(bookingData));
            }
        }, 2500);
    };

    const handleViewTrip = () => {
        // Navigate to trips list page
        router.push('/trips');
    };

    const handleActivitySelect = (day: number, activity: Activity) => {
        const updated = {
            ...selectedActivities,
            [day]: activity,
        };
        setSelectedActivities(updated);
        addLog({ agent: "activities_agent", action: `Day ${day}: ${activity.title}`, status: "success", details: `$${activity.price}` });

        // Persist to sessionStorage
        try {
            const tripIdMatch = typeof window !== 'undefined' ? window.location.pathname.match(/\/trip\/([^\/?#]+)/) : null;
            const tripId = tripIdMatch?.[1];
            if (tripId) {
                const raw = sessionStorage.getItem(`trip-${tripId}`);
                const data = raw ? JSON.parse(raw) : {};
                data.selectedActivities = updated;
                sessionStorage.setItem(`trip-${tripId}`, JSON.stringify(data));
            }
        } catch { }
    };

    const getPhaseIndex = (phase: PlanningSubPhase) => {
        const phases: PlanningSubPhase[] = ["flights", "hotels", "itinerary", "review"];
        return phases.indexOf(phase);
    };

    return (
        <div className={cn("h-full flex flex-col", className)}>
            {/* Sub-Phase Progress Bar - Only show during booking flow phases */}
            {currentPhase !== "success" && currentPhase !== "payment" && currentPhase !== "pre-trip" && currentPhase !== "in-trip" && currentPhase !== "post-trip" && (
                <div className="px-6 py-4 border-b border-white/5 bg-canvas-base/50">
                    <div className="flex items-center justify-between max-w-2xl mx-auto">
                        {SUB_PHASES.map((phase, index) => {
                            const Icon = phase.icon;
                            const isActive = phase.id === currentPhase;
                            const isCompleted = getPhaseIndex(currentPhase) > index;

                            return (
                                <React.Fragment key={phase.id}>
                                    <div className="flex flex-col items-center">
                                        <div
                                            className={cn(
                                                "flex items-center justify-center h-10 w-10 rounded-full border-2 transition-all",
                                                isActive
                                                    ? "bg-brand-indigo border-brand-indigo scale-110"
                                                    : isCompleted
                                                        ? "bg-emerald-500 border-emerald-500"
                                                        : "bg-canvas-base border-white/20"
                                            )}
                                        >
                                            {isCompleted ? (
                                                <Check className="h-5 w-5 text-white" weight="bold" />
                                            ) : (
                                                <Icon
                                                    className={cn(
                                                        "h-5 w-5",
                                                        isActive ? "text-white" : "text-text-tertiary"
                                                    )}
                                                    weight={isActive ? "fill" : "regular"}
                                                />
                                            )}
                                        </div>
                                        <span
                                            className={cn(
                                                "text-xs mt-2 font-medium",
                                                isActive ? "text-brand-indigo" : isCompleted ? "text-emerald-400" : "text-text-tertiary"
                                            )}
                                        >
                                            {phase.name}
                                        </span>
                                    </div>
                                    {index < SUB_PHASES.length - 1 && (
                                        <div
                                            className={cn(
                                                "flex-1 h-0.5 mx-2 rounded-full transition-colors",
                                                isCompleted ? "bg-emerald-500" : "bg-white/10"
                                            )}
                                        />
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Phase Content */}
            <div className="flex-1 overflow-auto">
                <AnimatePresence mode="wait">
                    {/* Flights Phase */}
                    {currentPhase === "flights" && (
                        <motion.div
                            key="flights"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >

                            {/* Flexible Date Selection with Dual Graphs */}
                            {flightStrategy === 'flexible' && (
                                <DualGraphScheduler
                                    tripData={tripData}
                                    onComplete={(departureDate, returnDate, duration) => {
                                        // Store selected dates and proceed to flight selection
                                        console.log('Selected:', { departureDate, returnDate, duration });

                                        // Update centralized trip data
                                        if (onTripDataChange) {
                                            onTripDataChange({
                                                startDate: departureDate,
                                                endDate: returnDate
                                            });
                                        }

                                        // Format dates for message
                                        const formatDate = (dateStr: string) => {
                                            const date = new Date(dateStr);
                                            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                                        };

                                        // Sync to chat
                                        addCanvasInteractionMessage(
                                            `I've selected my dates: departing ${formatDate(departureDate)} and returning ${formatDate(returnDate)} (${duration} days trip)`,
                                            `Perfect! You've locked in great dates. Here are the available flights for ${formatDate(departureDate)} - ${formatDate(returnDate)}:`,
                                            'flights_agent'
                                        );

                                        setFlightStrategyLocal('fixed');
                                        setFlightStrategy('fixed');
                                    }}
                                />
                            )}

                            {/* Standard Flight Selection */}
                            {flightStrategy === 'fixed' && (
                                <div className="p-6">
                                    {/* Trip Summary Header */}
                                    <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-brand-indigo/20 to-brand-rose/10 border border-white/10">
                                        <div className="flex items-center justify-between flex-wrap gap-4">
                                            <div className="flex items-center gap-3">
                                                <span className="text-2xl">{tripData?.emoji || '✈️'}</span>
                                                <div>
                                                    <h3 className="font-semibold text-white">
                                                        {tripData?.country || tripData?.destination || 'Your Trip'}
                                                    </h3>
                                                    <div className="flex items-center gap-4 text-sm text-text-secondary mt-1">
                                                        {tripData?.startDate && tripData?.endDate && (
                                                            <span className="flex items-center gap-1.5">
                                                                <Calendar className="h-4 w-4 text-brand-indigo" weight="fill" />
                                                                {new Date(tripData.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                                {' → '}
                                                                {new Date(tripData.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                                <span className="text-brand-indigo font-medium">({nights} nights)</span>
                                                            </span>
                                                        )}
                                                        {tripData?.travelers && (
                                                            <span className="flex items-center gap-1.5">
                                                                <Users className="h-4 w-4 text-brand-indigo" weight="fill" />
                                                                {tripData.travelers} {tripData.travelers === 1 ? 'traveler' : 'travelers'}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            {/* Flexible Dates Option */}
                                            <button
                                                onClick={() => {
                                                    setFlightStrategyLocal('flexible');
                                                    setFlightStrategy('flexible');
                                                    addCanvasInteractionMessage(
                                                        "I want to check flexible dates",
                                                        "Sure! Here are the price trends for your dates.",
                                                        'flights_agent'
                                                    );
                                                }}
                                                className="flex items-center gap-2 px-4 py-3 rounded-xl border border-white/10 bg-canvas-surface hover:border-emerald-500/50 hover:bg-emerald-500/10 transition-all text-left group flex-shrink-0"
                                            >
                                                <Lightning className="h-5 w-5 text-emerald-400" weight="fill" />
                                                <div>
                                                    <div className="font-medium text-white text-sm flex items-center gap-2">
                                                        +/- 3 Days Flexible
                                                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/30 text-emerald-300 text-[10px] font-bold">SAVE</span>
                                                    </div>
                                                    <div className="text-xs text-text-secondary">Find better fares nearby (potential savings!)</div>
                                                </div>
                                            </button>
                                        </div>
                                    </div>
                                    {/* Flight Direction Tabs */}
                                    <div className="flex items-center gap-2 mb-4">
                                        <button
                                            onClick={() => setFlightMode("outbound")}
                                            className={cn(
                                                "flex-1 px-4 py-3 rounded-xl font-medium transition-all border-2",
                                                flightMode === "outbound"
                                                    ? "bg-brand-indigo/20 border-brand-indigo text-white"
                                                    : "border-white/10 text-text-secondary hover:border-white/20"
                                            )}
                                        >
                                            <div className="flex items-center justify-center gap-2">
                                                <Airplane className="h-4 w-4" weight="fill" />
                                                <span>Outbound</span>
                                                {selectedOutboundFlight && <Check className="h-4 w-4 text-emerald-400" />}
                                            </div>
                                            <div className="text-xs text-text-tertiary mt-1">
                                                {tripData?.startDate ? new Date(tripData.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Departure'}
                                            </div>
                                        </button>
                                        <button
                                            onClick={() => setFlightMode("return")}
                                            className={cn(
                                                "flex-1 px-4 py-3 rounded-xl font-medium transition-all border-2",
                                                flightMode === "return"
                                                    ? "bg-brand-indigo/20 border-brand-indigo text-white"
                                                    : "border-white/10 text-text-secondary hover:border-white/20"
                                            )}
                                        >
                                            <div className="flex items-center justify-center gap-2">
                                                <Airplane className="h-4 w-4" weight="fill" style={{ transform: 'scaleX(-1)' }} />
                                                <span>Return</span>
                                                {selectedReturnFlight && <Check className="h-4 w-4 text-emerald-400" />}
                                            </div>
                                            <div className="text-xs text-text-tertiary mt-1">
                                                {tripData?.endDate ? new Date(tripData.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Return'}
                                            </div>
                                        </button>
                                    </div>

                                    <div className="mb-4">
                                        <h2 className="text-xl font-bold text-white mb-2">
                                            {flightMode === "outbound" ? "Select Outbound Flight" : "Select Return Flight"}
                                        </h2>
                                        <p className="text-text-secondary">
                                            {flightMode === "outbound"
                                                ? `Flights to ${tripData?.destination || "your destination"}`
                                                : `Return flights from ${tripData?.destination || "your destination"}`}
                                        </p>
                                    </div>

                                    <AnimatePresence mode="wait">
                                        <motion.div
                                            key={flightMode}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            transition={{ duration: 0.1, ease: "easeInOut" }}
                                        >
                                            <FlightSelectionPanel
                                                flights={flights}
                                                selectedFlightId={flightMode === "outbound" ? selectedOutboundFlight?.id : selectedReturnFlight?.id}
                                                onSelectFlight={flightMode === "outbound" ? handleSelectOutboundFlight : handleSelectReturnFlight}
                                            />
                                        </motion.div>
                                    </AnimatePresence>

                                    <div className="mt-6 flex justify-between">
                                        {flightMode === "return" ? (
                                            <button
                                                onClick={() => setFlightMode("outbound")}
                                                className="flex items-center gap-2 px-4 py-2 rounded-lg text-text-secondary hover:text-white transition-colors"
                                            >
                                                <ArrowLeft className="h-4 w-4" />
                                                Back to Outbound
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => setFlightStrategyLocal('pending')}
                                                className="flex items-center gap-2 px-4 py-2 rounded-lg text-text-secondary hover:text-white transition-colors"
                                            >
                                            </button>
                                        )}
                                        <div className="flex-1" />
                                        <button
                                            onClick={() => {
                                                if (flightMode === "outbound" && selectedOutboundFlight) {
                                                    // Sync outbound selection to chat
                                                    addCanvasInteractionMessage(
                                                        `I'll take the ${selectedOutboundFlight.airline} flight departing at ${selectedOutboundFlight.departureTime} for $${selectedOutboundFlight.price} per person`,
                                                        "Great choice! Now let's pick your return flight.",
                                                        'flights_agent'
                                                    );
                                                    setFlightMode("return");
                                                } else if (flightMode === "return" && selectedReturnFlight) {
                                                    // Calculate total flight cost
                                                    const travelers = tripData?.travelers || 1;
                                                    const totalFlightCost = ((selectedOutboundFlight?.price || 0) + selectedReturnFlight.price) * travelers;
                                                    // Sync return selection to chat
                                                    addCanvasInteractionMessage(
                                                        `For my return, I'll go with ${selectedReturnFlight.airline} at ${selectedReturnFlight.departureTime} for $${selectedReturnFlight.price} per person`,
                                                        `Flights are locked in! ✈️ Total flight cost: $${totalFlightCost}. Now let's find you the perfect hotel.`,
                                                        'flights_agent'
                                                    );
                                                    handleNextPhase();
                                                }
                                            }}
                                            disabled={flightMode === "outbound" ? !selectedOutboundFlight : !selectedReturnFlight}
                                            className={cn(
                                                "flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all",
                                                (flightMode === "outbound" ? selectedOutboundFlight : selectedReturnFlight)
                                                    ? "bg-brand-indigo text-white hover:bg-brand-indigo/90"
                                                    : "bg-white/10 text-text-tertiary cursor-not-allowed"
                                            )}
                                        >
                                            {flightMode === "outbound" ? "Continue to Return Flight" : "Continue to Hotels"}
                                            <ArrowRight className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    )}

                    {/* Hotels Phase */}
                    {currentPhase === "hotels" && (
                        <motion.div
                            key="hotels"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="p-6"
                        >
                            {hotelSubStep === "hotels" && (
                                <div className="mb-4">
                                    <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
                                        <Bed className="h-6 w-6" />
                                        Select Hotels
                                    </h2>
                                </div>
                            )}
                            {hotelSubStep === "city" && (
                                <div className="relative space-y-4">
                                    <div className="sticky top-6 z-30 bg-canvas-base/70 backdrop-blur-md pb-3">
                                        <h3 className="text-xl md:text-2xl font-bold text-white">Select Cities</h3>
                                        <p className="text-sm md:text-base text-text-secondary">Pick one or more nearby cities</p>
                                    </div>
                                    <SwitzerlandMap
                                        cities={nearbyCities}
                                        selectedIds={selectedCityIds}
                                        onToggle={toggleCity}
                                    //     autoSelectCities={[
                                    //         // City order based on Renu Bala Dubey's Switzerland itinerary
                                    //         "munsingen",    // Days 1-4 accommodation
                                    //         "thun",         // Day 1 exploration
                                    //         "interlaken",   // Day 2 activities hub
                                    //         "brienz",       // Day 2 boat cruise
                                    //         "grindelwald",  // Day 3 adventure
                                    //         "lauterbrunnen", // Day 4 waterfalls
                                    //         "murren",       // Day 4 village exploration
                                    //         "schilthorn",   // Day 4 summit lunch
                                    //         "lucerne",      // Day 5 stay
                                    //         "zurich",       // Days 6-7 stay
                                    //     ]}
                                    />
                                </div>
                            )}
                            {hotelSubStep === "hotels" && (
                                <div className="mt-2 space-y-4">
                                    {/* City Chips: Top-level containers with per-city gating and expansion */}
                                    {(cityGroups || []).map((group) => {
                                        const cityName = group.city;
                                        const dates = cityDates[cityName] || {};
                                        const hasDates = !!dates.start && !!dates.end;
                                        const hotelCount = group.hotels.length;
                                        const starBuckets = group.hotels.reduce(
                                            (acc, h) => {
                                                const r = Math.round(h.rating);
                                                if (r >= 5) acc[5] += 1; else if (r >= 4) acc[4] += 1; else acc[3] += 1;
                                                return acc;
                                            },
                                            { 5: 0, 4: 0, 3: 0 } as Record<3 | 4 | 5, number>
                                        );
                                        const selectedCount = Object.keys(selectedHotelsByCity[cityName] || {}).length;
                                        const status: "locked" | "ready" | "completed" = !hasDates ? "locked" : selectedCount > 0 ? "completed" : "ready";
                                        const isExpanded = !!expandedCities[cityName] && hasDates;

                                        const StatusIcon = status === "locked" ? Lock : status === "ready" ? Clock : Check;
                                        const statusLabel = status === "locked" ? "Locked" : status === "ready" ? "Ready" : "Completed";

                                        return (
                                            <div
                                                key={cityName}
                                                className={cn(
                                                    "rounded-xl border-2 p-5 transition-colors shadow",
                                                    status === "locked" ? "border-white/10 bg-canvas-elevated/60" : isExpanded ? "border-brand-indigo bg-brand-indigo/10" : "border-white/10 bg-canvas-elevated"
                                                )}
                                            >
                                                {/* Collapsed Header Row */}
                                                <div className="flex items-start justify-between gap-4">
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <h3 className="text-white font-semibold text-lg">{cityName}</h3>
                                                            {status === "completed" && (
                                                                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs">{selectedCount} selected</span>
                                                            )}
                                                        </div>
                                                        <div className="text-sm text-text-secondary mt-1">
                                                            {hotelCount} hotels available
                                                            <span className="ml-2 text-text-tertiary">
                                                                {starBuckets[5]} × 5★ • {starBuckets[4]} × 4★ • {starBuckets[3]} × 3★
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <div
                                                            className={cn(
                                                                "inline-flex items-center gap-1 px-2 py-1 rounded-md border text-xs",
                                                                status === "locked"
                                                                    ? "border-white/10 text-text-tertiary"
                                                                    : status === "ready"
                                                                        ? "border-amber-400/30 text-amber-300"
                                                                        : "border-emerald-400/30 text-emerald-300"
                                                            )}
                                                        >
                                                            <StatusIcon className="h-3.5 w-3.5" weight={status === "completed" ? "fill" : "regular"} />
                                                            <span className="capitalize">{statusLabel}</span>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            disabled={!hasDates}
                                                            onClick={() => setExpandedCities((prev) => ({ ...prev, [cityName]: !prev[cityName] }))}
                                                            className={cn(
                                                                "flex items-center gap-1 px-3 py-2 rounded-lg border text-sm transition-colors",
                                                                hasDates
                                                                    ? isExpanded
                                                                        ? "border-white/20 text-white hover:bg-white/5"
                                                                        : "border-brand-indigo text-white hover:bg-brand-indigo/10"
                                                                    : "border-white/10 text-text-tertiary cursor-not-allowed"
                                                            )}
                                                        >
                                                            {isExpanded ? "Collapse" : "Expand"}
                                                            <CaretRight className={cn("h-4 w-4 transition-transform", isExpanded && "rotate-90")} />
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Date Selector */}
                                                <div className="mt-3">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => setOpenCalendarForCity(cityName)}
                                                                className={cn(
                                                                    "px-3 py-2 rounded-lg border text-sm",
                                                                    dates.start ? "border-white/20 text-white" : "border-white/10 text-text-tertiary"
                                                                )}
                                                            >
                                                                Check-in: {formatDisplayDate(dates.start)}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => setOpenCalendarForCity(cityName)}
                                                                className={cn(
                                                                    "px-3 py-2 rounded-lg border text-sm",
                                                                    dates.end ? "border-white/20 text-white" : "border-white/10 text-text-tertiary"
                                                                )}
                                                            >
                                                                Check-out: {formatDisplayDate(dates.end)}
                                                            </button>
                                                        </div>
                                                        {!hasDates && (
                                                            <span className="text-xs text-text-tertiary flex items-center gap-1">
                                                                <Lock className="h-3.5 w-3.5" />
                                                                Select travel dates to unlock hotels
                                                            </span>
                                                        )}
                                                    </div>
                                                    <AnimatePresence>
                                                        {openCalendarForCity === cityName && (
                                                            <motion.div
                                                                initial={{ opacity: 0, height: 0 }}
                                                                animate={{ opacity: 1, height: "auto" }}
                                                                exit={{ opacity: 0, height: 0 }}
                                                                className="mt-3 p-3 rounded-xl border border-white/10 bg-canvas-surface w-[320px] h-[320px]"
                                                            >
                                                                <DateRangeCalendar
                                                                    selectedStartDate={dates.start}
                                                                    selectedEndDate={dates.end}
                                                                    onDateSelect={(d, isStart) => handleCityDateSelect(cityName, d, isStart)}
                                                                    minDate={tripData?.startDate || new Date().toISOString().split('T')[0]}
                                                                    maxDate={tripData?.endDate}
                                                                    initialMonth={tripData?.startDate ? new Date(tripData.startDate) : undefined}
                                                                    compact
                                                                    className="h-full"
                                                                />
                                                                <div className="mt-2 flex justify-end gap-2">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            // Clear the dates for this city
                                                                            setCityDates((prev) => ({
                                                                                ...prev,
                                                                                [cityName]: { start: undefined, end: undefined }
                                                                            }));
                                                                        }}
                                                                        className="px-3 py-1.5 rounded-lg border border-white/10 text-xs text-text-secondary hover:text-white hover:border-white/20"
                                                                    >
                                                                        Clear
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setOpenCalendarForCity(null)}
                                                                        className="px-3 py-1.5 rounded-lg border border-brand-indigo/50 bg-brand-indigo/10 text-xs text-brand-indigo hover:bg-brand-indigo/20"
                                                                    >
                                                                        Done
                                                                    </button>
                                                                </div>
                                                            </motion.div>
                                                        )}
                                                    </AnimatePresence>
                                                </div>

                                                {/* Expanded: Hotel Grid for this city */}
                                                <AnimatePresence>
                                                    {isExpanded && (
                                                        <motion.div
                                                            initial={{ opacity: 0, y: 8 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            exit={{ opacity: 0, y: -8 }}
                                                            className="mt-4"
                                                        >
                                                            <div className="mb-3 flex items-center justify-between">
                                                                <h4 className="text-sm font-medium text-text-secondary">Select Hotels in {cityName}</h4>
                                                                {selectedCount > 0 && (
                                                                    <span className="text-xs text-emerald-300">{selectedCount} selected</span>
                                                                )}
                                                            </div>
                                                            <div className="grid grid-cols-1 gap-3">
                                                                {group.hotels.map((h) => {
                                                                    const selected = !!selectedHotelsByCity[cityName]?.[h.id];
                                                                    return (
                                                                        <HotelCard
                                                                            key={h.id}
                                                                            hotel={h}
                                                                            isSelected={selected}
                                                                            onSelect={() => toggleHotelSelection(cityName, h.id)}
                                                                        />
                                                                    );
                                                                })}
                                                            </div>
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            <div className="mt-6 flex justify-between">
                                {hotelSubStep === "city" && (
                                    <button
                                        onClick={handlePrevPhase}
                                        className="flex items-center gap-2 px-4 py-2 text-text-secondary hover:text-white transition-colors"
                                    >
                                        <ArrowLeft className="h-4 w-4" />
                                        Back to Flights
                                    </button>
                                )}
                                <div className="flex items-center gap-3">
                                    {hotelSubStep === "city" && (
                                        <>
                                            <button
                                                onClick={() => {
                                                    const idToName = (id: string) => nearbyCities.find((c) => c.id === id)?.name || id;
                                                    const names = selectedCityIds.map(idToName);
                                                    updateTripMetadata({ locations: names.map((n) => ({ name: n })) });
                                                    // Chat confirm
                                                    useSessionStore.setState((state) => ({
                                                        messages: [
                                                            ...state.messages,
                                                            {
                                                                id: `cities_confirm_${Date.now()}`,
                                                                type: "agent",
                                                                content: names.length
                                                                    ? `Cities locked: ${names.join(', ')}.`
                                                                    : "No cities selected.",
                                                                author: "hotel_search_agent",
                                                                timestamp: new Date(),
                                                            },
                                                        ],
                                                    }));
                                                    setCitiesLocked(true);
                                                    setHotelSubStep("hotels");
                                                }}
                                                disabled={selectedCityIds.length === 0}
                                                className={cn(
                                                    "flex items-center gap-2 px-5 py-3 rounded-xl font-medium border transition-all",
                                                    selectedCityIds.length === 0
                                                        ? "border-white/10 text-text-tertiary cursor-not-allowed"
                                                        : "border-emerald-400/40 text-emerald-300 hover:bg-emerald-500/10"
                                                )}
                                            >
                                                Confirm Selection
                                            </button>
                                        </>
                                    )}

                                    {hotelSubStep === "hotels" && (
                                        <>
                                            <button
                                                onClick={() => {
                                                    setCitiesLocked(false);
                                                    setHotelSubStep("city");
                                                }}
                                                className={cn(
                                                    "flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors",
                                                    "border-white/10 text-text-secondary hover:text-white hover:border-white/20"
                                                )}
                                            >
                                                <ArrowLeft className="h-4 w-4" />
                                                Back to City Selection
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                            {hotelSubStep === "hotels" && (
                                (() => {
                                    const idToName = (id: string) => nearbyCities.find((c) => c.id === id)?.name || id;
                                    const names = selectedCityIds.map(idToName);
                                    const allDatesSelected = names.every((n) => !!cityDates[n]?.start && !!cityDates[n]?.end);
                                    const everyCityHasHotel = names.every((n) => Object.keys(selectedHotelsByCity[n] || {}).length > 0);
                                    const enabled = allDatesSelected && everyCityHasHotel;

                                    const handleConfirm = () => {
                                        if (!enabled) return;

                                        // Persist into trip metadata (summary mapping)
                                        const hotelMap: Record<string, string[]> = {};
                                        names.forEach((n) => {
                                            hotelMap[n] = Object.keys(selectedHotelsByCity[n] || {});
                                        });
                                        updateTripMetadata({
                                            selectedHotelsByCity: hotelMap,
                                        } as any);

                                        // Post concise summary with dates status
                                        const lines = names.map((n) => {
                                            const d = cityDates[n];
                                            const dateStr = d?.start && d?.end ? `${formatIso(d.start)} → ${formatIso(d.end)}` : "Dates missing";
                                            return `• ${n}: ${hotelMap[n].length} hotel(s) • ${dateStr}`;
                                        });
                                        useSessionStore.setState((state) => ({
                                            messages: [
                                                ...state.messages,
                                                {
                                                    id: `hotels_confirm_${Date.now()}`,
                                                    type: "agent",
                                                    content: `Hotels confirmed.\n${lines.join('\n')}`,
                                                    author: "hotel_search_agent",
                                                    timestamp: new Date(),
                                                },
                                            ],
                                        }));

                                        handleNextPhase();
                                    };

                                    return (
                                        <div className="mt-4 flex justify-end">
                                            <button
                                                onClick={handleConfirm}
                                                className={cn(
                                                    "shadow-lg shadow-black/20 flex items-center gap-2 px-5 py-3 rounded-full font-medium transition-all",
                                                    enabled ? "bg-brand-indigo text-white hover:bg-brand-indigo/90" : "bg-white/10 text-text-tertiary cursor-not-allowed"
                                                )}
                                            >
                                                Go to Itinerary
                                                <ArrowRight className="h-4 w-4" />
                                            </button>
                                        </div>
                                    );
                                })()
                            )}
                        </motion.div >
                    )
                    }

                    {/* Itinerary Phase - Day Overview (default) or Workbench (editing specific day) */}
                    {
                        currentPhase === "itinerary" && (
                            <motion.div
                                key="itinerary"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="h-full flex flex-col"
                            >
                                {/* Overview Mode - Show all days as cards */}
                                {itineraryViewMode === "overview" && (
                                    <>
                            <DayOverview
                                layer1Segments={layer1Segments}
                                placedEvents={placedEvents}
                                onDayClick={handleOpenDayWorkbench}
                                startDate={tripData?.startDate}
                            />

                                        {/* Navigation Footer */}
                                        <div className="flex-none p-4 border-t border-white/5 flex justify-between bg-canvas-base">
                                            <button
                                                onClick={handlePrevPhase}
                                                className="flex items-center gap-2 px-4 py-2 text-text-secondary hover:text-white transition-colors"
                                            >
                                                <ArrowLeft className="h-4 w-4" />
                                                Back to Hotels
                                            </button>
                                            <button
                                                onClick={() => {
                                                    addCanvasInteractionMessage(
                                                        "I've reviewed my itinerary",
                                                        "Your itinerary is looking fantastic! Let me put together the final booking summary.",
                                                        'itinerary_agent'
                                                    );
                                                    handleNextPhase();
                                                }}
                                                className="flex items-center gap-2 px-6 py-3 rounded-xl font-medium bg-brand-indigo text-white hover:bg-brand-indigo/90 transition-all"
                                            >
                                                Review & Book
                                                <ArrowRight className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </>
                                )}

                                {/* Workbench Mode - Edit a specific day */}
                                {itineraryViewMode === "workbench" && (
                                    <>
                                        {/* Day Header with Back Button */}
                                        <div className="flex-none px-4 py-3 border-b border-white/5 bg-canvas-base flex items-center gap-4">
                                            <button
                                                onClick={handleBackToOverview}
                                                className="flex items-center gap-2 px-3 py-2 rounded-lg text-text-secondary hover:text-white hover:bg-white/5 transition-colors"
                                            >
                                                <ArrowLeft className="h-4 w-4" />
                                                All Days
                                            </button>
                                            <div className="flex-1">
                                                <h2 className="text-lg font-bold text-white">
                                                    Day {currentDayIndex + 1}: {currentDayConfig?.primaryLocation || "Plan Your Day"}
                                                </h2>
                                                <p className="text-sm text-text-secondary">
                                                    {(() => {
                                                        const date = tripData?.startDate 
                                                            ? new Date(new Date(tripData.startDate).getTime() + currentDayIndex * 24 * 60 * 60 * 1000)
                                                            : (currentDayConfig?.date ? new Date(currentDayConfig.date) : new Date());
                                                        
                                                        return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
                                                    })()}
                                                </p>
                                            </div>
                                        </div>

                                        <DndContext onDragEnd={handleItineraryDragEnd}>
                                            <div className="flex flex-1 min-h-0">
                                                {/* Left Panel: Configuration Palette */}
                                                <div className="w-[360px] flex-none border-r border-white/5 overflow-y-auto p-4 pb-32 space-y-4 bg-canvas-base">
                                                    <Layer1Config
                                                        dayId={currentDayId}
                                                        segments={layer1Segments[currentDayId] || []}
                                                        hotelName={currentDayConfig?.accommodation?.name || selectedHotel?.name || "Hotel"}
                                                        onAddLocation={handleAddLocation}
                                                        onUpdateCommute={handleCommuteChange}
                                                    />

                                                    <ActivityPalette
                                                        selectedLocationId={selectedLocationIdForFilter}
                                                        selectedLocationName={selectedLocationName}
                                                    />
                                                </div>

                                                {/* Right Panel: ChronoView Canvas */}
                                                <div className="flex-1 min-w-0 overflow-hidden">
                                                    <ChronoView
                                                        dayId={currentDayId}
                                                        layer1Segments={layer1Segments[currentDayId] || []}
                                                        placedEvents={placedEvents[currentDayId] || []}
                                                        selectedSegmentId={selectedLayer1Id}
                                                        onSegmentClick={setSelectedLayer1}
                                                        onRemoveEvent={(eventId) => removePlacedEvent(currentDayId, eventId)}
                                                        onClearAll={() => clearDayEvents(currentDayId)}
                                                        onUndo={() => undoClearDayEvents(currentDayId)}
                                                        canUndo={!!(lastClearedEvents[currentDayId]?.length > 0 || lastClearedLayer1Segments[currentDayId]?.length > 0)}
                                                    />
                                                </div>
                                            </div>
                                        </DndContext>
                                    </>
                                )}
                            </motion.div>
                        )
                    }

                    {/* Review Phase */}
                    {
                        currentPhase === "review" && (
                            <motion.div
                                key="review"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="p-6"
                            >
                                <div className="mb-6">
                                    <h2 className="text-xl font-bold text-white mb-2">Review Your Trip</h2>
                                    <p className="text-text-secondary">
                                        Confirm your selections before proceeding to payment
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    {/* Left: summaries */}
                                    <div className="space-y-4 lg:col-span-2">
                                        {/* Flight Summary */}
                                        {(selectedOutboundFlight || selectedReturnFlight) && (
                                            <div className="rounded-xl border border-white/10 bg-canvas-elevated p-4">
                                                <div className="flex items-center gap-2 mb-3">
                                                    <Airplane className="h-5 w-5 text-brand-indigo" />
                                                    <span className="font-medium text-white">Flights</span>
                                                </div>
                                                <div className="space-y-3">
                                                    {selectedOutboundFlight && (
                                                        <div className="flex justify-between items-center">
                                                            <div>
                                                                <p className="text-white">Outbound: {selectedOutboundFlight.airline} - {selectedOutboundFlight.flightNumber}</p>
                                                                <p className="text-sm text-text-secondary">
                                                                    {selectedOutboundFlight.departureAirport} → {selectedOutboundFlight.arrivalAirport} • {selectedOutboundFlight.duration}
                                                                </p>
                                                            </div>
                                                            <p className="text-lg font-bold text-emerald-400">
                                                                {formatCurrency(((tripData?.travelers || 1) * selectedOutboundFlight.price))}
                                                            </p>
                                                        </div>
                                                    )}
                                                    {selectedReturnFlight && (
                                                        <div className="flex justify-between items-center">
                                                            <div>
                                                                <p className="text-white">Return: {selectedReturnFlight.airline} - {selectedReturnFlight.flightNumber}</p>
                                                                <p className="text-sm text-text-secondary">
                                                                    {(() => {
                                                                        const sameDirection = !!(selectedOutboundFlight &&
                                                                            selectedReturnFlight.departureAirport === selectedOutboundFlight.departureAirport &&
                                                                            selectedReturnFlight.arrivalAirport === selectedOutboundFlight.arrivalAirport);
                                                                        const dep = sameDirection ? selectedReturnFlight.arrivalAirport : selectedReturnFlight.departureAirport;
                                                                        const arr = sameDirection ? selectedReturnFlight.departureAirport : selectedReturnFlight.arrivalAirport;
                                                                        return `${dep} → ${arr} • ${selectedReturnFlight.duration}`;
                                                                    })()}
                                                                </p>
                                                            </div>
                                                            <p className="text-lg font-bold text-emerald-400">
                                                                {formatCurrency(((tripData?.travelers || 1) * selectedReturnFlight.price))}
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="mt-3 flex justify-between items-center border-t border-white/5 pt-3">
                                                    <span className="text-sm text-text-secondary">Flights Subtotal</span>
                                                    <span className="text-lg font-bold text-emerald-400">
                                                        {formatCurrency((((selectedOutboundFlight?.price || 0) + (selectedReturnFlight?.price || 0)) * (tripData?.travelers || 1)))}
                                                    </span>
                                                </div>
                                            </div>
                                        )}

                                        {/* Hotels Summary (multi-city, multi-hotel) */}
                                        {hotelStays.list.length > 0 && (
                                            <div className="rounded-xl border border-white/10 bg-canvas-elevated p-4">
                                                <div className="flex items-center gap-2 mb-3">
                                                    <Bed className="h-5 w-5 text-brand-indigo" />
                                                    <span className="font-medium text-white">Hotels</span>
                                                </div>
                                                <div className="divide-y divide-white/5">
                                                    {hotelStays.list.map((stay, idx) => {
                                                        const pricePerNight = (stay.room?.pricePerNight ?? stay.hotel?.pricePerNight ?? 0);
                                                        return (
                                                            <div key={idx} className="py-3 flex items-start justify-between gap-4">
                                                                <div className="flex items-start gap-3">
                                                                    {stay.hotel?.image ? (
                                                                        <img
                                                                            src={stay.hotel.image}
                                                                            alt={stay.hotel.name}
                                                                            className="h-14 w-14 rounded-lg object-cover border border-white/10"
                                                                        />
                                                                    ) : (
                                                                        <div className="h-14 w-14 rounded-lg bg-white/5 border border-white/10" />
                                                                    )}
                                                                    <div>
                                                                        <p className="text-white text-sm">
                                                                            <span className="font-medium">{stay.city}</span> — {stay.hotel?.name || 'Hotel'}
                                                                        </p>
                                                                        <div className="mt-1 flex items-center gap-2 text-xs text-text-secondary">
                                                                            {typeof stay.hotel?.rating === 'number' && (
                                                                                <span className="inline-flex items-center gap-1">
                                                                                    <Star className="h-3.5 w-3.5 text-amber-400" weight="fill" />
                                                                                    <span className="text-text-secondary">{stay.hotel.rating}</span>
                                                                                    {typeof stay.hotel?.reviewCount === 'number' && (
                                                                                        <span className="text-text-tertiary">({stay.hotel.reviewCount})</span>
                                                                                    )}
                                                                                </span>
                                                                            )}
                                                                            {stay.hotel?.distanceFromCenter && (
                                                                                <span className="text-text-tertiary">• {stay.hotel.distanceFromCenter} from center</span>
                                                                            )}
                                                                        </div>
                                                                        {stay.hotel?.address && (
                                                                            <p className="text-[11px] text-text-tertiary mt-0.5">{stay.hotel.address}</p>
                                                                        )}
                                                                        <p className="text-xs text-text-secondary mt-1">
                                                                            {stay.room?.name || 'Room'}{stay.room?.bedType ? ` • ${stay.room.bedType}` : ''} • {formatIso(stay.start)} → {formatIso(stay.end)} • {stay.nights} {stay.nights === 1 ? 'night' : 'nights'}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                                <div className="text-right">
                                                                    <p className="text-emerald-400 font-semibold">{formatCurrency(stay.cost)}</p>
                                                                    {pricePerNight > 0 && (
                                                                        <p className="text-[11px] text-text-tertiary">{formatCurrency(pricePerNight)} / night × {stay.nights}</p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                                <div className="mt-3 flex justify-between items-center border-t border-white/5 pt-3">
                                                    <span className="text-sm text-text-secondary">Hotels Subtotal</span>
                                                    <span className="text-lg font-bold text-emerald-400">{formatCurrency(hotelStays.total)}</span>
                                                </div>
                                            </div>
                                        )}

                                        {/* Activities Summary (from itinerary store) */}
                                        {(storeActivityEvents.length > 0 || storeFoodEvents.length > 0) && (
                                            <div className="rounded-xl border border-white/10 bg-canvas-elevated p-4">
                                                <div className="flex items-center gap-2 mb-3">
                                                    <MapPin className="h-5 w-5 text-brand-indigo" />
                                                    <span className="font-medium text-white">Itinerary Add-ons</span>
                                                </div>
                                                <div className="divide-y divide-white/5">
                                                    {storeActivityEvents.map((ev) => (
                                                        <div key={`act-${ev.id}`} className="flex justify-between items-center py-2">
                                                            <p className="text-white text-sm">Activity: {ev.title}</p>
                                                            <p className="text-emerald-400 font-medium">{formatCurrency(parsePriceString(ev.price))}</p>
                                                        </div>
                                                    ))}
                                                    {storeFoodEvents.map((ev) => (
                                                        <div key={`food-${ev.id}`} className="flex justify-between items-center py-2">
                                                            <p className="text-white text-sm">Dining: {ev.title}</p>
                                                            <p className="text-emerald-400 font-medium">{formatCurrency(parsePriceString(ev.price))}</p>
                                                        </div>
                                                    ))}
                                                    <div className="flex justify-between items-center pt-3">
                                                        <span className="text-sm text-text-secondary">Activities Subtotal</span>
                                                        <span className="text-lg font-bold text-emerald-400">{formatCurrency(activitiesSubtotalStore)}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Selected Activities (from this planner) */}
                                        {Object.keys(selectedActivities).length > 0 && (
                                            <div className="rounded-xl border border-white/10 bg-canvas-elevated p-4">
                                                <div className="flex items-center gap-2 mb-3">
                                                    <MapPin className="h-5 w-5 text-brand-indigo" />
                                                    <span className="font-medium text-white">Selected Activities</span>
                                                </div>
                                                <div className="divide-y divide-white/5">
                                                    {Object.entries(selectedActivities).map(([day, activity]) => (
                                                        <div key={day} className="flex justify-between items-center py-2">
                                                            <p className="text-white text-sm">Day {day}: {activity.title}</p>
                                                            <p className="text-emerald-400 font-medium">{formatCurrency(activity.price * (tripData?.travelers || 1))}</p>
                                                        </div>
                                                    ))}
                                                    <div className="flex justify-between items-center pt-3">
                                                        <span className="text-sm text-text-secondary">Selected Activities Subtotal</span>
                                                        <span className="text-lg font-bold text-emerald-400">{formatCurrency(selectedActivitiesSubtotal)}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Total */}
                                        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                                            <div className="flex justify-between items-center">
                                                <span className="text-lg font-semibold text-white">Total</span>
                                                <span className="text-2xl font-bold text-emerald-400">${totalPrice.toLocaleString()}</span>
                                            </div>
                                            <p className="text-xs text-text-secondary mt-1">
                                                For {tripData?.travelers || 1} {(tripData?.travelers || 1) === 1 ? 'traveler' : 'travelers'}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Right: Traveller Details card */}
                                    <div className="lg:col-span-1">
                                        <div className="rounded-xl border border-white/10 bg-canvas-elevated p-4">
                                            <div className="mb-3">
                                                <h3 className="text-white font-medium">Traveller Details</h3>
                                                <p className="text-xs text-text-secondary">Required for international travel</p>
                                            </div>
                                            <div className="space-y-4">
                                                {travelerDetails.map((t, idx) => (
                                                    <div key={idx} className="rounded-lg border border-white/10 p-3">
                                                        <div className="text-xs font-medium text-text-tertiary mb-2">Traveller {idx + 1}</div>
                                                        <div className="space-y-2">
                                                            <input
                                                                type="text"
                                                                value={t.name}
                                                                onChange={(e) => setTravelerDetails((arr) => arr.map((v, i) => i === idx ? { ...v, name: e.target.value } : v))}
                                                                className="w-full px-3 py-2 rounded-md bg-white/5 border border-white/10 text-sm text-white placeholder:text-text-tertiary focus:outline-none focus:border-brand-indigo/60"
                                                                placeholder="Full name as on passport"
                                                            />
                                                            <div className="grid grid-cols-2 gap-2">
                                                                <input
                                                                    type="date"
                                                                    value={t.dob || ''}
                                                                    onChange={(e) => setTravelerDetails((arr) => arr.map((v, i) => i === idx ? { ...v, dob: e.target.value } : v))}
                                                                    className="w-full px-3 py-2 rounded-md bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-brand-indigo/60"
                                                                />
                                                                <input
                                                                    type="text"
                                                                    value={t.passportNumber || ''}
                                                                    onChange={(e) => setTravelerDetails((arr) => arr.map((v, i) => i === idx ? { ...v, passportNumber: e.target.value } : v))}
                                                                    className="w-full px-3 py-2 rounded-md bg-white/5 border border-white/10 text-sm text-white placeholder:text-text-tertiary focus:outline-none focus:border-brand-indigo/60"
                                                                    placeholder="Passport number"
                                                                />
                                                            </div>
                                                            <div className="grid grid-cols-2 gap-2">
                                                                <input
                                                                    type="date"
                                                                    value={t.passportExpiry || ''}
                                                                    onChange={(e) => setTravelerDetails((arr) => arr.map((v, i) => i === idx ? { ...v, passportExpiry: e.target.value } : v))}
                                                                    className="w-full px-3 py-2 rounded-md bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-brand-indigo/60"
                                                                />
                                                                <div className="text-xs text-text-tertiary flex items-center">Expiry</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 flex justify-between">
                                    <button
                                        onClick={handlePrevPhase}
                                        className="flex items-center gap-2 px-4 py-2 text-text-secondary hover:text-white transition-colors"
                                    >
                                        <ArrowLeft className="h-4 w-4" />
                                        Back to Itinerary
                                    </button>
                                    <button
                                        onClick={handleNextPhase}
                                        className="flex items-center gap-2 px-6 py-3 rounded-xl font-medium bg-emerald-500 text-white hover:bg-emerald-600 transition-all"
                                    >
                                        <CreditCard className="h-4 w-4" />
                                        Proceed to Payment
                                    </button>
                                </div>
                            </motion.div>
                        )
                    }

                    {/* Payment Phase */}
                    {
                        currentPhase === "payment" && (
                            <motion.div
                                key="payment"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="p-6"
                            >
                                <div className="mb-6">
                                    <h2 className="text-xl font-bold text-white mb-2">Payment</h2>
                                    <p className="text-text-secondary">
                                        Select your preferred payment method
                                    </p>
                                </div>

                                <div className="max-w-md mx-auto">
                                    <div className="rounded-xl border border-white/10 bg-canvas-elevated p-6 mb-6">
                                        <div className="flex justify-between items-center mb-4">
                                            <span className="text-text-secondary">Total Amount</span>
                                            <span className="text-2xl font-bold text-emerald-400">${totalPrice.toLocaleString()}</span>
                                        </div>
                                        <PaymentMethodSelector
                                            selectedMethod={selectedPaymentMethod}
                                            onSelect={handlePayment}
                                        />
                                    </div>

                                    <button
                                        onClick={handlePrevPhase}
                                        className="flex items-center justify-center gap-2 w-full px-4 py-2 text-text-secondary hover:text-white transition-colors"
                                    >
                                        <ArrowLeft className="h-4 w-4" />
                                        Back to Review
                                    </button>
                                </div>
                            </motion.div>
                        )
                    }

                    {/* Success Phase */}
                    {
                        currentPhase === "success" && (
                            <motion.div
                                key="success"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="p-6 flex items-center justify-center min-h-[60vh]"
                            >
                                <BookingConfirmation
                                    bookingReference={bookingReference || `VYG-${Date.now().toString().slice(-8)}`}
                                    onContinue={handleViewTrip}  // "View Your Trip" → opens calendar
                                    onClose={() => {
                                        // "Continue to Pre-Trip Prep" → Transition to Phase 4: Anxiety Killer
                                        handlePhaseTransition("pre-trip");
                                        if (onPhaseChange) {
                                            onPhaseChange(4, [1, 2, 3]);
                                        }
                                    }}
                                />
                            </motion.div>
                        )
                    }

                    {/* Pre-Trip Phase (Phase 4: Anxiety Killer) */}
                    {
                        currentPhase === "pre-trip" && (
                            <motion.div
                                key="pre-trip"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="p-6 max-w-5xl mx-auto"
                            >
                                {/* Dashboard Header */}
                                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="px-2 py-1 rounded bg-amber-500/30 text-amber-300 text-xs font-bold animate-pulse">
                                                COUNTDOWN MODE
                                            </div>
                                            <span className="text-amber-300 text-sm font-medium">Active</span>
                                        </div>
                                        <h1 className="text-3xl font-bold text-white">Ready for your trip?</h1>
                                        <p className="text-sm text-text-secondary mt-1">
                                            Agents Active: <code className="text-amber-400">pre_trip_agent</code> →
                                            <code className="text-blue-400 ml-1">storm_monitor</code>,
                                            <code className="text-emerald-400 ml-1">what_to_pack_agent</code>,
                                            <code className="text-purple-400 ml-1">visa_requirements</code>
                                        </p>
                                    </div>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={handleViewTrip}
                                            className="flex items-center gap-2 px-4 py-2 rounded-xl font-medium border border-white/20 text-white hover:bg-white/5 transition-all"
                                        >
                                            View Itinerary
                                        </button>
                                        <button
                                            onClick={() => handlePhaseTransition("in-trip")}
                                            className="flex items-center gap-2 px-6 py-3 rounded-xl font-medium bg-purple-600 text-white hover:bg-purple-700 shadow-lg shadow-purple-600/20 transition-all"
                                        >
                                            Start Trip
                                            <ArrowRight className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                                    {/* Left Column: Status & Urgency */}
                                    <div className="lg:col-span-5 space-y-6">
                                        {/* Countdown Widget */}
                                        <CountdownWidget
                                            tripStartDate={tripData?.startDate
                                                ? new Date(new Date(tripData.startDate).getTime())
                                                : new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)}
                                            destination={`${tripData?.destination || 'Switzerland'}, ${tripData?.country || 'Switzerland'}`}
                                        />

                                        {/* Weather Alert from storm_monitor */}
                                        <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/10 border border-blue-500/30 shadow-sm">
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="p-2 rounded-lg bg-blue-500/20">
                                                        <CloudRain className="h-5 w-5 text-blue-400" />
                                                    </div>
                                                    <h3 className="font-bold text-white">Weather Alert</h3>
                                                </div>
                                                <span className="px-2 py-0.5 rounded-full bg-blue-500/30 text-blue-300 text-[10px] font-medium uppercase tracking-wider">storm_monitor</span>
                                            </div>
                                            <div className="space-y-4">
                                                <p className="text-sm text-text-primary leading-relaxed">
                                                    <span className="text-amber-400 font-semibold">Cold front detected</span> moving into {tripData?.destination || 'Switzerland'}. Prepare for freezing temperatures at high altitudes.
                                                </p>
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                                                        <div className="text-[10px] text-text-tertiary uppercase mb-1">Day 4 Low</div>
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-blue-400">📉</span>
                                                            <span className="text-xl font-bold text-white">-5°C</span>
                                                        </div>
                                                    </div>
                                                    <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                                                        <div className="text-[10px] text-text-tertiary uppercase mb-1">Conditions</div>
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-blue-400">🌨️</span>
                                                            <span className="text-sm font-medium text-white">Fresh Snow</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Document Reminder */}
                                        <DocumentReminder
                                            documents={[
                                                { id: 'd1', name: 'Passport', status: 'valid', expiryDate: 'Dec 2028' },
                                                { id: 'd2', name: 'Travel Insurance', status: 'valid', expiryDate: 'Jan 2027' },
                                            ]}
                                        />
                                    </div>

                                    {/* Right Column: Actionable Lists */}
                                    <div className="lg:col-span-7 space-y-6">
                                        {/* AR Suitcase Checklist */}
                                        <div className="rounded-2xl bg-canvas-elevated border border-white/10 overflow-hidden shadow-xl">
                                            <div className="p-5 border-b border-white/5 bg-white/5 flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 rounded-lg bg-brand-indigo/20">
                                                        <Suitcase className="h-5 w-5 text-brand-indigo" weight="fill" />
                                                    </div>
                                                    <div>
                                                        <h3 className="font-bold text-text-primary">AR Suitcase Checklist</h3>
                                                        <p className="text-xs text-text-tertiary">Verified by what_to_pack_agent</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-xs font-bold text-emerald-400 uppercase">
                                                        {arPackingItems.filter(i => i.packed).length}/{arPackingItems.length} PACKED
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="p-5 space-y-3">
                                                {arPackingItems.map((item) => (
                                                    <div 
                                                        key={item.id}
                                                        onClick={() => handleToggleArPackingItem(item.id)}
                                                        className={cn(
                                                            "group flex items-start gap-4 p-4 rounded-xl cursor-pointer transition-all border",
                                                            item.packed 
                                                                ? "bg-emerald-500/5 border-emerald-500/20 opacity-80" 
                                                                : item.urgent 
                                                                    ? "bg-amber-500/5 border-amber-500/30 hover:border-amber-500/50"
                                                                    : "bg-white/5 border-white/5 hover:border-white/20 hover:bg-white/10"
                                                        )}
                                                    >
                                                        <div className="text-2xl mt-1">{item.emoji}</div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-center gap-2">
                                                                <h4 className={cn(
                                                                    "font-semibold text-sm transition-all",
                                                                    item.packed ? "text-text-tertiary line-through" : "text-white"
                                                                )}>
                                                                    {item.title}
                                                                </h4>
                                                                {item.verified && !item.packed && (
                                                                    <CheckCircle className="h-3.5 w-3.5 text-emerald-400" weight="fill" />
                                                                )}
                                                            </div>
                                                            <p className={cn(
                                                                "text-xs mt-1 leading-relaxed whitespace-pre-line",
                                                                item.packed ? "text-text-tertiary" : item.urgent ? "text-amber-200/80" : "text-text-secondary"
                                                            )}>
                                                                {item.reason}
                                                            </p>
                                                        </div>
                                                        <div className="flex-shrink-0 mt-1">
                                                            {item.packed ? (
                                                                <div className="h-6 w-6 rounded-full bg-emerald-500 flex items-center justify-center">
                                                                    <Check className="h-4 w-4 text-white" weight="bold" />
                                                                </div>
                                                            ) : (
                                                                <div className={cn(
                                                                    "h-6 w-6 rounded-full border-2 transition-all",
                                                                    item.urgent ? "border-amber-500/50 group-hover:border-amber-500" : "border-white/10 group-hover:border-white/30"
                                                                )} />
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Travel Checklist */}
                                        <TravelChecklist 
                                            items={checklistItems} 
                                            onToggle={handleToggleChecklistItem}
                                        />
                                    </div>
                                </div>

                                {/* Bottom Navigation */}
                                <div className="mt-12 pt-6 border-t border-white/5 flex justify-between">
                                    <button
                                        onClick={() => handlePhaseTransition("success")}
                                        className="flex items-center gap-2 px-4 py-2 text-text-secondary hover:text-white transition-colors"
                                    >
                                        <ArrowLeft className="h-4 w-4" />
                                        Back to Booking
                                    </button>
                                </div>
                            </motion.div>
                        )
                    }

                    {/* In-Trip Phase (Phase 5: Co-Pilot) - Alex's Day 4 Scenario */}
                    {
                        currentPhase === "in-trip" && (
                            <InTripPhaseContent
                                destination={tripData?.destination || "Switzerland"}
                                country={tripData?.country || "Switzerland"}
                                startDate={tripData?.startDate}
                                endDate={tripData?.endDate}
                                onBack={() => handlePhaseTransition("pre-trip")}
                                onShowTripPlan={handleViewTrip}
                                onPlanSwitch={() => setInTripPlanSwitched(true)}
                                onEndTrip={() => handlePhaseTransition("post-trip")}
                            />
                        )
                    }

                    {/* Post-Trip Phase (Phase 6: Memory Loop) */}
                    {
                        currentPhase === "post-trip" && (
                            <PostTripPhaseContent
                                destination={tripData?.destination || "Switzerland"}
                                country={tripData?.country || "Switzerland"}
                                startDate={tripData?.startDate}
                                endDate={tripData?.endDate}
                                onBack={() => handlePhaseTransition("in-trip")}
                            />
                        )
                    }
                </AnimatePresence >
            </div >

            {/* Processing Overlay */}
            < ProcessingPayment isVisible={isProcessing} />

            {/* Trip Calendar Overlay */}
            < TripCalendarOverlay
                isOpen={isCalendarOpen}
                onClose={() => setIsCalendarOpen(false)}
                tripData={{
                    destination: tripData?.destination || 'Switzerland',
                    country: tripData?.country,
                    emoji: tripData?.emoji,
                    startDate: tripData?.startDate || new Date().toISOString().split('T')[0],
                    endDate: tripData?.endDate || new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    travelers: tripData?.travelers || 2,
                    flight: selectedFlight || undefined,
                    hotel: selectedHotel || undefined,
                    room: selectedRoom || undefined,
                    activities: inTripPlanSwitched
                        ? {
                            ...selectedActivities,
                            // Day 4: Switched from Gornergrat to Matterhorn Museum
                            4: {
                                id: 'matterhorn-museum',
                                title: 'Matterhorn Museum + Whymper-Stube Lunch',
                                description: 'Underground museum about the Matterhorn history, followed by traditional Swiss lunch',
                                duration: '4 hours',
                                price: 25,
                                image: 'https://images.unsplash.com/photo-1580128660010-fd027e1e587a?w=400&h=300&fit=crop',
                                category: 'Culture',
                            }
                        }
                        : selectedActivities,
                    totalPrice: inTripPlanSwitched ? totalPrice - 75 + 25 : totalPrice, // Refund + new activity
                    bookingReference,
                }}
            />
        </div >
    );
}
