/**
 * Agent Handoff Indicator
 * Shows which agent is active and the mission progress
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Sparkle,
    Airplane,
    Bed,
    MapPin,
    Compass,
    CreditCard,
    ShieldCheck,
    Suitcase,
    ArrowsClockwise,
    Check,
    DotsThree,
    CaretRight,
} from '@phosphor-icons/react';

// Phase definitions
const phases = [
    { id: 'inspiration', label: 'Discover', icon: Compass, agents: ['place_agent', 'poi_agent'] },
    { id: 'planning', label: 'Plan', icon: MapPin, agents: ['flight_search_agent', 'hotel_search_agent', 'itinerary_agent'] },
    { id: 'booking', label: 'Book', icon: CreditCard, agents: ['booking_agent', 'payment_agent'] },
    { id: 'pre_trip', label: 'Prepare', icon: ShieldCheck, agents: ['pre_trip_agent', 'what_to_pack_agent'] },
    { id: 'in_trip', label: 'Travel', icon: Airplane, agents: ['in_trip_agent', 'trip_monitor_agent', 'day_of_agent'] },
    { id: 'post_trip', label: 'Reflect', icon: Sparkle, agents: ['post_trip_agent'] },
];

// Agent metadata for display
const agentMeta: Record<string, { label: string; description: string }> = {
    root_agent: { label: 'Digital Wingmen', description: 'Routing your request...' },
    inspiration_agent: { label: 'Inspiration', description: 'Finding destinations for you...' },
    place_agent: { label: 'Places', description: 'Discovering destinations...' },
    poi_agent: { label: 'Activities', description: 'Finding things to do...' },
    planning_agent: { label: 'Planning', description: 'Building your itinerary...' },
    flight_search_agent: { label: 'Flights', description: 'Searching flights...' },
    flight_seat_selection_agent: { label: 'Seats', description: 'Finding available seats...' },
    hotel_search_agent: { label: 'Hotels', description: 'Searching accommodations...' },
    hotel_room_selection_agent: { label: 'Rooms', description: 'Finding available rooms...' },
    itinerary_agent: { label: 'Itinerary', description: 'Compiling your trip plan...' },
    booking_agent: { label: 'Booking', description: 'Processing reservation...' },
    confirm_reservation_agent: { label: 'Confirmation', description: 'Confirming your booking...' },
    payment_choice: { label: 'Payment', description: 'Preparing payment options...' },
    payment_agent: { label: 'Payment', description: 'Processing payment...' },
    pre_trip_agent: { label: 'Pre-Trip', description: 'Preparing for your journey...' },
    what_to_pack_agent: { label: 'Packing', description: 'Creating packing list...' },
    in_trip_agent: { label: 'In-Trip', description: 'Assisting your travels...' },
    trip_monitor_agent: { label: 'Monitor', description: 'Checking trip status...' },
    day_of_agent: { label: 'Transit', description: 'Getting directions...' },
    post_trip_agent: { label: 'Feedback', description: 'Learning from your trip...' },
};

interface AgentHandoffIndicatorProps {
    currentAgent?: string;
    currentPhase?: string;
    isProcessing?: boolean;
    completedPhases?: string[];
    className?: string;
}

export function AgentHandoffIndicator({
    currentAgent = 'root_agent',
    currentPhase = 'inspiration',
    isProcessing = false,
    completedPhases = [],
    className,
}: AgentHandoffIndicatorProps) {
    const meta = agentMeta[currentAgent] || { label: 'Processing', description: 'Working on your request...' };
    const currentPhaseIndex = phases.findIndex(p => p.id === currentPhase);

    return (
        <div className={cn("space-y-4", className)}>
            {/* Active Agent Indicator */}
            <AnimatePresence mode="wait">
                {isProcessing && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-brand-indigo/20 to-brand-rose/10 border border-brand-indigo/30"
                    >
                        <div className="h-10 w-10 rounded-full bg-brand-indigo/20 flex items-center justify-center">
                            <ArrowsClockwise className="h-5 w-5 text-brand-indigo animate-spin" weight="bold" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-2">
                                <span className="font-semibold text-text-primary">{meta.label}</span>
                                <span className="px-2 py-0.5 rounded-full bg-brand-indigo/20 text-brand-indigo text-xs font-medium animate-pulse">
                                    Active
                                </span>
                            </div>
                            <p className="text-sm text-text-secondary">{meta.description}</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Phase Progress */}
            <div className="flex items-center gap-1 overflow-x-auto pb-2">
                {phases.map((phase, index) => {
                    const Icon = phase.icon;
                    const isCompleted = completedPhases.includes(phase.id) || index < currentPhaseIndex;
                    const isCurrent = phase.id === currentPhase;
                    const isFuture = index > currentPhaseIndex && !completedPhases.includes(phase.id);

                    return (
                        <React.Fragment key={phase.id}>
                            <motion.div
                                initial={false}
                                animate={{
                                    scale: isCurrent ? 1.05 : 1,
                                }}
                                className={cn(
                                    "flex items-center gap-2 px-3 py-2 rounded-lg transition-all",
                                    isCompleted && "bg-emerald-500/10 text-emerald-400",
                                    isCurrent && "bg-brand-indigo/20 text-brand-indigo ring-2 ring-brand-indigo/50",
                                    isFuture && "bg-canvas-surface text-text-tertiary"
                                )}
                            >
                                {isCompleted ? (
                                    <Check className="h-4 w-4" weight="bold" />
                                ) : isCurrent ? (
                                    <Icon className="h-4 w-4 animate-pulse" weight="fill" />
                                ) : (
                                    <Icon className="h-4 w-4" />
                                )}
                                <span className="text-xs font-medium whitespace-nowrap">{phase.label}</span>
                            </motion.div>
                            {index < phases.length - 1 && (
                                <CaretRight className={cn(
                                    "h-3 w-3 flex-shrink-0",
                                    index < currentPhaseIndex ? "text-emerald-400" : "text-text-tertiary"
                                )} />
                            )}
                        </React.Fragment>
                    );
                })}
            </div>
        </div>
    );
}

/**
 * Compact Agent Badge (for chat header)
 */
interface AgentBadgeCompactProps {
    agentName: string;
    isActive?: boolean;
}

export function AgentBadgeCompact({ agentName, isActive = false }: AgentBadgeCompactProps) {
    const meta = agentMeta[agentName] || { label: agentName.replace(/_/g, ' '), description: '' };

    return (
        <div className={cn(
            "flex items-center gap-1.5 px-2 py-1 rounded-full text-xs transition-all",
            isActive
                ? "bg-brand-indigo/20 text-brand-indigo border border-brand-indigo/30"
                : "bg-canvas-surface text-text-secondary"
        )}>
            {isActive && (
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                    <ArrowsClockwise className="h-3 w-3" weight="bold" />
                </motion.div>
            )}
            <span className="font-medium">{meta.label}</span>
        </div>
    );
}

/**
 * Parallel Search Indicator
 */
interface ParallelSearchIndicatorProps {
    searches: Array<{
        id: string;
        label: string;
        status: 'pending' | 'searching' | 'found' | 'error';
        count?: number;
    }>;
}

export function ParallelSearchIndicator({ searches }: ParallelSearchIndicatorProps) {
    return (
        <div className="flex items-center gap-3 p-3 rounded-lg bg-canvas-surface border border-white/5">
            <ArrowsClockwise className="h-5 w-5 text-brand-indigo animate-spin" weight="bold" />
            <div className="flex-1">
                <div className="text-xs text-text-secondary mb-2">Searching in parallel...</div>
                <div className="flex gap-4">
                    {searches.map((search) => (
                        <div key={search.id} className="flex items-center gap-2">
                            {search.status === 'searching' && (
                                <DotsThree className="h-4 w-4 text-brand-indigo animate-pulse" weight="bold" />
                            )}
                            {search.status === 'found' && (
                                <Check className="h-4 w-4 text-emerald-400" weight="bold" />
                            )}
                            {search.status === 'pending' && (
                                <div className="h-4 w-4 rounded-full bg-white/10" />
                            )}
                            <span className={cn(
                                "text-xs",
                                search.status === 'found' ? "text-emerald-400" : "text-text-secondary"
                            )}>
                                {search.label}
                                {search.count !== undefined && ` (${search.count})`}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
