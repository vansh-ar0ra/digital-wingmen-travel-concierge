"use client";

/**
 * Trip Summary Calendar Overlay
 * Shows all bookings (flights, hotels, activities) on a calendar view
 */

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    X,
    Calendar,
    Airplane,
    Bed,
    MapPin,
    Clock,
    Users,
    ArrowRight,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { FlightData } from "./flight-selection";
import { HotelData, RoomData } from "./hotel-selection";

interface Activity {
    id: string;
    title: string;
    description: string;
    duration: string;
    price: number;
    image: string;
    category: string;
}

interface TripSummaryData {
    destination: string;
    country?: string;
    emoji?: string;
    startDate: string;
    endDate: string;
    travelers: number;
    flight?: FlightData;
    hotel?: HotelData;
    room?: RoomData;
    activities: Record<number, Activity>;
    totalPrice: number;
    bookingReference?: string;
}

interface TripCalendarOverlayProps {
    isOpen: boolean;
    onClose: () => void;
    tripData: TripSummaryData;
}

export function TripCalendarOverlay({ isOpen, onClose, tripData }: TripCalendarOverlayProps) {
    const { destination, startDate, endDate, travelers, flight, hotel, room, activities, totalPrice, bookingReference } = tripData;

    // Calculate days array
    const days = React.useMemo(() => {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const dayCount = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

        return Array.from({ length: dayCount }, (_, i) => {
            const date = new Date(start);
            date.setDate(start.getDate() + i);
            return {
                date,
                dayNumber: i + 1,
                formatted: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
                isFirst: i === 0,
                isLast: i === dayCount - 1,
                activity: activities[i + 1],
            };
        });
    }, [startDate, endDate, activities]);

    const formatTime = (time: string) => {
        const [hours] = time.split(':');
        const h = parseInt(hours);
        return `${h > 12 ? h - 12 : h}:${time.split(':')[1]} ${h >= 12 ? 'PM' : 'AM'}`;
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-canvas-base/80 backdrop-blur-sm p-4"
                >
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        className="relative w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl border border-white/10 bg-canvas-elevated"
                    >
                        {/* Header */}
                        <div className="sticky top-0 z-10 flex items-center justify-between p-4 lg:p-6 border-b border-white/5 bg-canvas-elevated">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-xl bg-brand-indigo/20 flex items-center justify-center">
                                    <Calendar className="h-5 w-5 text-brand-indigo" weight="fill" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white">
                                        {tripData.emoji} {destination} Trip
                                    </h2>
                                    <p className="text-sm text-text-secondary">
                                        {days[0]?.formatted} - {days[days.length - 1]?.formatted} • {travelers} travelers
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 rounded-lg hover:bg-white/5 text-text-secondary hover:text-white transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Booking Reference */}
                        {bookingReference && (
                            <div className="px-4 lg:px-6 py-3 bg-emerald-500/10 border-b border-emerald-500/20">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-emerald-400">Booking Reference</span>
                                    <span className="font-mono font-bold text-emerald-400">{bookingReference}</span>
                                </div>
                            </div>
                        )}

                        {/* Scrollable Content */}
                        <div className="overflow-y-auto max-h-[calc(90vh-180px)] p-4 lg:p-6">
                            {/* Flight Card */}
                            {flight && (
                                <div className="mb-6 p-4 rounded-xl border border-white/10 bg-canvas-surface">
                                    <div className="flex items-center gap-2 mb-3">
                                        <Airplane className="h-5 w-5 text-sky-400" weight="fill" />
                                        <span className="font-semibold text-white">Outbound Flight</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-lg font-bold text-white">{flight.airline}</div>
                                            <div className="text-sm text-text-secondary">{flight.flightNumber}</div>
                                        </div>
                                        <div className="flex items-center gap-4 text-center">
                                            <div>
                                                <div className="text-lg font-bold text-white">{formatTime(flight.departureTime)}</div>
                                                <div className="text-sm text-text-secondary">{flight.departureAirport}</div>
                                            </div>
                                            <div className="flex flex-col items-center">
                                                <div className="text-xs text-text-tertiary">{flight.duration}</div>
                                                <div className="flex items-center gap-1">
                                                    <div className="w-8 h-px bg-white/20" />
                                                    <ArrowRight className="h-3 w-3 text-text-tertiary" />
                                                    <div className="w-8 h-px bg-white/20" />
                                                </div>
                                                <div className="text-xs text-text-tertiary">{flight.stops === 0 ? 'Direct' : `${flight.stops} stop`}</div>
                                            </div>
                                            <div>
                                                <div className="text-lg font-bold text-white">{formatTime(flight.arrivalTime)}</div>
                                                <div className="text-sm text-text-secondary">{flight.arrivalAirport}</div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-lg font-bold text-emerald-400">${flight.price}</div>
                                            <div className="text-xs text-text-tertiary">per person</div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Hotel Card */}
                            {hotel && (
                                <div className="mb-6 p-4 rounded-xl border border-white/10 bg-canvas-surface">
                                    <div className="flex items-center gap-2 mb-3">
                                        <Bed className="h-5 w-5 text-amber-400" weight="fill" />
                                        <span className="font-semibold text-white">Accommodation</span>
                                        <span className="text-xs text-text-tertiary">• {days.length - 1} nights</span>
                                    </div>
                                    <div className="flex items-start gap-4">
                                        {hotel.image && (
                                            <img
                                                src={hotel.image}
                                                alt={hotel.name}
                                                className="h-20 w-28 rounded-lg object-cover"
                                            />
                                        )}
                                        <div className="flex-1">
                                            <div className="text-lg font-bold text-white">{hotel.name}</div>
                                            <div className="text-sm text-text-secondary mb-1">{room?.name || 'Standard Room'}</div>
                                            <div className="text-xs text-text-tertiary">{hotel.address}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-lg font-bold text-emerald-400">
                                                ${(room?.pricePerNight || hotel.pricePerNight) * (days.length - 1)}
                                            </div>
                                            <div className="text-xs text-text-tertiary">total</div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Day-by-Day Itinerary */}
                            <div className="mb-6">
                                <div className="flex items-center gap-2 mb-4">
                                    <MapPin className="h-5 w-5 text-brand-indigo" weight="fill" />
                                    <span className="font-semibold text-white">Day-by-Day Itinerary</span>
                                </div>

                                <div className="space-y-3">
                                    {days.map((day, index) => (
                                        <div
                                            key={day.dayNumber}
                                            className={cn(
                                                "flex items-start gap-4 p-3 rounded-xl border transition-colors",
                                                day.activity
                                                    ? "border-brand-indigo/30 bg-brand-indigo/5"
                                                    : "border-white/5 bg-canvas-surface"
                                            )}
                                        >
                                            {/* Day Number */}
                                            <div className="flex flex-col items-center">
                                                <div className={cn(
                                                    "h-10 w-10 rounded-full flex items-center justify-center font-bold",
                                                    day.activity ? "bg-brand-indigo text-white" : "bg-canvas-highlight text-text-secondary"
                                                )}>
                                                    {day.dayNumber}
                                                </div>
                                                {index < days.length - 1 && (
                                                    <div className="w-px h-4 bg-white/10 mt-2" />
                                                )}
                                            </div>

                                            {/* Day Content */}
                                            <div className="flex-1 py-1">
                                                <div className="text-sm font-medium text-white mb-1">{day.formatted}</div>
                                                {day.isFirst && (
                                                    <div className="flex items-center gap-1 text-xs text-sky-400 mb-1">
                                                        <Airplane className="h-3 w-3" weight="fill" />
                                                        <span>Arrival Day</span>
                                                    </div>
                                                )}
                                                {day.isLast && (
                                                    <div className="flex items-center gap-1 text-xs text-rose-400 mb-1">
                                                        <Airplane className="h-3 w-3" weight="fill" style={{ transform: 'scaleX(-1)' }} />
                                                        <span>Departure Day</span>
                                                    </div>
                                                )}
                                                {day.activity ? (
                                                    <div className="flex items-start gap-3 mt-2 p-2 rounded-lg bg-canvas-base/50">
                                                        <img
                                                            src={day.activity.image}
                                                            alt={day.activity.title}
                                                            className="h-12 w-12 rounded-lg object-cover"
                                                        />
                                                        <div className="flex-1">
                                                            <div className="text-sm font-medium text-white">{day.activity.title}</div>
                                                            <div className="flex items-center gap-2 text-xs text-text-secondary">
                                                                <Clock className="h-3 w-3" />
                                                                <span>{day.activity.duration}</span>
                                                                <span className="text-emerald-400">${day.activity.price}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="text-xs text-text-tertiary">Free time to explore</div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Footer with Total */}
                        <div className="sticky bottom-0 flex items-center justify-between p-4 lg:p-6 border-t border-white/5 bg-canvas-elevated">
                            <div>
                                <div className="flex items-center gap-2 text-sm text-text-secondary">
                                    <Users className="h-4 w-4" />
                                    <span>{travelers} travelers</span>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-sm text-text-secondary">Total Trip Cost</div>
                                <div className="text-2xl font-bold text-emerald-400">${totalPrice}</div>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
