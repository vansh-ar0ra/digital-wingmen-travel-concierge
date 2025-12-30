/**
 * Dynamic Transit Guide
 * Renders day_of_agent transit_coordination output with turn-by-turn directions
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MapPin,
    NavigationArrow,
    PersonSimpleWalk,
    Car,
    Train,
    Bus,
    Taxi,
    Clock,
    ArrowRight,
    Lightning,
    Warning,
    CheckCircle,
    ArrowsClockwise,
    Compass,
    Path,
} from '@phosphor-icons/react';

// Transit Types
export type TransitMode = 'walk' | 'drive' | 'train' | 'bus' | 'taxi';

export interface TransitStep {
    id: string;
    mode: TransitMode;
    instruction: string;
    duration: string;
    distance?: string;
    details?: string;
    departureTime?: string;
    arrivalTime?: string;
    platform?: string;
    line?: string;
    fare?: string;
    status?: 'normal' | 'delay' | 'disruption';
}

export interface TransitRoute {
    id: string;
    from: string;
    to: string;
    totalDuration: string;
    totalDistance?: string;
    totalFare?: string;
    departureTime: string;
    arrivalTime: string;
    steps: TransitStep[];
    isRecommended?: boolean;
    status?: 'on_time' | 'delayed' | 'disrupted';
    statusMessage?: string;
}

// Mode Configuration
const modeConfig: Record<TransitMode, {
    icon: React.ElementType;
    label: string;
    color: string;
    bg: string;
}> = {
    walk: { icon: PersonSimpleWalk, label: 'Walk', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    drive: { icon: Car, label: 'Drive', color: 'text-blue-400', bg: 'bg-blue-500/10' },
    train: { icon: Train, label: 'Train', color: 'text-purple-400', bg: 'bg-purple-500/10' },
    bus: { icon: Bus, label: 'Bus', color: 'text-orange-400', bg: 'bg-orange-500/10' },
    taxi: { icon: Taxi, label: 'Taxi', color: 'text-amber-400', bg: 'bg-amber-500/10' },
};

/**
 * Transit Step Card
 */
function TransitStepCard({ step, isFirst, isLast }: { step: TransitStep; isFirst: boolean; isLast: boolean }) {
    const config = modeConfig[step.mode];
    const Icon = config.icon;

    return (
        <div className="relative flex gap-4">
            {/* Timeline */}
            <div className="flex flex-col items-center">
                <div className={cn(
                    "h-10 w-10 rounded-full flex items-center justify-center z-10",
                    config.bg,
                    step.status === 'delay' && "ring-2 ring-amber-500/50",
                    step.status === 'disruption' && "ring-2 ring-red-500/50"
                )}>
                    <Icon className={cn("h-5 w-5", config.color)} weight="fill" />
                </div>
                {!isLast && (
                    <div className="w-0.5 flex-1 bg-white/10 my-2" />
                )}
            </div>

            {/* Content */}
            <div className={cn("flex-1 pb-6", isLast && "pb-0")}>
                <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-text-primary">{step.instruction}</span>
                    {step.line && (
                        <span className={cn("px-2 py-0.5 rounded-full text-xs font-medium", config.bg, config.color)}>
                            {step.line}
                        </span>
                    )}
                </div>

                <div className="flex items-center gap-3 text-sm text-text-secondary">
                    <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {step.duration}
                    </span>
                    {step.distance && (
                        <span>{step.distance}</span>
                    )}
                    {step.fare && (
                        <span className="text-emerald-400">{step.fare}</span>
                    )}
                </div>

                {/* Platform/Details */}
                {(step.platform || step.details) && (
                    <p className="text-xs text-text-tertiary mt-1">
                        {step.platform && `Platform ${step.platform}`}
                        {step.platform && step.details && ' • '}
                        {step.details}
                    </p>
                )}

                {/* Status Alert */}
                {step.status && step.status !== 'normal' && (
                    <div className={cn(
                        "flex items-center gap-1.5 mt-2 text-xs",
                        step.status === 'delay' && "text-amber-400",
                        step.status === 'disruption' && "text-red-400"
                    )}>
                        <Warning className="h-3.5 w-3.5" weight="fill" />
                        {step.status === 'delay' ? 'Minor delays reported' : 'Service disruption'}
                    </div>
                )}

                {/* Times */}
                {step.departureTime && step.arrivalTime && (
                    <div className="flex items-center gap-2 mt-2 text-xs font-mono text-text-secondary">
                        <span>{step.departureTime}</span>
                        <ArrowRight className="h-3 w-3" />
                        <span>{step.arrivalTime}</span>
                    </div>
                )}
            </div>
        </div>
    );
}

/**
 * Dynamic Transit Display
 */
interface DynamicTransitProps {
    route: TransitRoute;
    isLoading?: boolean;
    onRefresh?: () => void;
    className?: string;
}

export function DynamicTransit({
    route,
    isLoading = false,
    onRefresh,
    className,
}: DynamicTransitProps) {
    return (
        <div className={cn(
            "rounded-xl bg-canvas-elevated border overflow-hidden",
            route.status === 'on_time' && "border-emerald-500/30",
            route.status === 'delayed' && "border-amber-500/30",
            route.status === 'disrupted' && "border-red-500/30",
            !route.status && "border-white/10",
            className
        )}>
            {/* Header */}
            <div className="p-4 border-b border-white/5 bg-gradient-to-r from-brand-indigo/10 to-transparent">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <NavigationArrow className="h-5 w-5 text-brand-indigo" weight="fill" />
                        <h3 className="font-semibold text-text-primary">Transit Guide</h3>
                        {route.isRecommended && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-medium">
                                Recommended
                            </span>
                        )}
                    </div>
                    {onRefresh && (
                        <button
                            onClick={onRefresh}
                            disabled={isLoading}
                            className="text-text-secondary hover:text-text-primary transition-colors"
                        >
                            <ArrowsClockwise className={cn("h-4 w-4", isLoading && "animate-spin")} />
                        </button>
                    )}
                </div>

                {/* Route Summary */}
                <div className="flex items-center gap-3">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 text-sm">
                            <MapPin className="h-4 w-4 text-emerald-400" weight="fill" />
                            <span className="text-text-primary">{route.from}</span>
                        </div>
                    </div>
                    <div className="flex flex-col items-center px-4">
                        <Path className="h-5 w-5 text-text-tertiary" />
                        <span className="text-xs text-text-tertiary mt-1">{route.totalDuration}</span>
                    </div>
                    <div className="flex-1 text-right">
                        <div className="flex items-center justify-end gap-2 text-sm">
                            <span className="text-text-primary">{route.to}</span>
                            <MapPin className="h-4 w-4 text-brand-indigo" weight="fill" />
                        </div>
                    </div>
                </div>

                {/* Status Banner */}
                {route.status && route.statusMessage && (
                    <div className={cn(
                        "flex items-center gap-2 mt-3 px-3 py-2 rounded-lg text-sm",
                        route.status === 'on_time' && "bg-emerald-500/10 text-emerald-400",
                        route.status === 'delayed' && "bg-amber-500/10 text-amber-400",
                        route.status === 'disrupted' && "bg-red-500/10 text-red-400"
                    )}>
                        {route.status === 'on_time' && <CheckCircle className="h-4 w-4" weight="fill" />}
                        {route.status === 'delayed' && <Warning className="h-4 w-4" weight="fill" />}
                        {route.status === 'disrupted' && <Lightning className="h-4 w-4" weight="fill" />}
                        {route.statusMessage}
                    </div>
                )}

                {/* Quick Stats */}
                <div className="flex items-center gap-4 mt-3 text-xs text-text-secondary">
                    <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        Depart {route.departureTime} → Arrive {route.arrivalTime}
                    </span>
                    {route.totalFare && (
                        <span className="text-emerald-400">~{route.totalFare}</span>
                    )}
                </div>
            </div>

            {/* Steps */}
            <div className="p-4">
                {route.steps.map((step, index) => (
                    <TransitStepCard
                        key={step.id}
                        step={step}
                        isFirst={index === 0}
                        isLast={index === route.steps.length - 1}
                    />
                ))}
            </div>

            {/* Footer */}
            <div className="px-4 py-3 border-t border-white/5 text-xs text-text-tertiary text-center">
                Powered by day_of_agent • Updates in real-time
            </div>
        </div>
    );
}

/**
 * Mock transit route from day_of_agent
 */
export const mockTransitRoute: TransitRoute = {
    id: 'route-1',
    from: 'Park Hyatt Tokyo',
    to: 'Senso-ji Temple',
    totalDuration: '45 min',
    totalDistance: '12 km',
    totalFare: '¥580',
    departureTime: '09:15',
    arrivalTime: '10:00',
    isRecommended: true,
    status: 'on_time',
    statusMessage: 'All services running normally',
    steps: [
        {
            id: 's1',
            mode: 'walk',
            instruction: 'Walk to Shinjuku Station',
            duration: '8 min',
            distance: '650m',
            status: 'normal',
        },
        {
            id: 's2',
            mode: 'train',
            instruction: 'Take JR Yamanote Line to Ueno',
            duration: '22 min',
            line: 'Yamanote',
            platform: '15',
            fare: '¥200',
            departureTime: '09:25',
            arrivalTime: '09:47',
            status: 'normal',
        },
        {
            id: 's3',
            mode: 'train',
            instruction: 'Transfer to Tokyo Metro Ginza Line',
            duration: '5 min',
            line: 'Ginza',
            platform: '2',
            fare: '¥180',
            departureTime: '09:50',
            arrivalTime: '09:55',
            status: 'delay',
        },
        {
            id: 's4',
            mode: 'walk',
            instruction: 'Walk to Senso-ji Temple',
            duration: '5 min',
            distance: '400m',
            details: 'Enter through Kaminarimon Gate',
            status: 'normal',
        },
    ],
};
