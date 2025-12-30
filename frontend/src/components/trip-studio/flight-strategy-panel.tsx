"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
    Calendar,
    ArrowRight,
    Sparkle,
} from "@phosphor-icons/react";

export type DateFlexibility = "fixed" | "flexible";

interface FlightStrategyPanelProps {
    flexibility: DateFlexibility | null;
    onFlexibilityChange: (flexibility: DateFlexibility) => void;
    onComplete: () => void;
    onManualOverride: () => void;
    tripData?: {
        startDate?: string;
        endDate?: string;
    };
}

export function FlightStrategyPanel({
    flexibility,
    onFlexibilityChange,
    onComplete,
    onManualOverride,
    tripData,
}: FlightStrategyPanelProps) {
    const handleFlexibilitySelect = (selected: DateFlexibility) => {
        onFlexibilityChange(selected);
        if (selected === "fixed") {
            // For fixed dates, complete immediately
            setTimeout(() => onComplete(), 300);
        }
        // For flexible, the DualGraphScheduler will be shown
    };

    // Format dates for display
    const formatDate = (dateStr?: string) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    };

    const hasCurrentDates = tripData?.startDate || tripData?.endDate;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="p-6 space-y-6"
        >
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-xl bg-magic-gradient flex items-center justify-center">
                    <Sparkle className="h-5 w-5 text-white" weight="fill" />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-white">Trip Preferences</h2>
                    <p className="text-sm text-text-secondary">
                        Help me find the best flight options for you
                    </p>
                </div>
            </div>

            {/* Current Dates Display */}
            {hasCurrentDates && (
                <div className="rounded-xl border border-white/10 bg-canvas-surface p-4">
                    <div className="flex items-center gap-4 text-sm">
                        {tripData?.startDate && (
                            <div className="flex items-center gap-2">
                                <span className="text-text-tertiary">Departure:</span>
                                <span className="text-white font-medium">{formatDate(tripData.startDate)}</span>
                            </div>
                        )}
                        {tripData?.startDate && tripData?.endDate && (
                            <span className="text-text-tertiary">→</span>
                        )}
                        {tripData?.endDate && (
                            <div className="flex items-center gap-2">
                                <span className="text-text-tertiary">Return:</span>
                                <span className="text-white font-medium">{formatDate(tripData.endDate)}</span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Date Flexibility Toggle */}
            <div className="rounded-xl border border-white/10 bg-canvas-elevated p-5">
                <div className="flex items-center gap-2 mb-4">
                    <Calendar className="h-5 w-5 text-brand-indigo" weight="fill" />
                    <h3 className="font-semibold text-white">Date Flexibility</h3>
                </div>

                {/* Segmented Control */}
                <div className="flex gap-3">
                    <button
                        onClick={() => handleFlexibilitySelect("fixed")}
                        className={cn(
                            "flex-1 px-4 py-4 rounded-xl border-2 transition-all text-left",
                            flexibility === "fixed"
                                ? "bg-brand-indigo/20 border-brand-indigo"
                                : "border-white/10 hover:border-white/20 bg-canvas-surface"
                        )}
                    >
                        <div className="font-medium text-white mb-1">Fixed Dates</div>
                        <div className="text-xs text-text-secondary">
                            I have a reservation or event
                        </div>
                    </button>
                    <button
                        onClick={() => handleFlexibilitySelect("flexible")}
                        className={cn(
                            "flex-1 px-4 py-4 rounded-xl border-2 transition-all text-left",
                            flexibility === "flexible"
                                ? "bg-emerald-500/20 border-emerald-500"
                                : "border-white/10 hover:border-white/20 bg-canvas-surface"
                        )}
                    >
                        <div className="font-medium text-white mb-1 flex items-center gap-2">
                            +/- 3 Days Flexible
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/30 text-emerald-300 text-[10px] font-bold">
                                SAVE
                            </span>
                        </div>
                        <div className="text-xs text-text-secondary">
                            Find better fares nearby
                        </div>
                    </button>
                </div>
            </div>

            {/* Manual Override Link */}
            <div className="text-center">
                <button
                    onClick={onManualOverride}
                    className="text-sm text-text-secondary hover:text-brand-indigo transition-colors inline-flex items-center gap-1"
                >
                    Skip strategy selection
                    <ArrowRight className="h-3 w-3" />
                </button>
            </div>
        </motion.div>
    );
}
