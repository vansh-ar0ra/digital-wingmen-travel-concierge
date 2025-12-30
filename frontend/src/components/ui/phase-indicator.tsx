"use client";

import * as React from "react";
import {
    Heart,
    MapTrifold,
    CreditCard,
    ShieldCheck,
    Compass,
    Camera,
    Check,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

// Define the 6 phases of the travel journey
const JOURNEY_PHASES = [
    {
        id: 1,
        name: "Vibe Check",
        subtitle: "Inspiration",
        icon: Heart,
        color: "text-pink-400",
        bgGradient: "from-pink-500 to-rose-500",
        borderColor: "border-pink-400",
        shadowColor: "shadow-pink-500/30",
    },
    {
        id: 2,
        name: "Dynamic Canvas",
        subtitle: "Planning",
        icon: MapTrifold,
        color: "text-blue-400",
        bgGradient: "from-blue-500 to-indigo-500",
        borderColor: "border-blue-400",
        shadowColor: "shadow-blue-500/30",
    },
    {
        id: 3,
        name: "Smart Checkout",
        subtitle: "Booking",
        icon: CreditCard,
        color: "text-emerald-400",
        bgGradient: "from-emerald-500 to-teal-500",
        borderColor: "border-emerald-400",
        shadowColor: "shadow-emerald-500/30",
    },
    {
        id: 4,
        name: "Anxiety Killer",
        subtitle: "Pre-Trip",
        icon: ShieldCheck,
        color: "text-amber-400",
        bgGradient: "from-amber-500 to-orange-500",
        borderColor: "border-amber-400",
        shadowColor: "shadow-amber-500/30",
    },
    {
        id: 5,
        name: "Co-Pilot",
        subtitle: "In-Trip",
        icon: Compass,
        color: "text-purple-400",
        bgGradient: "from-purple-500 to-violet-500",
        borderColor: "border-purple-400",
        shadowColor: "shadow-purple-500/30",
    },
    {
        id: 6,
        name: "Memory Loop",
        subtitle: "Post-Trip",
        icon: Camera,
        color: "text-rose-400",
        bgGradient: "from-rose-500 to-pink-500",
        borderColor: "border-rose-400",
        shadowColor: "shadow-rose-500/30",
    },
];

interface PhaseIndicatorProps {
    activePhase?: number;
    completedPhases?: number[];
    className?: string;
    compact?: boolean;
}

export function PhaseIndicator({
    activePhase = 1,
    completedPhases = [],
    className,
    compact = false,
}: PhaseIndicatorProps) {
    return (
        <div className={cn("w-full", className)}>
            <div className="relative">
                {/* Progress Line Background */}
                <div className="absolute top-5 left-8 right-8 h-0.5 bg-white/10 rounded-full" />

                {/* Active Progress Line */}
                <div
                    className="absolute top-5 left-8 h-0.5 bg-gradient-to-r from-pink-500 via-blue-500 to-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${((activePhase - 1) / 5) * 100}%` }}
                />

                {/* Phase Steps */}
                <div className="relative flex items-start justify-between">
                    {JOURNEY_PHASES.map((phase) => {
                        const Icon = phase.icon;
                        const isActive = phase.id === activePhase;
                        const isCompleted = completedPhases.includes(phase.id);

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
                                            ? `bg-gradient-to-br ${phase.bgGradient} ${phase.borderColor} shadow-lg ${phase.shadowColor} scale-110`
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
                                        <div className={cn(
                                            "absolute inset-0 rounded-full animate-ping",
                                            phase.id === 1 ? "bg-pink-500/30" :
                                                phase.id === 2 ? "bg-blue-500/30" :
                                                    phase.id === 3 ? "bg-emerald-500/30" :
                                                        phase.id === 4 ? "bg-amber-500/30" :
                                                            phase.id === 5 ? "bg-purple-500/30" :
                                                                "bg-rose-500/30"
                                        )} />
                                    )}
                                </div>

                                {/* Phase Label */}
                                {!compact && (
                                    <div className="mt-2 text-center max-w-[80px]">
                                        <p
                                            className={cn(
                                                "text-[11px] font-semibold leading-tight transition-colors",
                                                isActive
                                                    ? phase.color
                                                    : isCompleted
                                                        ? "text-emerald-400"
                                                        : "text-text-tertiary group-hover:text-white/70"
                                            )}
                                        >
                                            {phase.name}
                                        </p>
                                        <p
                                            className={cn(
                                                "text-[9px] leading-tight mt-0.5 transition-colors",
                                                isActive
                                                    ? `${phase.color}/70`
                                                    : "text-text-tertiary/60"
                                            )}
                                        >
                                            {phase.subtitle}
                                        </p>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export { JOURNEY_PHASES };
