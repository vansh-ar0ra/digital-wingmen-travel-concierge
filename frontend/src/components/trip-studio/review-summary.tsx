"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Airplane, Bed, Ticket, ForkKnife } from "@phosphor-icons/react";
import type { FlightData } from "./flight-selection";
import type { HotelData, RoomData } from "./hotel-selection";
import { useTripStore, TripEvent } from "@/stores/trip-store";

type Currency = "USD" | "EUR" | "GBP" | string;

export interface HotelLineItem {
    city: string;
    hotel: HotelData;
    room?: RoomData;
    nights: number;
    roomCount?: number;
}

interface ReviewSummaryProps {
    outboundFlight?: FlightData;
    returnFlight?: FlightData;
    travelers?: number;
    hotels?: HotelLineItem[];
    includeActivitiesFromItinerary?: boolean;
    currency?: Currency;
    className?: string;
}

function parsePriceString(price: string | undefined): number {
    if (!price) return 0;
    const numeric = price.replace(/[^0-9.\-]/g, "");
    const val = parseFloat(numeric);
    return isNaN(val) ? 0 : val;
}

function formatCurrency(amount: number, currency: Currency = "USD"): string {
    try {
        return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
    } catch {
        return `$${amount.toFixed(2)}`;
    }
}

export function ReviewSummary({
    outboundFlight,
    returnFlight,
    travelers = 1,
    hotels = [],
    includeActivitiesFromItinerary = true,
    currency = "USD",
    className,
}: ReviewSummaryProps) {
    // Gather activities (and optionally food) from itinerary store
    const itinerary = useTripStore((s) => s.itinerary);

    const allPlannedEvents: TripEvent[] = React.useMemo(() => {
        if (!includeActivitiesFromItinerary) return [];
        return Object.values(itinerary).flat();
    }, [itinerary, includeActivitiesFromItinerary]);

    const activityEvents = allPlannedEvents.filter((e) => e.category === "activity");
    const foodEvents = allPlannedEvents.filter((e) => e.category === "food");

    // Calculations
    const flightSubtotal =
        (outboundFlight ? outboundFlight.price : 0) * travelers +
        (returnFlight ? returnFlight.price : 0) * travelers;

    const hotelSubtotal = hotels.reduce((sum, h) => {
        const perNight = h.room?.pricePerNight ?? h.hotel.pricePerNight;
        const rooms = h.roomCount ?? 1;
        return sum + perNight * h.nights * rooms;
    }, 0);

    const activitiesSubtotal = activityEvents.reduce((sum, ev) => sum + parsePriceString(ev.price), 0);
    const foodSubtotal = foodEvents.reduce((sum, ev) => sum + parsePriceString(ev.price), 0);

    const grandTotal = flightSubtotal + hotelSubtotal + activitiesSubtotal + foodSubtotal;

    return (
        <div className={cn("p-4 rounded-xl bg-canvas-elevated border border-white/10 space-y-4", className)}>
            <h3 className="font-semibold text-text-primary">Review & Total</h3>

            {/* Flights */}
            {(outboundFlight || returnFlight) && (
                <div className="rounded-lg border border-white/10">
                    <div className="px-3 py-2 border-b border-white/10 flex items-center gap-2">
                        <Airplane className="h-4 w-4 text-brand-indigo" weight="fill" />
                        <div className="font-medium text-text-primary">Flights</div>
                    </div>
                    <div className="divide-y divide-white/5">
                        {outboundFlight && (
                            <div className="flex items-center justify-between px-3 py-2">
                                <div className="text-sm">
                                    <div className="text-text-primary">Outbound • {outboundFlight.airline} {outboundFlight.flightNumber}</div>
                                    <div className="text-text-tertiary text-xs">
                                        {outboundFlight.departureAirport} → {outboundFlight.arrivalAirport} • {outboundFlight.cabinClass} • {travelers} traveler{travelers > 1 ? "s" : ""}
                                    </div>
                                </div>
                                <div className="text-sm font-medium text-text-primary">{formatCurrency(outboundFlight.price * travelers, currency)}</div>
                            </div>
                        )}
                        {returnFlight && (
                            <div className="flex items-center justify-between px-3 py-2">
                                <div className="text-sm">
                                    <div className="text-text-primary">Return • {returnFlight.airline} {returnFlight.flightNumber}</div>
                                    <div className="text-text-tertiary text-xs">
                                        {returnFlight.departureAirport} → {returnFlight.arrivalAirport} • {returnFlight.cabinClass} • {travelers} traveler{travelers > 1 ? "s" : ""}
                                    </div>
                                </div>
                                <div className="text-sm font-medium text-text-primary">{formatCurrency(returnFlight.price * travelers, currency)}</div>
                            </div>
                        )}
                        <div className="flex items-center justify-between px-3 py-2 bg-white/5">
                            <div className="text-sm font-medium text-text-primary">Flights Subtotal</div>
                            <div className="text-sm font-semibold text-text-primary">{formatCurrency(flightSubtotal, currency)}</div>
                        </div>
                    </div>
                </div>
            )}

            {/* Hotels by City */}
            {hotels.length > 0 && (
                <div className="rounded-lg border border-white/10">
                    <div className="px-3 py-2 border-b border-white/10 flex items-center gap-2">
                        <Bed className="h-4 w-4 text-brand-indigo" weight="fill" />
                        <div className="font-medium text-text-primary">Hotels</div>
                    </div>
                    <div className="divide-y divide-white/5">
                        {hotels.map((h, idx) => {
                            const perNight = h.room?.pricePerNight ?? h.hotel.pricePerNight;
                            const rooms = h.roomCount ?? 1;
                            const subtotal = perNight * h.nights * rooms;
                            return (
                                <div key={idx} className="flex items-center justify-between px-3 py-2">
                                    <div className="text-sm">
                                        <div className="text-text-primary">{h.city} • {h.hotel.name}</div>
                                        <div className="text-text-tertiary text-xs">{h.room?.name || "Room"} • {h.nights} night{h.nights > 1 ? "s" : ""} • {rooms} room{rooms > 1 ? "s" : ""}</div>
                                    </div>
                                    <div className="text-sm font-medium text-text-primary">{formatCurrency(subtotal, currency)}</div>
                                </div>
                            );
                        })}
                        <div className="flex items-center justify-between px-3 py-2 bg-white/5">
                            <div className="text-sm font-medium text-text-primary">Hotels Subtotal</div>
                            <div className="text-sm font-semibold text-text-primary">{formatCurrency(hotelSubtotal, currency)}</div>
                        </div>
                    </div>
                </div>
            )}

            {/* Activities and Food from Itinerary */}
            {(activityEvents.length > 0 || foodEvents.length > 0) && (
                <div className="rounded-lg border border-white/10">
                    <div className="px-3 py-2 border-b border-white/10 flex items-center gap-2">
                        <Ticket className="h-4 w-4 text-brand-indigo" weight="fill" />
                        <div className="font-medium text-text-primary">Itinerary Add-ons</div>
                    </div>
                    <div className="divide-y divide-white/5">
                        {activityEvents.map((ev) => (
                            <div key={ev.id} className="flex items-center justify-between px-3 py-2">
                                <div className="text-sm">
                                    <div className="text-text-primary">Activity • {ev.title}</div>
                                </div>
                                <div className="text-sm font-medium text-text-primary">{ev.price || formatCurrency(0, currency)}</div>
                            </div>
                        ))}
                        {foodEvents.map((ev) => (
                            <div key={ev.id} className="flex items-center justify-between px-3 py-2">
                                <div className="text-sm">
                                    <div className="text-text-primary flex items-center gap-2"><ForkKnife className="h-3.5 w-3.5 text-text-tertiary" />Dining • {ev.title}</div>
                                </div>
                                <div className="text-sm font-medium text-text-primary">{ev.price || formatCurrency(0, currency)}</div>
                            </div>
                        ))}
                        <div className="flex items-center justify-between px-3 py-2 bg-white/5">
                            <div className="text-sm font-medium text-text-primary">Activities Subtotal</div>
                            <div className="text-sm font-semibold text-text-primary">{formatCurrency(activitiesSubtotal + foodSubtotal, currency)}</div>
                        </div>
                    </div>
                </div>
            )}

            {/* Grand Total */}
            <div className="flex items-center justify-between pt-2">
                <div className="font-semibold text-text-primary">Total</div>
                <div className="text-xl font-bold text-brand-indigo">{formatCurrency(grandTotal, currency)}</div>
            </div>
        </div>
    );
}
