"use client";

import { HomepageSwipeDemo } from "@/components/command-center/homepage-swipe-demo";
import { Button } from "@/components/ui/button";
import { PhaseBadge } from "@/components/ui/phase-badge";
import { useSessionStore } from "@/stores/session-store";
import { useAgentActivityStore } from "@/stores/agent-activity-store";
import {
    Sparkle,
    Calendar as CalendarIcon,
    Users,
    Plus,
    Minus,
    Heart,
    MapTrifold,
    CreditCard,
    ShieldCheck,
    Compass,
    Camera,
    Check,
    ArrowLeft,
    Briefcase
} from "@phosphor-icons/react";
import { Calendar } from "@/components/ui/calendar";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { cn } from "@/lib/utils";

// Define the 6 phases of the travel journey
const JOURNEY_PHASES = [
    {
        id: 1,
        name: "Vibe Check",
        subtitle: "Inspiration",
        icon: Heart,
        color: "text-pink-400",
        bgColor: "bg-pink-500/20",
        borderColor: "border-pink-500/50"
    },
    {
        id: 2,
        name: "Dynamic Canvas",
        subtitle: "Planning",
        icon: MapTrifold,
        color: "text-blue-400",
        bgColor: "bg-blue-500/20",
        borderColor: "border-blue-500/50"
    },
    {
        id: 3,
        name: "Smart Checkout",
        subtitle: "Booking",
        icon: CreditCard,
        color: "text-emerald-400",
        bgColor: "bg-emerald-500/20",
        borderColor: "border-emerald-500/50"
    },
    {
        id: 4,
        name: "Anxiety Killer",
        subtitle: "Pre-Trip",
        icon: ShieldCheck,
        color: "text-amber-400",
        bgColor: "bg-amber-500/20",
        borderColor: "border-amber-500/50"
    },
    {
        id: 5,
        name: "Co-Pilot",
        subtitle: "In-Trip",
        icon: Compass,
        color: "text-purple-400",
        bgColor: "bg-purple-500/20",
        borderColor: "border-purple-500/50"
    },
    {
        id: 6,
        name: "Memory Loop",
        subtitle: "Post-Trip",
        icon: Camera,
        color: "text-rose-400",
        bgColor: "bg-rose-500/20",
        borderColor: "border-rose-500/50"
    },
];

const QUICK_TRIP_PRESETS = ["Anniversary", "Family vacation", "Honeymoon", "Friends trip"] as const;

import { useVibeCheckStore } from "@/stores/vibe-check-store";

export default function HomePage() {
    const currentPhase = useSessionStore((state) => state.currentPhase);
    const { addLog } = useAgentActivityStore();
    const router = useRouter();

    // Global Filter State (Persisted)
    const {
        filterDateRange: appliedDateRange,
        filterTravelers: appliedTravelers,
        filterTripType: appliedTripType,
        filterDestination: selectedDestination,
        setFilterDateRange: setAppliedDateRange,
        setFilterTravelers: setAppliedTravelers,
        setFilterTripType: setAppliedTripType,
        setFilterDestination: setSelectedDestination
    } = useVibeCheckStore();

    // Local temporary state for editing filters (before applying)
    const [selectedFilter, setSelectedFilter] = React.useState<string | null>(null);
    const [dateRange, setDateRange] = React.useState(appliedDateRange);
    // Traveler breakdown (Adults / Children / Infants) while still storing total in the global store.
    // Initialize adults from the applied total once; preserve the per-type breakdown on subsequent edits
    // so that reopening the picker shows the same Adults/Children/Infants the user last chose.
    const [adultCount, setAdultCount] = React.useState(Math.max(1, appliedTravelers || 1));
    const [childCount, setChildCount] = React.useState(0);
    const [infantCount, setInfantCount] = React.useState(0);
    const [tripType, setTripType] = React.useState(appliedTripType);
    const [customTripType, setCustomTripType] = React.useState<string>("");

    const totalTravelers = adultCount + childCount + infantCount || 1;

    // Sync date range & trip type with persisted store values after hydration.
    // NOTE: We intentionally do NOT reset the traveler breakdown here; otherwise
    // any previously selected Children/Infants would be collapsed back into Adults
    // when reopening the traveler selector (e.g. 1 adult, 1 child, 2 infants → 4 adults).
    React.useEffect(() => {
        setDateRange(appliedDateRange);
        setTripType(appliedTripType);

        if (appliedTripType && !QUICK_TRIP_PRESETS.includes(appliedTripType as (typeof QUICK_TRIP_PRESETS)[number])) {
            setCustomTripType(appliedTripType);
        } else {
            setCustomTripType("");
        }
    }, [appliedDateRange, appliedTripType]);
    
    // Derived state for UI pulsing
    const hasSetTravelers = appliedTravelers > 0; // Default is 0, so any positive value means the user has set travelers.


    const today = new Date().toISOString().split('T')[0];

    // Simulate agent activity on homepage mount
    React.useEffect(() => {
        setTimeout(() => addLog({ agent: "page_controller", action: "Home page loaded", status: "info" }), 300);
        setTimeout(() => addLog({ agent: "recommendation_engine", action: "Fetching personalized destinations", status: "start" }), 800);
        setTimeout(() => addLog({ agent: "user_profile_agent", action: "Loading user preferences", status: "start" }), 1200);
        setTimeout(() => addLog({ agent: "user_profile_agent", action: "Preferences loaded", status: "success", details: "adventure, culture" }), 1800);
        setTimeout(() => addLog({ agent: "destination_discovery", action: "Analyzing trending locations", status: "start" }), 2200);
        setTimeout(() => addLog({ agent: "destination_discovery", action: "Found 24 matches", status: "success" }), 2800);
        setTimeout(() => addLog({ agent: "recommendation_engine", action: "Recommendations ready", status: "success" }), 3200);
        setTimeout(() => addLog({ agent: "phase_tracker", action: "Current phase: Vibe Check", status: "info" }), 3600);
    }, [addLog]);

    // Helper function to convert month name to date range
    const getMonthDateRange = (monthName: string): { start: string; end: string } => {
        const monthNames = ["January", "February", "March", "April", "May", "June", 
                           "July", "August", "September", "October", "November", "December"];
        const monthIndex = monthNames.indexOf(monthName);
        if (monthIndex === -1) return { start: "", end: "" };

        const today = new Date();
        const currentYear = today.getFullYear();
        const currentMonth = today.getMonth();
        
        // If the selected month has passed this year, use next year (2026)
        let targetYear = currentYear;
        if (monthIndex < currentMonth) {
            targetYear = currentYear + 1;
        }

        // Get first and last day of the month (using local timezone)
        const startDate = new Date(targetYear, monthIndex, 1);
        const endDate = new Date(targetYear, monthIndex + 1, 0);
        
        // Format as YYYY-MM-DD using local date components (avoid timezone conversion)
        const formatDate = (date: Date): string => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };
        
        return {
            start: formatDate(startDate),
            end: formatDate(endDate)
        };
    };

    // Read homepage-query from session storage on mount
    React.useEffect(() => {
        const queryData = sessionStorage.getItem('homepage-query');
        if (queryData) {
            try {
                const parsed = JSON.parse(queryData);
                setSelectedDestination(parsed);
                // Clear it so it doesn't persist on refresh
                sessionStorage.removeItem('homepage-query');

                // Don't auto-set date range - let user select their own dates
                // The calendar will show the appropriate month based on getInitialMonth()

                // Log destination selection
                addLog({ agent: "destination_selector", action: `Selected: ${parsed.destination}`, status: "info", details: parsed.month });
            } catch (e) {
                console.error('Failed to parse homepage-query:', e);
            }
        }
    }, [addLog]);

    // When user clicks "Start Trip" with the selected destination
    const handleStartTrip = () => {
        if (!selectedDestination) return;

        const tripId = `trip-${Date.now()}`;
        const tripData = {
            destination: selectedDestination.destination,
            country: selectedDestination.country,
            emoji: selectedDestination.emoji,
            startDate: appliedDateRange.start || undefined,
            endDate: appliedDateRange.end || undefined,
            travelers: appliedTravelers,
            tripType: appliedTripType || undefined,
        };
        sessionStorage.setItem(`trip-${tripId}`, JSON.stringify(tripData));
        router.push(`/trip/${tripId}?query=${encodeURIComponent(selectedDestination.query)}`);
    };

    const handleFilterClick = (filter: string) => {
        const isOpening = selectedFilter !== filter;

        // If the travelers filter is currently open and the user clicks any filter pill,
        // auto-apply the current traveler breakdown so their changes are not lost
        // even if they forget to hit the "Apply" button inside the travelers popover.
        if (selectedFilter === "travelers") {
            const total = Math.max(1, totalTravelers);
            setAppliedTravelers(total);
        }

        setSelectedFilter(selectedFilter === filter ? null : filter);
        
        // When opening a filter, initialize temporary state from applied state
        if (isOpening) {
            if (filter === "when") {
                setDateRange(appliedDateRange);
            } else if (filter === "triptype") {
                setTripType(appliedTripType);
            }
        }
    };

    // Get initial month for calendar based on selected destination or date range
    const getInitialMonth = (): Date | undefined => {
        // Prefer dateRange.start if available (more reliable)
        if (dateRange.start) {
            const startDate = new Date(dateRange.start);
            return new Date(startDate.getFullYear(), startDate.getMonth(), 1);
        }
        
        // Otherwise, use selected destination month
        if (!selectedDestination?.month) return undefined;
        
        const monthNames = ["January", "February", "March", "April", "May", "June", 
                           "July", "August", "September", "October", "November", "December"];
        const monthIndex = monthNames.indexOf(selectedDestination.month);
        if (monthIndex === -1) return undefined;

        const today = new Date();
        const currentYear = today.getFullYear();
        const currentMonth = today.getMonth();
        
        // If the selected month has passed this year, use next year (2026)
        let targetYear = currentYear;
        if (monthIndex < currentMonth) {
            targetYear = currentYear + 1;
        }

        return new Date(targetYear, monthIndex, 1);
    };

    return (
        <main className="min-h-screen bg-canvas-base flex flex-col relative overflow-hidden">
            {/* Background Ambient Glow */}
            <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-brand-indigo/20 blur-[150px] pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-brand-rose/10 blur-[150px] pointer-events-none" />

            {/* Header */}
            <header className="relative z-10 flex h-16 items-center justify-between px-6 lg:px-12 border-b border-white/5 bg-canvas-base/50 backdrop-blur-md">
                <div className="flex items-center gap-4">
                    <Link href="/" className="flex items-center gap-2 text-text-secondary hover:text-white transition-colors">
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-magic-gradient flex items-center justify-center">
                            <Sparkle className="h-5 w-5 text-white" weight="fill" />
                        </div>
                        <span className="text-xl font-bold tracking-tight text-white">Digital Wingmen</span>
                    </div>
                </div>

                <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-text-secondary">
                    <a href="#" className="hover:text-white transition-colors">Explore</a>
                    <a href="#" className="hover:text-white transition-colors">Trips</a>
                    <a href="#" className="hover:text-white transition-colors">Community</a>
                </nav>

                <div className="flex items-center gap-4">
                    <PhaseBadge phase={currentPhase} />
                    <Link href="/trip/demo-1">
                        <Button variant="ghost" size="sm">Trip Studio</Button>
                    </Link>
                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-400 border border-white/20" />
                </div>
            </header>

            {/* Main Content */}
            <div className="relative z-10 flex flex-1 flex-col items-stretch pt-6 px-4 min-h-0">
                {/* Phase Indicator - Connected Stepper Design */}
                <div className="w-full max-w-4xl mx-auto mb-6 px-2">
                    <div className="relative">
                        {/* Progress Line Background */}
                        <div className="absolute top-5 left-8 right-8 h-0.5 bg-white/10 rounded-full" />

                        {/* Active Progress Line */}
                        <div
                            className="absolute top-5 left-8 h-0.5 bg-gradient-to-r from-pink-500 to-pink-400 rounded-full transition-all duration-500"
                            style={{ width: '0%' }} // Will expand as phases complete
                        />

                        {/* Phase Steps */}
                        <div className="relative flex items-start justify-between">
                            {JOURNEY_PHASES.map((phase) => {
                                const Icon = phase.icon;
                                const isActive = phase.id === 1;
                                const isCompleted = false;

                                return (
                                    <div
                                        key={phase.id}
                                        className="flex flex-col items-center group cursor-pointer"
                                    >
                                        {/* Step Circle */}
                                        <div
                                            className={cn(
                                                "relative flex items-center justify-center h-10 w-10 rounded-full border-2 transition-all duration-300",
                                                isActive
                                                    ? "bg-gradient-to-br from-pink-500 to-rose-500 border-pink-400 shadow-lg shadow-pink-500/30 scale-110"
                                                    : isCompleted
                                                        ? "bg-emerald-500 border-emerald-400"
                                                        : "bg-canvas-base border-white/20 group-hover:border-white/40 group-hover:bg-white/5"
                                            )}
                                        >
                                            {isCompleted ? (
                                                <Check className="h-5 w-5 text-white" weight="bold" />
                                            ) : (
                                                <Icon
                                                    className={cn(
                                                        "h-5 w-5 transition-all",
                                                        isActive
                                                            ? "text-white"
                                                            : "text-text-tertiary group-hover:text-white/70"
                                                    )}
                                                    weight={isActive ? "fill" : "regular"}
                                                />
                                            )}

                                            {/* Active Pulse Ring */}
                                            {isActive && (
                                                <div className="absolute inset-0 rounded-full bg-pink-500/30 animate-ping" />
                                            )}
                                        </div>

                                        {/* Phase Label */}
                                        <div className="mt-2 text-center max-w-[80px]">
                                            <p
                                                className={cn(
                                                    "text-sm font-semibold leading-tight transition-colors",
                                                    isActive
                                                        ? "text-pink-400"
                                                        : isCompleted
                                                            ? "text-emerald-400"
                                                            : "text-text-tertiary group-hover:text-white/70"
                                                )}
                                            >
                                                {phase.name}
                                            </p>
                                            <p
                                                className={cn(
                                                    "text-xs leading-tight mt-0.5 transition-colors",
                                                    isActive
                                                        ? "text-pink-400/70"
                                                        : "text-text-tertiary/60"
                                                )}
                                            >
                                                {phase.subtitle}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Selected Destination Banner */}
                {selectedDestination && (
                    <div className="w-full max-w-4xl mx-auto mb-6 px-2">
                        <div className="p-6 rounded-2xl bg-gradient-to-r from-brand-indigo/20 to-brand-rose/20 border border-white/10">
                            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <div className="text-4xl">{selectedDestination.emoji}</div>
                                    <div>
                                        <h3 className="text-xl font-semibold text-white">
                                            {selectedDestination.destination}, {selectedDestination.country}
                                        </h3>
                                        <p className="text-text-secondary text-sm">
                                            Perfect for {selectedDestination.month} travel ✨
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => setSelectedDestination(null)}
                                        className="px-4 py-2 text-sm text-text-secondary hover:text-white transition-colors"
                                    >
                                        Change
                                    </button>
                                    <button
                                        onClick={handleStartTrip}
                                        className="px-6 py-3 rounded-xl bg-magic-gradient text-white font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
                                    >
                                        <Sparkle className="h-4 w-4" weight="fill" />
                                        Start Planning Trip
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Filter Pills */}
                <div className="flex items-center gap-3 flex-wrap justify-center mb-8">
                    {/* When Filter */}
                    <div className="relative">
                        <button
                            onClick={() => handleFilterClick("when")}
                            className={cn(
                                "flex items-center gap-2 px-4 py-2.5 rounded-full border transition-all duration-200",
                                selectedFilter === "when"
                                    ? "bg-brand-indigo/20 border-brand-indigo text-white shadow-glow"
                                    : !appliedDateRange.start || !appliedDateRange.end
                                        ? "bg-canvas-highlight/50 border-brand-indigo/50 text-text-secondary hover:border-brand-indigo/70 hover:bg-canvas-highlight/80 animate-sync-pulse"
                                        : "bg-canvas-highlight/50 border-white/10 text-text-secondary hover:border-white/20 hover:bg-canvas-highlight/80"
                            )}
                        >
                            <CalendarIcon className="h-4 w-4" weight={selectedFilter === "when" ? "fill" : "regular"} />
                            <span className="text-base font-medium">
                                {appliedDateRange.start && appliedDateRange.end ? `${appliedDateRange.start} - ${appliedDateRange.end}` : "When"}
                            </span>
                        </button>

                        {selectedFilter === "when" && (
                            <div className="absolute top-full left-0 mt-2 w-96 origin-top animate-in fade-in zoom-in-95 duration-200 rounded-xl border border-white/10 bg-canvas-highlight/95 p-4 shadow-xl backdrop-blur-xl z-50">
                                <Calendar
                                    selectedStartDate={dateRange.start}
                                    selectedEndDate={dateRange.end}
                                    onDateSelect={(date, isStart) => {
                                        if (isStart) {
                                            // Setting start date - always clear end date when starting new selection
                                            setDateRange({ start: date, end: "" });
                                        } else {
                                            // Setting end date - allow empty string to clear it
                                            setDateRange({ 
                                                start: dateRange.start, 
                                                end: date || "" 
                                            });
                                        }
                                    }}
                                    minDate={today}
                                    initialMonth={getInitialMonth()}
                                    initialView="year"
                                    selectionStartHint="Select trip start"
                                    selectionEndHint="Select trip end"
                                />
                                <button
                                    onClick={() => {
                                        setAppliedDateRange(dateRange);
                                        setSelectedFilter(null);
                                    }}
                                    className="w-full mt-4 px-4 py-2 rounded-lg bg-brand-indigo text-white text-sm font-medium hover:bg-brand-rose transition-colors"
                                >
                                    Apply
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Trip Type Filter */}
                    <div className="relative">
                        <button
                            onClick={() => handleFilterClick("triptype")}
                            className={cn(
                                "flex items-center gap-2 px-4 py-2.5 rounded-full border transition-all duration-200",
                                selectedFilter === "triptype"
                                    ? "bg-brand-indigo/20 border-brand-indigo text-white shadow-glow"
                                    : !appliedTripType
                                        ? "bg-canvas-highlight/50 border-brand-indigo/50 text-text-secondary hover:border-brand-indigo/70 hover:bg-canvas-highlight/80 animate-sync-pulse"
                                        : "bg-canvas-highlight/50 border-white/10 text-text-secondary hover:border-white/20 hover:bg-canvas-highlight/80"
                            )}
                        >
                            <Briefcase className="h-4 w-4" weight={selectedFilter === "triptype" ? "fill" : "regular"} />
                            <span className="text-base font-medium">{appliedTripType || "Trip type"}</span>
                        </button>

                        {selectedFilter === "triptype" && (
                            <div className="absolute top-full left-0 mt-2 w-72 origin-top animate-in fade-in zoom-in-95 duration-200 rounded-xl border border-white/10 bg-canvas-highlight/95 p-4 shadow-xl backdrop-blur-xl z-50">
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="block text-xs font-medium text-text-tertiary">
                                            Quick trip vibes
                                        </label>
                                        <div className="grid grid-cols-2 gap-2">
                                            {/* Anniversary */}
                                            <button
                                                onClick={() => {
                                                    setTripType("Anniversary");
                                                    setCustomTripType("");
                                                }}
                                                className={cn(
                                                    "flex items-center justify-center gap-2 px-3 py-2 rounded-lg border transition-all",
                                                    tripType === "Anniversary"
                                                        ? "bg-emerald-500/20 border-emerald-500/50 text-white"
                                                        : "bg-canvas-surface border-white/10 text-text-primary hover:bg-white/5"
                                                )}
                                            >
                                                <Heart className="h-4 w-4" weight={tripType === "Anniversary" ? "fill" : "regular"} />
                                                <span className="text-sm">Anniversary</span>
                                            </button>
                                            {/* Family Vacation */}
                                            <button
                                                onClick={() => {
                                                    setTripType("Family vacation");
                                                    setCustomTripType("");
                                                }}
                                                className={cn(
                                                    "flex items-center justify-center gap-2 px-3 py-2 rounded-lg border transition-all",
                                                    tripType === "Family vacation"
                                                        ? "bg-emerald-500/20 border-emerald-500/50 text-white"
                                                        : "bg-canvas-surface border-white/10 text-text-primary hover:bg-white/5"
                                                )}
                                            >
                                                <span className="text-sm">Family vacation</span>
                                            </button>
                                            {/* Honeymoon */}
                                            <button
                                                onClick={() => {
                                                    setTripType("Honeymoon");
                                                    setCustomTripType("");
                                                }}
                                                className={cn(
                                                    "flex items-center justify-center gap-2 px-3 py-2 rounded-lg border transition-all",
                                                    tripType === "Honeymoon"
                                                        ? "bg-emerald-500/20 border-emerald-500/50 text-white"
                                                        : "bg-canvas-surface border-white/10 text-text-primary hover:bg-white/5"
                                                )}
                                            >
                                                <Sparkle className="h-4 w-4" weight={tripType === "Honeymoon" ? "fill" : "regular"} />
                                                <span className="text-sm">Honeymoon</span>
                                            </button>
                                            {/* Friends Trip */}
                                            <button
                                                onClick={() => {
                                                    setTripType("Friends trip");
                                                    setCustomTripType("");
                                                }}
                                                className={cn(
                                                    "flex items-center justify-center gap-2 px-3 py-2 rounded-lg border transition-all",
                                                    tripType === "Friends trip"
                                                        ? "bg-emerald-500/20 border-emerald-500/50 text-white"
                                                        : "bg-canvas-surface border-white/10 text-text-primary hover:bg-white/5"
                                                )}
                                            >
                                                <span className="text-sm">Friends trip</span>
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="block text-xs font-medium text-text-tertiary">
                                            Or type your own trip vibe
                                        </label>
                                        <input
                                            type="text"
                                            value={customTripType}
                                            onChange={(e) => {
                                                const value = e.target.value;
                                                setCustomTripType(value);
                                                setTripType(value || null);
                                            }}
                                            placeholder="e.g. Workation, Solo reset, Wellness retreat"
                                            className="w-full rounded-lg border border-white/10 bg-canvas-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-indigo/60"
                                        />
                                    </div>

                                    <button
                                        onClick={() => {
                                            const source = customTripType && customTripType.trim().length > 0
                                                ? customTripType.trim()
                                                : tripType || "";
                                            const cleaned = source.trim().length > 0 ? source.trim() : null;
                                            setAppliedTripType(cleaned);
                                            setSelectedFilter(null);
                                        }}
                                        className="w-full mt-1 px-4 py-2 rounded-lg bg-brand-indigo text-white text-sm font-medium hover:bg-brand-rose transition-colors"
                                    >
                                        Apply
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Travelers Filter */}
                    <div className="relative">
                        <button
                            onClick={() => handleFilterClick("travelers")}
                            className={cn(
                                "flex items-center gap-2 px-4 py-2.5 rounded-full border transition-all duration-200",
                                selectedFilter === "travelers"
                                    ? "bg-brand-indigo/20 border-brand-indigo text-white shadow-glow"
                                    : !hasSetTravelers && (!appliedDateRange.start || !appliedTripType)
                                        ? "bg-canvas-highlight/50 border-brand-indigo/50 text-text-secondary hover:border-brand-indigo/70 hover:bg-canvas-highlight/80 animate-sync-pulse"
                                        : "bg-canvas-highlight/50 border-white/10 text-text-secondary hover:border-white/20 hover:bg-canvas-highlight/80"
                            )}
                        >
                            <Users className="h-4 w-4" weight={selectedFilter === "travelers" ? "fill" : "regular"} />
                            <span className="text-base font-medium">
                                {selectedFilter === "travelers" ? totalTravelers : appliedTravelers}{" "}
                                { (selectedFilter === "travelers" ? totalTravelers : appliedTravelers) === 1
                                    ? "traveler"
                                    : "travelers"
                                }
                            </span>
                        </button>

                        {selectedFilter === "travelers" && (
                            <div className="absolute top-full left-0 mt-2 w-64 origin-top animate-in fade-in zoom-in-95 duration-200 rounded-xl border border-white/10 bg-canvas-highlight/95 p-4 shadow-xl backdrop-blur-xl z-50">
                                <div className="space-y-4">
                                    <label className="block text-xs font-medium text-text-tertiary">
                                        Number of travelers
                                    </label>

                                    {/* Adults */}
                                    <div className="flex items-center justify-between">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-medium text-white">Adults</span>
                                            <span className="text-xs text-text-tertiary">13+ years</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={() => setAdultCount(Math.max(1, adultCount - 1))}
                                                className="flex h-8 w-8 items-center justify-center rounded-lg bg-canvas-surface border border-white/10 text-text-primary hover:bg-white/5 transition-colors"
                                            >
                                                <Minus className="h-4 w-4" weight="bold" />
                                            </button>
                                            <span className="text-lg font-semibold text-white min-w-[1.5rem] text-center">
                                                {adultCount}
                                            </span>
                                            <button
                                                onClick={() => setAdultCount(Math.min(20, adultCount + 1))}
                                                className="flex h-8 w-8 items-center justify-center rounded-lg bg-canvas-surface border border-white/10 text-text-primary hover:bg-white/5 transition-colors"
                                            >
                                                <Plus className="h-4 w-4" weight="bold" />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Children */}
                                    <div className="flex items-center justify-between">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-medium text-white">Children</span>
                                            <span className="text-xs text-text-tertiary">2–12 years</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={() => setChildCount(Math.max(0, childCount - 1))}
                                                className="flex h-8 w-8 items-center justify-center rounded-lg bg-canvas-surface border border-white/10 text-text-primary hover:bg-white/5 transition-colors"
                                            >
                                                <Minus className="h-4 w-4" weight="bold" />
                                            </button>
                                            <span className="text-lg font-semibold text-white min-w-[1.5rem] text-center">
                                                {childCount}
                                            </span>
                                            <button
                                                onClick={() => setChildCount(Math.min(10, childCount + 1))}
                                                className="flex h-8 w-8 items-center justify-center rounded-lg bg-canvas-surface border border-white/10 text-text-primary hover:bg-white/5 transition-colors"
                                            >
                                                <Plus className="h-4 w-4" weight="bold" />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Infants */}
                                    <div className="flex items-center justify-between">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-medium text-white">Infants</span>
                                            <span className="text-xs text-text-tertiary">Under 2 years</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={() => setInfantCount(Math.max(0, infantCount - 1))}
                                                className="flex h-8 w-8 items-center justify-center rounded-lg bg-canvas-surface border border-white/10 text-text-primary hover:bg-white/5 transition-colors"
                                            >
                                                <Minus className="h-4 w-4" weight="bold" />
                                            </button>
                                            <span className="text-lg font-semibold text-white min-w-[1.5rem] text-center">
                                                {infantCount}
                                            </span>
                                            <button
                                                onClick={() => setInfantCount(Math.min(10, infantCount + 1))}
                                                className="flex h-8 w-8 items-center justify-center rounded-lg bg-canvas-surface border border-white/10 text-text-primary hover:bg-white/5 transition-colors"
                                            >
                                                <Plus className="h-4 w-4" weight="bold" />
                                            </button>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => {
                                            const total = Math.max(1, totalTravelers);
                                            setAppliedTravelers(total);
                                            setSelectedFilter(null);
                                        }}
                                        className="w-full px-4 py-2 rounded-lg bg-brand-indigo text-white text-sm font-medium hover:bg-brand-rose transition-colors"
                                    >
                                        Apply
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Swipe Demo - Main Content */}
                <div className="flex-1 min-h-0 w-full mr-auto pb-0 flex items-stretch">
                    <HomepageSwipeDemo 
                        dateRange={appliedDateRange} 
                        travelers={appliedTravelers} 
                        tripType={appliedTripType}
                        selectedDestination={selectedDestination}
                    />
                </div>
            </div>
        </main>
    );
}
