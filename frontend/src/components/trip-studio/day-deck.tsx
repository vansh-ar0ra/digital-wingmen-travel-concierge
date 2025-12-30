"use client";

/**
 * Day Deck - Horizontal deck of day cards for navigation
 * Shows all 7 days with visual indicators for current selection
 */

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
    Airplane,
    MapPin,
    Bed,
    CaretLeft,
    CaretRight,
} from "@phosphor-icons/react";
import { DAY_CONFIGS, formatDateDisplay } from "@/data/itinerary-mock-data";

interface DayDeckProps {
    currentDayIndex: number;
    onDaySelect: (index: number) => void;
}

export function DayDeck({ currentDayIndex, onDaySelect }: DayDeckProps) {
    const scrollRef = React.useRef<HTMLDivElement>(null);

    // Auto-scroll to keep current day visible
    React.useEffect(() => {
        if (scrollRef.current) {
            const container = scrollRef.current;
            const selectedCard = container.children[currentDayIndex] as HTMLElement;
            if (selectedCard) {
                const containerRect = container.getBoundingClientRect();
                const cardRect = selectedCard.getBoundingClientRect();

                if (cardRect.left < containerRect.left || cardRect.right > containerRect.right) {
                    selectedCard.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
                }
            }
        }
    }, [currentDayIndex]);

    const handlePrev = () => {
        if (currentDayIndex > 0) {
            onDaySelect(currentDayIndex - 1);
        }
    };

    const handleNext = () => {
        if (currentDayIndex < DAY_CONFIGS.length - 1) {
            onDaySelect(currentDayIndex + 1);
        }
    };

    return (
        <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-canvas-base">
            {/* Prev Button */}
            <button
                type="button"
                onClick={handlePrev}
                disabled={currentDayIndex === 0}
                className={cn(
                    "flex-none p-2 rounded-lg transition-colors",
                    currentDayIndex === 0
                        ? "text-text-tertiary cursor-not-allowed"
                        : "text-text-secondary hover:bg-white/5 hover:text-white"
                )}
            >
                <CaretLeft className="h-5 w-5" weight="bold" />
            </button>

            {/* Day Cards Container */}
            <div
                ref={scrollRef}
                className="flex-1 flex gap-2 overflow-x-auto scrollbar-hide"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                {DAY_CONFIGS.map((day, index) => {
                    const isSelected = index === currentDayIndex;
                    const hasFlightArrival = index === 0;
                    const hasFlightDeparture = index === DAY_CONFIGS.length - 1;

                    return (
                        <motion.button
                            key={day.dayId}
                            type="button"
                            onClick={() => onDaySelect(index)}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className={cn(
                                "flex-none w-[140px] p-3 rounded-xl text-left transition-all",
                                "border-2",
                                isSelected
                                    ? "border-brand-indigo bg-brand-indigo/10"
                                    : "border-white/10 bg-canvas-surface hover:border-white/20"
                            )}
                        >
                            {/* Day Number & Date */}
                            <div className="flex items-center justify-between mb-1">
                                <span className={cn(
                                    "text-sm font-bold",
                                    isSelected ? "text-brand-indigo" : "text-text-primary"
                                )}>
                                    Day {index + 1}
                                </span>
                                {hasFlightArrival && <Airplane className="h-4 w-4 text-blue-400 -rotate-45" />}
                                {hasFlightDeparture && <Airplane className="h-4 w-4 text-blue-400 rotate-45" />}
                            </div>

                            <div className="text-xs text-text-tertiary mb-2">
                                {formatDateDisplay(day.date)}
                            </div>

                            {/* Primary Location */}
                            <div className="flex items-center gap-1.5">
                                <MapPin className="h-3 w-3 text-text-tertiary flex-none" />
                                <span className="text-xs text-text-secondary truncate">
                                    {day.primaryLocation}
                                </span>
                            </div>

                            {/* Accommodation Indicator */}
                            {day.accommodation.name !== "N/A - Departure Day" && (
                                <div className="flex items-center gap-1.5 mt-1">
                                    <Bed className="h-3 w-3 text-text-tertiary flex-none" />
                                    <span className="text-xs text-text-tertiary truncate">
                                        {day.accommodation.name.split(' ').slice(0, 2).join(' ')}
                                    </span>
                                </div>
                            )}
                        </motion.button>
                    );
                })}
            </div>

            {/* Next Button */}
            <button
                type="button"
                onClick={handleNext}
                disabled={currentDayIndex === DAY_CONFIGS.length - 1}
                className={cn(
                    "flex-none p-2 rounded-lg transition-colors",
                    currentDayIndex === DAY_CONFIGS.length - 1
                        ? "text-text-tertiary cursor-not-allowed"
                        : "text-text-secondary hover:bg-white/5 hover:text-white"
                )}
            >
                <CaretRight className="h-5 w-5" weight="bold" />
            </button>
        </div>
    );
}
