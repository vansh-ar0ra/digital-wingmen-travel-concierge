/**
 * Phase Badge Component
 * Displays the current trip phase with visual styling
 */

'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
    Sparkle,
    Airplane,
    MapPin,
    CheckCircle,
    Compass
} from '@phosphor-icons/react';
import { TripPhase } from '@/lib/api-client';

interface PhaseBadgeProps {
    phase: TripPhase;
    className?: string;
}

const phaseConfig: Record<TripPhase, {
    label: string;
    icon: React.ElementType;
    color: string;
    bgColor: string;
}> = {
    'pre-booking': {
        label: 'Planning',
        icon: Compass,
        color: 'text-brand-indigo',
        bgColor: '',
    },
    'pre-trip': {
        label: 'Pre-Trip',
        icon: Sparkle,
        color: 'text-amber-400',
        bgColor: 'bg-amber-400/20',
    },
    'in-trip': {
        label: 'In Trip',
        icon: MapPin,
        color: 'text-emerald-400',
        bgColor: 'bg-emerald-400/20',
    },
    'post-trip': {
        label: 'Completed',
        icon: CheckCircle,
        color: 'text-brand-rose',
        bgColor: 'bg-brand-rose/20',
    },
};

export function PhaseBadge({ phase, className }: PhaseBadgeProps) {
    const config = phaseConfig[phase];
    const Icon = config.icon;
    const [prevPhase, setPrevPhase] = React.useState<TripPhase | null>(null);
    const [direction, setDirection] = React.useState<number>(1);

    // Track phase changes to determine animation direction
    React.useEffect(() => {
        if (prevPhase !== null && prevPhase !== phase) {
            const phases: TripPhase[] = ['pre-booking', 'pre-trip', 'in-trip', 'post-trip'];
            const prevIndex = phases.indexOf(prevPhase);
            const currentIndex = phases.indexOf(phase);
            setDirection(currentIndex > prevIndex ? 1 : -1);
        }
        setPrevPhase(phase);
    }, [phase, prevPhase]);

    const variants = {
        enter: (direction: number) => ({
            x: direction * 20,
            opacity: 0,
            rotateY: direction * 90,
            scale: 0.9,
        }),
        center: {
            x: 0,
            opacity: 1,
            rotateY: 0,
            scale: 1,
        },
        exit: (direction: number) => ({
            x: direction * -20,
            opacity: 0,
            rotateY: direction * -90,
            scale: 0.9,
        }),
    };

    return (
        <div
            className={cn(
                'relative inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium overflow-hidden',
                className
            )}
            style={{ perspective: '1000px' }}
        >
            <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                    key={phase}
                    custom={direction}
                    variants={variants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                        duration: 0.3,
                        ease: [0.4, 0, 0.2, 1],
                    }}
                    className={cn(
                        'inline-flex items-center gap-1.5',
                        config.bgColor,
                        config.color
                    )}
                    style={{ transformStyle: 'preserve-3d' }}
                >
                    <Icon className="h-3.5 w-3.5" weight="fill" />
                    <span>{config.label}</span>
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

/**
 * Agent Badge Component
 * Shows which agent is currently active
 */
interface AgentBadgeProps {
    agentName: string | null;
    className?: string;
}

export function AgentBadge({ agentName, className }: AgentBadgeProps) {
    if (!agentName) return null;

    // Format agent name for display
    const displayName = agentName
        .replace(/_agent$/, '')
        .split('_')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');

    return (
        <div
            className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-mono',
                'bg-canvas-elevated text-text-tertiary border border-white/10',
                className
            )}
        >
            <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>{displayName}</span>
        </div>
    );
}
