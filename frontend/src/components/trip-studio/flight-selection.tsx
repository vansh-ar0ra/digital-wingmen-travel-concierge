/**
 * Flight Selection Panel Component
 * Displays flight search results from flight_search_agent with seat selection
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import {
    Airplane,
    Clock,
    CurrencyDollar,
    CaretRight,
    Armchair,
    Check,
    Warning,
} from '@phosphor-icons/react';
import { motion, AnimatePresence } from 'framer-motion';

export interface FlightData {
    id: string;
    airline: string;
    airlineLogo?: string;
    flightNumber: string;
    departureTime: string;
    arrivalTime: string;
    departureAirport: string;
    arrivalAirport: string;
    duration: string;
    price: number;
    stops: number;
    cabinClass: string;
}

export interface SeatData {
    id: string;
    seatNumber: string;
    type: 'window' | 'middle' | 'aisle';
    available: boolean;
    price?: number;
}

interface FlightCardProps {
    flight: FlightData;
    isSelected?: boolean;
    onSelect?: (flight: FlightData) => void;
}

export function FlightCard({ flight, isSelected = false, onSelect }: FlightCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{ scale: 1.01 }}
            onClick={() => onSelect?.(flight)}
            className={cn(
                "relative p-4 rounded-xl cursor-pointer transition-all duration-200",
                "border-2",
                isSelected
                    ? "border-brand-indigo bg-brand-indigo/10"
                    : "border-white/10 bg-canvas-elevated hover:border-white/20"
            )}
        >
            <div className="flex items-center gap-4">
                {/* Airline & Flight Info - Fixed Width */}
                <div className="flex items-center gap-3 w-40 flex-shrink-0">
                    <div className="h-10 w-10 rounded-lg bg-canvas-surface flex items-center justify-center flex-shrink-0">
                        <Airplane className="h-5 w-5 text-brand-indigo" weight="fill" />
                    </div>
                    <div className="min-w-0">
                        <div className="font-medium text-text-primary truncate">{flight.airline}</div>
                        <div className="text-xs text-text-tertiary">{flight.flightNumber}</div>
                    </div>
                </div>

                {/* Route & Time - Centered in remaining space */}
                <div className="flex-1 flex items-center justify-center gap-4">
                    <div className="text-center w-20">
                        <div className="text-lg font-semibold text-text-primary">{flight.departureTime}</div>
                        <div className="text-xs text-text-secondary">{flight.departureAirport}</div>
                    </div>

                    <div className="flex flex-col items-center w-28">
                        <div className="text-xs text-text-tertiary mb-1">{flight.duration}</div>
                        <div className="relative w-full h-px bg-white/20">
                            <Airplane className="absolute left-1/2 -translate-x-1/2 -top-2 h-4 w-4 text-brand-indigo rotate-90" weight="fill" />
                        </div>
                        <div className="text-xs text-text-tertiary mt-1">
                            {flight.stops === 0 ? 'Direct' : `${flight.stops} stop${flight.stops > 1 ? 's' : ''}`}
                        </div>
                    </div>

                    <div className="text-center w-20">
                        <div className="text-lg font-semibold text-text-primary">{flight.arrivalTime}</div>
                        <div className="text-xs text-text-secondary">{flight.arrivalAirport}</div>
                    </div>
                </div>

                {/* Price - Fixed Width */}
                <div className="text-right w-24 flex-shrink-0 flex flex-col gap-1.5">
                    <div className="text-xl font-bold text-brand-indigo">${flight.price.toLocaleString('en-US')}</div>
                    <div className="text-xs text-text-tertiary">{flight.cabinClass}</div>
                </div>

                {/* Selection Indicator */}
                {isSelected && (
                    <div className="absolute -right-1 -top-1 h-6 w-6 rounded-full bg-brand-indigo flex items-center justify-center">
                        <Check className="h-4 w-4 text-white" weight="bold" />
                    </div>
                )}
            </div>
        </motion.div>
    );
}

/**
 * Seat Selection Grid
 */
interface SeatGridProps {
    seats: SeatData[];
    selectedSeatId?: string;
    onSelectSeat?: (seat: SeatData) => void;
}

export function SeatGrid({ seats, selectedSeatId, onSelectSeat }: SeatGridProps) {
    // Group seats by row (assuming format like "12A", "12B", etc.)
    const seatsByRow = seats.reduce((acc, seat) => {
        const row = seat.seatNumber.match(/\d+/)?.[0] || '0';
        if (!acc[row]) acc[row] = [];
        acc[row].push(seat);
        return acc;
    }, {} as Record<string, SeatData[]>);

    return (
        <div className="p-4 rounded-xl bg-canvas-elevated border border-white/10">
            <div className="flex items-center gap-2 mb-4">
                <Armchair className="h-5 w-5 text-brand-indigo" weight="fill" />
                <h3 className="font-semibold text-text-primary">Select Your Seat</h3>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 mb-4 text-xs">
                <div className="flex items-center gap-1.5">
                    <div className="h-4 w-4 rounded bg-canvas-surface border border-white/20" />
                    <span className="text-text-secondary">Available</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="h-4 w-4 rounded bg-brand-indigo" />
                    <span className="text-text-secondary">Selected</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="h-4 w-4 rounded bg-white/10" />
                    <span className="text-text-secondary">Unavailable</span>
                </div>
            </div>

            {/* Seat Grid */}
            <div className="space-y-2">
                {Object.entries(seatsByRow).map(([row, rowSeats]) => (
                    <div key={row} className="flex items-center justify-center gap-2">
                        <span className="w-6 text-xs text-text-tertiary text-right">{row}</span>
                        <div className="flex gap-1">
                            {rowSeats.slice(0, 3).map((seat) => (
                                <button
                                    key={seat.id}
                                    disabled={!seat.available}
                                    onClick={() => seat.available && onSelectSeat?.(seat)}
                                    className={cn(
                                        "h-8 w-8 rounded text-xs font-medium transition-all",
                                        !seat.available && "bg-white/10 text-text-tertiary cursor-not-allowed",
                                        seat.available && seat.id !== selectedSeatId && "bg-canvas-surface border border-white/20 text-text-primary hover:border-brand-indigo",
                                        seat.id === selectedSeatId && "bg-brand-indigo text-white"
                                    )}
                                >
                                    {seat.seatNumber.replace(/\d+/, '')}
                                </button>
                            ))}
                        </div>
                        <div className="w-4" /> {/* Aisle */}
                        <div className="flex gap-1">
                            {rowSeats.slice(3).map((seat) => (
                                <button
                                    key={seat.id}
                                    disabled={!seat.available}
                                    onClick={() => seat.available && onSelectSeat?.(seat)}
                                    className={cn(
                                        "h-8 w-8 rounded text-xs font-medium transition-all",
                                        !seat.available && "bg-white/10 text-text-tertiary cursor-not-allowed",
                                        seat.available && seat.id !== selectedSeatId && "bg-canvas-surface border border-white/20 text-text-primary hover:border-brand-indigo",
                                        seat.id === selectedSeatId && "bg-brand-indigo text-white"
                                    )}
                                >
                                    {seat.seatNumber.replace(/\d+/, '')}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

/**
 * Flight Selection Panel - combines flight list with seat selection
 */
interface FlightSelectionPanelProps {
    flights: FlightData[];
    seats?: SeatData[];
    selectedFlightId?: string;
    selectedSeatId?: string;
    onSelectFlight?: (flight: FlightData) => void;
    onSelectSeat?: (seat: SeatData) => void;
    isLoading?: boolean;
    className?: string;
}

export function FlightSelectionPanel({
    flights,
    seats,
    selectedFlightId,
    selectedSeatId,
    onSelectFlight,
    onSelectSeat,
    isLoading = false,
    className,
}: FlightSelectionPanelProps) {
    return (
        <div className={cn("space-y-4", className)}>
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Airplane className="h-5 w-5 text-brand-indigo" weight="fill" />
                    <h2 className="text-lg font-semibold text-text-primary">Select Flight</h2>
                </div>
                {flights?.length > 0 && (
                    <span className="text-sm text-text-secondary">{flights.length} options</span>
                )}
            </div>

            {/* Loading State */}
            {isLoading && (
                <div className="flex items-center justify-center py-8">
                    <div className="flex items-center gap-2 text-text-secondary">
                        <Airplane className="h-5 w-5 animate-pulse" />
                        <span>Searching flights...</span>
                    </div>
                </div>
            )}

            {/* Flight List */}
            {!isLoading && (
                <div className="space-y-3">
                    {flights?.map((flight, index) => (
                        <motion.div
                            key={flight.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{
                                duration: 0.2,
                                delay: index * 0.03,
                                ease: "easeOut"
                            }}
                        >
                            <FlightCard
                                flight={flight}
                                isSelected={flight.id === selectedFlightId}
                                onSelect={onSelectFlight}
                            />
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Seat Selection (shown when flight is selected) */}
            {selectedFlightId && seats && seats.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    transition={{ duration: 0.3 }}
                >
                    <SeatGrid
                        seats={seats}
                        selectedSeatId={selectedSeatId}
                        onSelectSeat={onSelectSeat}
                    />
                </motion.div>
            )}
        </div>
    );
}
