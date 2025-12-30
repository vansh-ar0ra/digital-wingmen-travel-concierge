"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Sparkle, MagnifyingGlass, CaretRight, Calendar as CalendarIcon, Users, CurrencyDollar, Plus, Minus } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { Calendar } from "@/components/ui/calendar";

export function Omnibar() {
    const router = useRouter();
    const [isFocused, setIsFocused] = React.useState(false);
    const [selectedFilter, setSelectedFilter] = React.useState<string | null>(null);
    const [searchQuery, setSearchQuery] = React.useState("");
    const [dateRange, setDateRange] = React.useState({ start: "", end: "" });
    const [travelers, setTravelers] = React.useState(2);
    const [budget, setBudget] = React.useState("");
    const [isTransitioning, setIsTransitioning] = React.useState(false);

    // Track whether each filter has been explicitly applied.
    const [hasAppliedWhen, setHasAppliedWhen] = React.useState(false);
    const [hasAppliedTravelers, setHasAppliedTravelers] = React.useState(false);
    const [hasAppliedBudget, setHasAppliedBudget] = React.useState(false);

    // Get today's date in YYYY-MM-DD format
    const today = new Date().toISOString().split('T')[0];

    const handleFilterClick = (filter: string) => {
        setSelectedFilter(selectedFilter === filter ? null : filter);
    };

    const handleBudgetChange = (value: string) => {
        // Only allow positive numbers or empty string
        const numValue = parseFloat(value);
        if (value === "" || (!isNaN(numValue) && numValue >= 0)) {
            setBudget(value);
        }
    };

    // Check if all parameters are set AND each filter has been explicitly applied
    const isReadyToTransition = React.useMemo(() => {
        return (
            searchQuery.trim() !== "" &&
            dateRange.start !== "" &&
            dateRange.end !== "" &&
            budget !== "" &&
            hasAppliedWhen &&
            hasAppliedTravelers &&
            hasAppliedBudget
        );
    }, [searchQuery, dateRange, budget, hasAppliedWhen, hasAppliedTravelers, hasAppliedBudget]);

    // Handle search submission
    const handleSearch = () => {
        if (isReadyToTransition && !isTransitioning) {
            setIsTransitioning(true);
            
            // Generate a unique trip ID
            const tripId = `trip-${Date.now()}`;
            
            // Create a combined query text from all filters
            const combinedQuery = `Plan a trip to ${searchQuery} for ${travelers} ${travelers === 1 ? 'person' : 'people'} from ${dateRange.start} to ${dateRange.end} with a budget of $${budget} per person`;
            
            // Store trip details in sessionStorage for the trip page to access
            const tripData = {
                destination: searchQuery,
                startDate: dateRange.start,
                endDate: dateRange.end,
                travelers: travelers,
                budget: budget,
                query: combinedQuery, // Add the combined query
            };
            sessionStorage.setItem(`trip-${tripId}`, JSON.stringify(tripData));
            
            // Navigate to trip studio
            router.push(`/trip/${tripId}`);
        }
    };

    // Note: We no longer auto-transition when all parameters are set.
    // The user must explicitly click the "Start Planning" button.

    return (
        <div className="relative w-full max-w-2xl mx-auto space-y-4">
            {/* Glow Effect */}
            <div
                className={cn(
                    "absolute -inset-1 rounded-xl bg-magic-gradient transition-opacity duration-500 blur-lg",
                    isFocused ? "opacity-30" : isReadyToTransition ? "opacity-40 animate-pulse" : "opacity-0"
                )}
            />

            {/* Input Container */}
            <div
                className={cn(
                    "relative flex items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-canvas-highlight/50 px-4 py-4 backdrop-blur-2xl transition-all duration-300",
                    isFocused ? "bg-canvas-highlight/80 shadow-glow border-brand-indigo/50" : "hover:border-white/20"
                )}
            >
                <MagnifyingGlass
                    className={cn("h-6 w-6 transition-colors", isFocused ? "text-brand-indigo" : "text-text-tertiary")}
                    weight={isFocused ? "bold" : "regular"}
                />

                <input
                    type="text"
                    className="h-full w-full bg-transparent text-lg text-text-primary placeholder:text-text-tertiary focus:outline-none"
                    placeholder="Where to? (e.g. 'Kyoto near transit for $300')"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            handleSearch();
                        }
                    }}
                />

                <div className="flex items-center gap-2">
                    <button 
                        className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/10"
                        title="AI Suggestions"
                    >
                        <Sparkle className="h-5 w-5 text-magic-gradient" weight="fill" />
                    </button>
                    <div className="h-6 w-px bg-white/10" />
                    <button 
                        onClick={handleSearch}
                        disabled={!isReadyToTransition}
                        className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-200",
                            isReadyToTransition
                                ? "bg-brand-indigo hover:bg-brand-rose cursor-pointer"
                                : "bg-white/10 cursor-not-allowed opacity-50"
                        )}
                        title={isReadyToTransition ? "Start Planning" : "Fill in all details"}
                    >
                        <CaretRight className="h-5 w-5 text-white" weight="bold" />
                    </button>
                </div>
            </div>

            {/* Suggestions (Visual Mockup for MVP) */}
            {isFocused && (
                <div 
                    className="absolute top-full left-0 mt-2 w-full origin-top animate-in fade-in zoom-in-95 duration-200 rounded-xl border border-white/10 bg-canvas-highlight/90 p-2 shadow-xl backdrop-blur-xl z-50"
                    onMouseDown={(e) => e.preventDefault()}
                >
                    <div className="px-3 py-2 text-xs font-medium text-text-tertiary uppercase tracking-wider">Recent Searches</div>
                    <div className="space-y-1">
                        {["Tokyo, Japan", "Amalfi Coast, Italy", "New York City, USA"].map((item) => (
                            <button
                                key={item}
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    setSearchQuery(item);
                                }}
                                onClick={() => setIsFocused(false)}
                                className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-white/5 cursor-pointer group transition-colors"
                            >
                                <div className="h-8 w-8 rounded-full bg-canvas-surface flex items-center justify-center text-text-secondary group-hover:text-white group-hover:bg-brand-indigo transition-colors">
                                    <MagnifyingGlass size={16} />
                                </div>
                                <span className="text-sm text-text-primary text-left">{item}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Ready to Transition Message */}
            {isReadyToTransition && !isTransitioning && (
                <div className="text-center animate-in fade-in slide-in-from-top-2 duration-300">
                    <p className="text-sm text-brand-indigo font-medium">
                        ✨ All set! Transitioning to Trip Studio...
                    </p>
                </div>
            )}

            {/* Transitioning Message */}
            {isTransitioning && (
                <div className="text-center animate-in fade-in slide-in-from-top-2 duration-300">
                    <p className="text-sm text-brand-rose font-medium flex items-center justify-center gap-2">
                        <Sparkle className="h-4 w-4 animate-spin" weight="fill" />
                        Creating your personalized trip...
                    </p>
                </div>
            )}

            {/* Filter Pills */}
            <div className="flex items-center gap-3 flex-wrap justify-center">
                {/* When Filter */}
                <div className="relative">
                    <button
                        onClick={() => handleFilterClick("when")}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2.5 rounded-full border transition-all duration-200",
                            selectedFilter === "when"
                                ? "bg-brand-indigo/20 border-brand-indigo text-white shadow-glow"
                                : "bg-canvas-highlight/50 border-white/10 text-text-secondary hover:border-white/20 hover:bg-canvas-highlight/80"
                        )}
                    >
                        <CalendarIcon className="h-4 w-4" weight={selectedFilter === "when" ? "fill" : "regular"} />
                        <span className="text-sm font-medium">
                            {dateRange.start && dateRange.end ? `${dateRange.start} - ${dateRange.end}` : "When"}
                        </span>
                    </button>

                    {selectedFilter === "when" && (
                        <div className="absolute top-full left-0 mt-2 w-96 origin-top animate-in fade-in zoom-in-95 duration-200 rounded-xl border border-white/10 bg-canvas-highlight/95 p-4 shadow-xl backdrop-blur-xl z-50">
                            <Calendar
                                selectedStartDate={dateRange.start}
                                selectedEndDate={dateRange.end}
                                onDateSelect={(date, isStart) => {
                                    if (isStart) {
                                        setDateRange({ ...dateRange, start: date });
                                    } else {
                                        setDateRange({ ...dateRange, end: date });
                                    }
                                }}
                                minDate={today}
                                initialView="year"
                            />
                            <button
                                onClick={() => {
                                    setHasAppliedWhen(true);
                                    setSelectedFilter(null);
                                }}
                                className="w-full mt-4 px-4 py-2 rounded-lg bg-brand-indigo text-white text-sm font-medium hover:bg-brand-rose transition-colors"
                            >
                                Apply
                            </button>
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
                                : "bg-canvas-highlight/50 border-white/10 text-text-secondary hover:border-white/20 hover:bg-canvas-highlight/80"
                        )}
                    >
                        <Users className="h-4 w-4" weight={selectedFilter === "travelers" ? "fill" : "regular"} />
                        <span className="text-sm font-medium">{travelers} {travelers === 1 ? 'traveler' : 'travelers'}</span>
                    </button>

                    {selectedFilter === "travelers" && (
                        <div className="absolute top-full left-0 mt-2 w-64 origin-top animate-in fade-in zoom-in-95 duration-200 rounded-xl border border-white/10 bg-canvas-highlight/95 p-4 shadow-xl backdrop-blur-xl z-50">
                            <div className="space-y-4">
                                <label className="block text-xs font-medium text-text-tertiary">Number of Travelers</label>
                                <div className="flex items-center justify-between">
                                    <button
                                        onClick={() => setTravelers(Math.max(1, travelers - 1))}
                                        className="flex h-10 w-10 items-center justify-center rounded-lg bg-canvas-surface border border-white/10 text-text-primary hover:bg-white/5 transition-colors"
                                    >
                                        <Minus className="h-5 w-5" weight="bold" />
                                    </button>
                                    <span className="text-2xl font-bold text-white">{travelers}</span>
                                    <button
                                        onClick={() => setTravelers(Math.min(20, travelers + 1))}
                                        className="flex h-10 w-10 items-center justify-center rounded-lg bg-canvas-surface border border-white/10 text-text-primary hover:bg-white/5 transition-colors"
                                    >
                                        <Plus className="h-5 w-5" weight="bold" />
                                    </button>
                                </div>
                                <button
                                    onClick={() => {
                                        setHasAppliedTravelers(true);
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

                {/* Budget Filter */}
                <div className="relative">
                    <button
                        onClick={() => handleFilterClick("budget")}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2.5 rounded-full border transition-all duration-200",
                            selectedFilter === "budget"
                                ? "bg-brand-indigo/20 border-brand-indigo text-white shadow-glow"
                                : "bg-canvas-highlight/50 border-white/10 text-text-secondary hover:border-white/20 hover:bg-canvas-highlight/80"
                        )}
                    >
                        <CurrencyDollar className="h-4 w-4" weight={selectedFilter === "budget" ? "fill" : "regular"} />
                        <span className="text-sm font-medium">{budget ? `$${budget}` : "Budget"}</span>
                    </button>

                    {selectedFilter === "budget" && (
                        <div className="absolute top-full left-0 mt-2 w-72 origin-top animate-in fade-in zoom-in-95 duration-200 rounded-xl border border-white/10 bg-canvas-highlight/95 p-4 shadow-xl backdrop-blur-xl z-50">
                            <div className="space-y-4">
                                <label className="block text-xs font-medium text-text-tertiary mb-2">Budget per person (USD)</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">$</span>
                                    <input
                                        type="number"
                                        value={budget}
                                        min="0"
                                        step="100"
                                        onChange={(e) => handleBudgetChange(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                                                e.preventDefault();
                                            }
                                        }}
                                        placeholder="1000"
                                        className="w-full pl-8 pr-3 py-2 rounded-lg bg-canvas-surface border border-white/10 text-text-primary focus:outline-none focus:border-brand-indigo"
                                    />
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    {["500", "1000", "2500", "5000", "10000", "20000"].map((amount) => (
                                        <button
                                            key={amount}
                                            onClick={() => setBudget(amount)}
                                            className="px-3 py-2 rounded-lg bg-canvas-surface border border-white/10 text-text-secondary text-sm hover:bg-white/5 hover:text-white transition-colors"
                                        >
                                            ${amount}
                                        </button>
                                    ))}
                                </div>
                                <button
                                    onClick={() => {
                                        setHasAppliedBudget(true);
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
        </div>
    );
}
