/**
 * Phase Navigator
 * Manual phase switching for demo exploration and debugging
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useSessionStore } from '@/stores/session-store';
import { TripPhase } from '@/lib/api-client';
import {
    Sparkle,
    Airplane,
    Ticket,
    CheckSquare,
    MapTrifold,
    Star,
    CaretRight,
    Bug,
    Eye,
} from '@phosphor-icons/react';

// Phase Configuration
const phaseConfig: Record<TripPhase, {
    icon: React.ElementType;
    label: string;
    shortLabel: string;
    description: string;
    color: string;
}> = {
    'pre-booking': {
        icon: Sparkle,
        label: 'Discovery & Planning',
        shortLabel: 'Discover',
        description: 'Explore destinations, flights, and hotels',
        color: 'text-blue-400',
    },
    'pre-trip': {
        icon: CheckSquare,
        label: 'Trip Preparation',
        shortLabel: 'Prepare',
        description: 'Get ready with visa, health, and packing info',
        color: 'text-purple-400',
    },
    'in-trip': {
        icon: MapTrifold,
        label: 'During Trip',
        shortLabel: 'Travel',
        description: 'Real-time monitoring and transit help',
        color: 'text-emerald-400',
    },
    'post-trip': {
        icon: Star,
        label: 'Trip Complete',
        shortLabel: 'Reflect',
        description: 'Share feedback and save preferences',
        color: 'text-amber-400',
    },
};

const phases: TripPhase[] = ['pre-booking', 'pre-trip', 'in-trip', 'post-trip'];

/**
 * Phase Navigator Bar
 */
interface PhaseNavigatorProps {
    demoMode?: boolean;
    className?: string;
}

export function PhaseNavigator({ demoMode = true, className }: PhaseNavigatorProps) {
    const { currentPhase, setPhase } = useSessionStore();
    const currentIndex = phases.indexOf(currentPhase);

    return (
        <div className={cn("rounded-xl bg-canvas-elevated border border-white/10 overflow-hidden", className)}>
            {/* Demo Mode Banner */}
            {demoMode && (
                <div className="flex items-center justify-center gap-2 px-3 py-1.5 bg-amber-500/10 border-b border-amber-500/20">
                    <Bug className="h-3.5 w-3.5 text-amber-400" />
                    <span className="text-xs text-amber-400 font-medium">Demo Mode — Click any phase to explore</span>
                </div>
            )}

            {/* Phase Steps */}
            <div className="flex items-center p-2 gap-1">
                {phases.map((phase, index) => {
                    const config = phaseConfig[phase];
                    const Icon = config.icon;
                    const isActive = phase === currentPhase;
                    const isPast = index < currentIndex;
                    const isFuture = index > currentIndex;

                    return (
                        <React.Fragment key={phase}>
                            <button
                                onClick={() => demoMode && setPhase(phase)}
                                disabled={!demoMode}
                                className={cn(
                                    "relative flex items-center gap-2 px-3 py-2 rounded-lg transition-all",
                                    isActive && "bg-brand-indigo/20 ring-2 ring-brand-indigo/50",
                                    isPast && "bg-canvas-surface text-text-secondary",
                                    isFuture && "bg-transparent text-text-tertiary",
                                    demoMode && "cursor-pointer hover:bg-white/5",
                                    !demoMode && "cursor-default"
                                )}
                            >
                                <div className={cn(
                                    "h-8 w-8 rounded-full flex items-center justify-center transition-colors",
                                    isActive && "bg-brand-indigo text-white",
                                    isPast && "bg-canvas-surface text-text-secondary",
                                    isFuture && "bg-canvas-surface/50 text-text-tertiary"
                                )}>
                                    <Icon className="h-4 w-4" weight={isActive ? 'fill' : 'regular'} />
                                </div>
                                <div className="hidden sm:block text-left">
                                    <p className={cn(
                                        "text-sm font-medium",
                                        isActive ? "text-text-primary" : "text-text-secondary"
                                    )}>
                                        {config.shortLabel}
                                    </p>
                                </div>

                                {/* Active indicator */}
                                {isActive && (
                                    <motion.div
                                        layoutId="activePhase"
                                        className="absolute inset-0 rounded-lg ring-2 ring-brand-indigo/50"
                                        transition={{ type: 'spring', duration: 0.3 }}
                                    />
                                )}
                            </button>

                            {/* Connector */}
                            {index < phases.length - 1 && (
                                <CaretRight className={cn(
                                    "h-4 w-4 flex-shrink-0",
                                    index < currentIndex ? "text-text-secondary" : "text-text-tertiary/50"
                                )} />
                            )}
                        </React.Fragment>
                    );
                })}
            </div>

            {/* Phase Description */}
            <div className="px-4 py-2 border-t border-white/5 bg-canvas-surface/50">
                <p className="text-xs text-text-secondary">
                    <span className={phaseConfig[currentPhase].color}>
                        {phaseConfig[currentPhase].label}
                    </span>
                    {' — '}
                    {phaseConfig[currentPhase].description}
                </p>
            </div>
        </div>
    );
}

/**
 * Breadcrumb Trail
 * Shows current position in journey
 */
interface BreadcrumbTrailProps {
    items: Array<{ label: string; phase?: TripPhase; onClick?: () => void }>;
    className?: string;
}

export function BreadcrumbTrail({ items, className }: BreadcrumbTrailProps) {
    return (
        <nav className={cn("flex items-center gap-1 text-sm", className)}>
            {items.map((item, index) => (
                <React.Fragment key={index}>
                    {index > 0 && (
                        <CaretRight className="h-3 w-3 text-text-tertiary" />
                    )}
                    <button
                        onClick={item.onClick}
                        className={cn(
                            "px-2 py-1 rounded-md transition-colors",
                            index === items.length - 1
                                ? "text-text-primary font-medium"
                                : "text-text-secondary hover:text-text-primary hover:bg-white/5"
                        )}
                    >
                        {item.label}
                    </button>
                </React.Fragment>
            ))}
        </nav>
    );
}

/**
 * Progress Indicator
 * Shows % completion of current phase
 */
interface ProgressIndicatorProps {
    steps: Array<{ id: string; label: string; completed: boolean }>;
    className?: string;
}

export function ProgressIndicator({ steps, className }: ProgressIndicatorProps) {
    const completedCount = steps.filter(s => s.completed).length;
    const percentage = Math.round((completedCount / steps.length) * 100);

    return (
        <div className={cn("space-y-2", className)}>
            <div className="flex items-center justify-between text-xs">
                <span className="text-text-secondary">Progress</span>
                <span className="text-brand-indigo font-medium">{percentage}%</span>
            </div>
            <div className="h-1.5 bg-canvas-surface rounded-full overflow-hidden">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    className="h-full bg-brand-indigo rounded-full"
                    transition={{ duration: 0.5 }}
                />
            </div>
            <div className="flex justify-between">
                {steps.map((step, i) => (
                    <div
                        key={step.id}
                        className={cn(
                            "h-2 w-2 rounded-full transition-colors",
                            step.completed ? "bg-brand-indigo" : "bg-canvas-surface"
                        )}
                        title={step.label}
                    />
                ))}
            </div>
        </div>
    );
}

/**
 * Next Step Prompt
 * Suggests natural next action
 */
interface NextStepPromptProps {
    title: string;
    description: string;
    action: string;
    onClick: () => void;
    className?: string;
}

export function NextStepPrompt({ title, description, action, onClick, className }: NextStepPromptProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
                "flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-brand-indigo/10 to-brand-rose/5 border border-brand-indigo/20",
                className
            )}
        >
            <div className="h-10 w-10 rounded-full bg-brand-indigo/20 flex items-center justify-center flex-shrink-0">
                <CaretRight className="h-5 w-5 text-brand-indigo" weight="bold" />
            </div>
            <div className="flex-1">
                <h4 className="font-medium text-text-primary">{title}</h4>
                <p className="text-sm text-text-secondary">{description}</p>
            </div>
            <button
                onClick={onClick}
                className="px-4 py-2 rounded-lg bg-brand-indigo text-white text-sm font-medium hover:bg-brand-indigo/90 transition-colors"
            >
                {action}
            </button>
        </motion.div>
    );
}
