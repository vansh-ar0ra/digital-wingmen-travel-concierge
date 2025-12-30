"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Airplane, CaretLeft, CaretRight } from "@phosphor-icons/react";
import { useTripStore } from "@/stores/trip-store";

interface TripSummaryData {
    destination?: string;
    country?: string;
    emoji?: string;
    startDate?: string;
    endDate?: string;
    travelers?: number;
    bookingReference?: string;
    outboundFlight?: {
        airline: string;
        flightNumber: string;
        departureTime: string;
        arrivalTime: string;
        departureAirport: string;
        arrivalAirport: string;
        duration: string;
        price: number;
    };
    returnFlight?: {
        airline: string;
        flightNumber: string;
        departureTime: string;
        arrivalTime: string;
        departureAirport: string;
        arrivalAirport: string;
        duration: string;
        price: number;
    };
    activities?: Array<{
        day: number;
        title: string;
        duration: string;
        price: number;
    }>;
    totalCost?: number;
}

function parsePriceString(price: string | undefined): number {
    if (!price) return 0;
    const numeric = price.replace(/[^0-9.\-]/g, "");
    const val = parseFloat(numeric);
    return isNaN(val) ? 0 : val;
}

function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

function formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export default function TripSummaryPage() {
    const params = useParams();
    const router = useRouter();
    const tripId = params.id as string;
    const [tripData, setTripData] = useState<TripSummaryData | null>(null);
    const [viewingReturn, setViewingReturn] = useState(false);
    const [showCostBreakdown, setShowCostBreakdown] = useState(false);
    const itinerary = useTripStore((state) => state.itinerary);

    useEffect(() => {
        // Load trip data from sessionStorage
        const tripDataStr = sessionStorage.getItem(`trip-${tripId}`);
        if (tripDataStr) {
            try {
                const data = JSON.parse(tripDataStr);
                // Normalize country to string if it's an object
                if (data.country && typeof data.country === 'object') {
                    data.country = data.country.name || String(data.country);
                }
                // Normalize destination to string if it's an object
                if (data.destination && typeof data.destination === 'object') {
                    data.destination = data.destination.name || String(data.destination);
                }
                // Normalize dateRange to startDate/endDate if needed
                if (data.dateRange && typeof data.dateRange === 'object') {
                    data.startDate = data.dateRange.start || data.startDate;
                    data.endDate = data.dateRange.end || data.endDate;
                }
                // Ensure travelers is a number, not an object
                if (data.travelers && typeof data.travelers !== 'number') {
                    data.travelers = typeof data.travelers === 'string' ? parseInt(data.travelers) : 1;
                }
                // Ensure dates are strings
                if (data.startDate && typeof data.startDate === 'object') {
                    data.startDate = data.startDate.toString();
                }
                if (data.endDate && typeof data.endDate === 'object') {
                    data.endDate = data.endDate.toString();
                }
                setTripData(data);
            } catch (error) {
                console.error('Failed to parse trip data:', error);
            }
        }

        // Load booking details from sessionStorage
        const bookingDataStr = sessionStorage.getItem(`booking-${tripId}`);
        if (bookingDataStr) {
            try {
                const bookingData = JSON.parse(bookingDataStr);
                setTripData((prev) => ({
                    ...prev,
                    bookingReference: bookingData.bookingReference,
                    outboundFlight: bookingData.outboundFlight,
                    returnFlight: bookingData.returnFlight,
                    activities: bookingData.activities,
                    totalCost: bookingData.totalCost,
                }));
            } catch (error) {
                console.error('Failed to parse booking data:', error);
            }
        }
    }, [tripId]);

    // Calculate days array
    const days = tripData?.startDate && tripData?.endDate ? (() => {
        const start = new Date(tripData.startDate);
        const end = new Date(tripData.endDate);
        const dayCount = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

        // Create a map of activities by day from booking data
        const activitiesByDay = new Map<number, Array<{ title: string; duration: string; price: number; isSuggested?: boolean }>>();
        if (tripData.activities) {
            tripData.activities.forEach(act => {
                if (!activitiesByDay.has(act.day)) {
                    activitiesByDay.set(act.day, []);
                }
                activitiesByDay.get(act.day)!.push({
                    title: act.title,
                    duration: act.duration,
                    price: act.price,
                });
            });
        }

        return Array.from({ length: dayCount }, (_, i) => {
            const date = new Date(start);
            date.setDate(start.getDate() + i);
            const dayNum = i + 1;
            
            // Use activities from booking data if available, otherwise fall back to itinerary store
            let dayActivities: Array<{ title: string; duration: string; price: number; isSuggested?: boolean }> = [];
            if (activitiesByDay.has(dayNum)) {
                dayActivities = activitiesByDay.get(dayNum)!;
            } else {
                // Fallback to itinerary store
                const dayId = `day-${dayNum}`;
                const dayEvents = itinerary[dayId] || [];
                const activityEvents = dayEvents.filter(e => e.category === 'activity');
                dayActivities = activityEvents.map(ev => {
                    // Calculate duration from startTime and endTime if available
                    let duration = 'N/A';
                    if (ev.startTime && ev.endTime) {
                        const [startH, startM] = ev.startTime.split(':').map(Number);
                        const [endH, endM] = ev.endTime.split(':').map(Number);
                        const totalMinutes = (endH * 60 + endM) - (startH * 60 + startM);
                        const hours = Math.floor(totalMinutes / 60);
                        const minutes = totalMinutes % 60;
                        if (hours > 0) {
                            duration = minutes > 0 ? `${hours}h ${minutes}m` : `${hours} hours`;
                        } else {
                            duration = `${minutes}m`;
                        }
                    }
                    return {
                        title: ev.title,
                        duration: duration,
                        price: parsePriceString(ev.price),
                    };
                });
            }

            // Inject suggestions to ensure realistic fullness (min 2 items/day for main days)
            if (!dayActivities.some(a => a.isSuggested)) {
                const suggestions = [
                    { title: "Local Cuisine Discovery", duration: "1.5h" },
                    { title: "City Centre Walk", duration: "2h" },
                    { title: "Souvenir Shopping", duration: "1h" },
                    { title: "Relaxation & Free Time", duration: "Flexible" },
                    { title: "Evening Atmosphere", duration: "2h" }
                ];
                
                // First and last days are okay with 1 item (arrival/departure), others need 2+
                const targetCount = (i === 0 || i === dayCount - 1) ? 1 : 2;
                
                let suggestIdx = dayNum % suggestions.length;
                while (dayActivities.length < targetCount) {
                    dayActivities.push({
                        ...suggestions[suggestIdx],
                        price: 0,
                        isSuggested: true
                    });
                    suggestIdx = (suggestIdx + 1) % suggestions.length;
                }
            }
            
            return {
                dayNumber: dayNum,
                date,
                formatted: formatDate(date.toISOString()),
                isFirst: i === 0,
                isLast: i === dayCount - 1,
                activities: dayActivities,
            };
        });
    })() : [];

    if (!tripData) {
        return (
            <div className="min-h-screen bg-canvas-base flex items-center justify-center">
                <div className="text-text-secondary">Loading trip details...</div>
            </div>
        );
    }

    const startDateFormatted = tripData.startDate && typeof tripData.startDate === 'string' 
        ? formatDate(tripData.startDate) 
        : '';
    const endDateFormatted = tripData.endDate && typeof tripData.endDate === 'string' 
        ? formatDate(tripData.endDate) 
        : '';
    const dateRange = startDateFormatted && endDateFormatted 
        ? `${startDateFormatted} - ${endDateFormatted}` 
        : '';
    const travelers = typeof tripData.travelers === 'number' ? tripData.travelers : (tripData.travelers ? 1 : 1);

    return (
        <div className="min-h-screen bg-canvas-base">
            {/* Header */}
            <header className="border-b border-white/5 bg-canvas-base/50 backdrop-blur-md sticky top-0 z-10">
                <div className="max-w-3xl mx-auto px-4 py-4">
                    <div className="flex items-start gap-4">
                        <button
                            onClick={() => router.back()}
                            className="group mt-3 flex items-center gap-2 text-text-secondary hover:text-white transition-colors px-2 py-1 -ml-2 rounded-md hover:bg-white/5"
                        >
                            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                            <span className="text-sm font-medium">Back</span>
                        </button>
                        
                        <div className="pt-0.5">
                            <h1 className="text-xl font-bold text-white flex items-center gap-2">
                                {tripData.emoji} {typeof tripData.country === 'string' 
                                    ? tripData.country 
                                    : (tripData.country as any)?.name || String(tripData.country)}
                            </h1>
                            <div className="text-sm text-text-secondary mt-1">
                                {dateRange && (
                                    <>
                                        {dateRange} • {travelers} {travelers === 1 ? 'traveler' : 'travelers'}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
                {/* Phase Navigation Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 mb-6">
                    <button
                        onClick={() => {
                            if (typeof window !== 'undefined') {
                                sessionStorage.setItem(`planning-phase-${tripId}`, 'pre-trip');
                                router.push(`/trip/${tripId}`);
                            }
                        }}
                        className="flex-1 px-6 py-3.5 rounded-xl bg-gradient-to-br from-purple-500/30 via-purple-600/25 to-indigo-600/30 border border-purple-400/40 text-white font-semibold hover:from-purple-500/50 hover:via-purple-600/40 hover:to-indigo-600/50 hover:border-purple-400/60 hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300 transform hover:scale-[1.02]"
                    >
                        Pre-Trip
                    </button>
                    <button
                        onClick={() => router.push('/gg')}
                        className="flex-1 px-6 py-3.5 rounded-xl bg-gradient-to-br from-emerald-500/30 via-teal-500/25 to-cyan-600/30 border border-emerald-400/40 text-white font-semibold hover:from-emerald-500/50 hover:via-teal-500/40 hover:to-cyan-600/50 hover:border-emerald-400/60 hover:shadow-lg hover:shadow-emerald-500/30 transition-all duration-300 transform hover:scale-[1.02]"
                    >
                        In-Trip
                    </button>
                    <button
                        onClick={() => {
                            if (typeof window !== 'undefined') {
                                sessionStorage.setItem(`planning-phase-${tripId}`, 'post-trip');
                                router.push(`/trip/${tripId}`);
                            }
                        }}
                        className="flex-1 px-6 py-3.5 rounded-xl bg-gradient-to-br from-amber-500/30 via-orange-500/25 to-rose-500/30 border border-amber-400/40 text-white font-semibold hover:from-amber-500/50 hover:via-orange-500/40 hover:to-rose-500/50 hover:border-amber-400/60 hover:shadow-lg hover:shadow-amber-500/30 transition-all duration-300 transform hover:scale-[1.02]"
                    >
                        Post-Trip
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Left Column: Flight Info (Spans 2) */}
                    <div className="md:col-span-2 space-y-4">
                        {/* Flight Card (Stackable) */}
                        {tripData.outboundFlight && (
                            <div className="rounded-xl border border-white/10 bg-canvas-elevated p-5 relative">
                                {/* Navigation Arrows (only if return flight exists) */}
                                {tripData.returnFlight && (
                                    <div className="absolute top-5 right-5 flex items-center gap-1">
                                        <button 
                                            onClick={() => setViewingReturn(false)}
                                            disabled={!viewingReturn}
                                            className={`p-1 rounded-md transition-colors ${!viewingReturn ? 'text-white/20 cursor-default' : 'text-white hover:bg-white/10'}`}
                                        >
                                            <CaretLeft className="h-5 w-5" />
                                        </button>
                                        <button 
                                            onClick={() => setViewingReturn(true)}
                                            disabled={viewingReturn}
                                            className={`p-1 rounded-md transition-colors ${viewingReturn ? 'text-white/20 cursor-default' : 'text-white hover:bg-white/10'}`}
                                        >
                                            <CaretRight className="h-5 w-5" />
                                        </button>
                                    </div>
                                )}

                                {(() => {
                                    const isReturn = viewingReturn && tripData.returnFlight;
                                    const flight = isReturn ? tripData.returnFlight : tripData.outboundFlight;
                                    
                                    if (!flight) return null;

                                    return (
                                        <>
                                            <div className="flex items-center gap-2 mb-4 text-brand-indigo">
                                                <Airplane className={`h-5 w-5 ${isReturn ? 'rotate-180' : ''}`} weight="fill" />
                                                <h2 className="text-sm font-semibold uppercase tracking-wider text-text-secondary">
                                                    {isReturn ? 'Return Flight' : 'Outbound Flight'}
                                                </h2>
                                            </div>
                                            <div className="space-y-4">
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <div className="text-lg font-bold text-white">{flight.airline}</div>
                                                        <div className="text-sm text-text-tertiary font-mono">{flight.flightNumber}</div>
                                                    </div>
                                                    <div className="text-right pr-14 sm:pr-0">
                                                        <div className="text-lg font-bold text-emerald-400">
                                                            {formatCurrency(flight.price)}
                                                        </div>
                                                        <div className="text-xs text-text-tertiary">per person</div>
                                                    </div>
                                                </div>
                                                
                                                {/* Flight Route Visualization */}
                                                <div className="flex items-center gap-4 py-2">
                                                    <div className="text-right min-w-[60px]">
                                                        <div className="text-xl font-bold text-white">{flight.departureTime}</div>
                                                        <div className="text-xs text-text-secondary">{flight.departureAirport}</div>
                                                    </div>
                                                    
                                                    <div className="flex-1 flex flex-col items-center">
                                                        <div className="text-xs text-text-tertiary mb-1">{flight.duration}</div>
                                                        <div className="w-full h-[2px] bg-white/10 relative">
                                                            <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-1 w-1 rounded-full bg-white/20 left-0" />
                                                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 p-1 bg-canvas-elevated rounded-full">
                                                                <Airplane className={`h-3 w-3 text-text-tertiary ${isReturn ? '-rotate-90' : 'rotate-90'}`} weight="fill" />
                                                            </div>
                                                            <div className="absolute top-1/2 right-0 -translate-y-1/2 h-1 w-1 rounded-full bg-white/20 right-0" />
                                                        </div>
                                                        <div className="text-xs text-emerald-400 mt-1 font-medium">Direct</div>
                                                    </div>

                                                    <div className="text-left min-w-[60px]">
                                                        <div className="text-xl font-bold text-white">{flight.arrivalTime}</div>
                                                        <div className="text-xs text-text-secondary">{flight.arrivalAirport}</div>
                                                    </div>
                                                </div>
                                            </div>
                                        </>
                                    );
                                })()}
                            </div>
                        )}
                    </div>

                    {/* Right Column: Key Details & Cost */}
                    <div className="space-y-4">
                        {/* Booking Reference */}
                        {tripData.bookingReference && (
                            <div className="rounded-xl border border-white/10 bg-canvas-elevated p-4">
                                <div className="text-xs font-semibold uppercase tracking-wider text-text-tertiary mb-1">Booking Ref</div>
                                <div className="text-lg font-bold text-white font-mono tracking-wide">{tripData.bookingReference}</div>
                            </div>
                        )}

                        {/* Total Trip Cost */}
                        {tripData.totalCost !== undefined && (
                            <div className="relative h-[104px]"> {/* Fixed height container to prevent layout shift */}
                                <div 
                                    onClick={() => setShowCostBreakdown(!showCostBreakdown)}
                                    className={`absolute top-0 left-0 rounded-xl border transition-all duration-300 ease-out cursor-pointer z-20 ${
                                        showCostBreakdown 
                                            ? 'bg-canvas-elevated border-emerald-500/50 shadow-2xl w-[200%] z-50' 
                                            : 'w-full border-emerald-500/20 bg-emerald-500/10 hover:bg-emerald-500/20'
                                    } p-4 h-full overflow-hidden`}
                                >
                                    {!showCostBreakdown ? (
                                        <>
                                            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400/80 mb-1">Total Trip Cost</div>
                                            <div className="text-2xl font-bold text-emerald-400">
                                                {formatCurrency(tripData.totalCost)}
                                            </div>
                                            <div className="text-xs text-emerald-400/60 mt-1">
                                                {tripData.travelers || 1} {(tripData.travelers || 1) === 1 ? 'traveler' : 'travelers'}
                                            </div>
                                        </>
                                    ) : (
                                        <div className="flex items-center h-full gap-4">
                                            {/* Root: Total */}
                                            <div className="flex flex-col justify-center min-w-[90px] flex-shrink-0">
                                                <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400/80 mb-0.5">Total</div>
                                                <div className="text-xl font-bold text-emerald-400">
                                                    {formatCurrency(tripData.totalCost)}
                                                </div>
                                            </div>

                                            {/* Branches Container */}
                                            <div className="flex-1 flex flex-col justify-center h-full border-l-2 border-emerald-500/30 pl-4 py-1 pr-2">
                                                {/* Calculate values first */}
                                                {(() => {
                                                    const flightCost = (tripData.outboundFlight?.price || 0) + (tripData.returnFlight?.price || 0);
                                                    const activityCost = tripData.activities?.reduce((acc, curr) => acc + curr.price, 0) || 0;
                                                    const diff = (tripData.totalCost || 0) - flightCost - activityCost;
                                                    
                                                    return (
                                                        <div className="flex flex-col justify-around h-full w-full">
                                                            {/* Flights Branch */}
                                                            {(tripData.outboundFlight || tripData.returnFlight) && (
                                                                <div className="flex items-center w-full gap-3">
                                                                    <div className="w-2 h-[1px] bg-emerald-500/30 shrink-0" />
                                                                    <div className="flex items-center justify-between flex-1 min-w-0">
                                                                        <span className="text-xs text-text-tertiary font-medium">Flights</span>
                                                                        <span className="text-sm font-bold text-white font-mono">{formatCurrency(flightCost)}</span>
                                                                    </div>
                                                                </div>
                                                            )}

                                                            {/* Activities Branch */}
                                                            {(tripData.activities && tripData.activities.length > 0) && (
                                                                <div className="flex items-center w-full gap-3">
                                                                    <div className="w-2 h-[1px] bg-emerald-500/30 shrink-0" />
                                                                    <div className="flex items-center justify-between flex-1 min-w-0">
                                                                        <span className="text-xs text-text-tertiary font-medium">Activities</span>
                                                                        <span className="text-sm font-bold text-white font-mono">{formatCurrency(activityCost)}</span>
                                                                    </div>
                                                                </div>
                                                            )}
                                                            
                                                            {/* Fees Branch */}
                                                            {diff > 1 && (
                                                                <div className="flex items-center w-full gap-3">
                                                                    <div className="w-2 h-[1px] bg-emerald-500/30 shrink-0" />
                                                                    <div className="flex items-center justify-between flex-1 min-w-0">
                                                                        <span className="text-xs text-text-tertiary font-medium">Fees</span>
                                                                        <span className="text-sm font-bold text-white font-mono">{formatCurrency(diff)}</span>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })()}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                {/* Backdrop to close when clicking outside */}
                                {showCostBreakdown && (
                                    <div 
                                        className="fixed inset-0 z-10 cursor-default" 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setShowCostBreakdown(false);
                                        }} 
                                    />
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Day-by-Day Itinerary - Timeline Style */}
                <div className="rounded-xl border border-white/10 bg-canvas-elevated p-6">
                    <h2 className="text-sm font-semibold uppercase tracking-wider text-text-secondary mb-8">Itinerary</h2>
                    <div className="space-y-8">
                        {days.map((day) => (
                            <div key={day.dayNumber} className="flex flex-col sm:flex-row sm:items-stretch gap-6">
                                {/* Left: Date Info */}
                                <div className="min-w-[100px] pt-2">
                                    <div className="font-bold text-white text-lg">{day.formatted}</div>
                                    <div className="text-xs text-text-tertiary font-medium uppercase tracking-wide">Day {day.dayNumber}</div>
                                    {day.isFirst && (
                                        <span className="inline-block mt-2 px-2 py-0.5 rounded text-[10px] bg-brand-indigo/20 text-brand-indigo font-medium border border-brand-indigo/20">Arrival</span>
                                    )}
                                    {day.isLast && (
                                        <span className="inline-block mt-2 px-2 py-0.5 rounded text-[10px] bg-orange-500/20 text-orange-400 font-medium border border-orange-500/20">Departure</span>
                                    )}
                                </div>

                                {/* Right: Tree Structure */}
                                <div className="flex-1 relative border-l-2 border-emerald-500/30 pl-6 pb-2 space-y-4">
                                    {day.activities.length > 0 ? (
                                        day.activities.map((activity, idx) => (
                                            <div key={idx} className="relative group">
                                                {/* Horizontal Connector */}
                                                <div className="absolute top-1/2 -left-[34px] w-6 h-0.5 bg-emerald-500/30 group-hover:bg-emerald-500/50 transition-colors" />
                                                
                                                {/* Card */}
                                                <div className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                                                    activity.isSuggested 
                                                        ? 'bg-white/5 border-white/5 text-text-secondary border-dashed' 
                                                        : 'bg-canvas-surface border-white/10 hover:border-emerald-500/30 hover:bg-white/10'
                                                }`}>
                                                    <div>
                                                        <div className={`font-medium ${activity.isSuggested ? 'text-text-secondary' : 'text-white'}`}>
                                                            {activity.title} {activity.isSuggested && <span className="text-[10px] opacity-60 ml-2 font-normal border border-white/10 px-1 rounded">SUGGESTED</span>}
                                                        </div>
                                                        <div className="text-xs text-text-tertiary mt-0.5">
                                                            {activity.duration}
                                                        </div>
                                                    </div>
                                                    {activity.price > 0 && (
                                                        <div className="text-sm font-semibold text-emerald-400 ml-4">
                                                            {formatCurrency(activity.price)}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="relative">
                                             <div className="absolute top-1/2 -left-[34px] w-6 h-0.5 bg-emerald-500/30" />
                                             <div className="text-sm text-text-tertiary italic p-3">Free time to explore</div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
}

