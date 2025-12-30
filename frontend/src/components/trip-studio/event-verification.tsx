/**
 * Event Verification Panel
 * Displays event_booking_check results with QR codes and confirmation status
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Ticket,
    CheckCircle,
    Warning,
    Clock,
    QrCode,
    ArrowsClockwise,
    MapPin,
    CalendarCheck,
    Phone,
    CaretDown,
    CaretUp,
    X,
    Lightning,
} from '@phosphor-icons/react';

// Event Verification Types
export type EventStatus = 'confirmed' | 'pending' | 'action_required' | 'cancelled';

export interface EventBooking {
    id: string;
    name: string;
    type: 'activity' | 'tour' | 'show' | 'restaurant' | 'transport';
    date: string;
    time: string;
    location: string;
    status: EventStatus;
    confirmationCode?: string;
    qrCode?: string; // base64 or URL
    notes?: string;
    contact?: string;
    lastChecked: Date;
    issues?: string[];
}

// Status Configuration
const statusConfig: Record<EventStatus, {
    label: string;
    icon: React.ElementType;
    color: string;
    bg: string;
    border: string;
}> = {
    confirmed: {
        label: 'Confirmed',
        icon: CheckCircle,
        color: 'text-emerald-400',
        bg: 'bg-emerald-500/10',
        border: 'border-emerald-500/30',
    },
    pending: {
        label: 'Pending',
        icon: Clock,
        color: 'text-amber-400',
        bg: 'bg-amber-500/10',
        border: 'border-amber-500/30',
    },
    action_required: {
        label: 'Action Required',
        icon: Warning,
        color: 'text-red-400',
        bg: 'bg-red-500/10',
        border: 'border-red-500/30',
    },
    cancelled: {
        label: 'Cancelled',
        icon: X,
        color: 'text-gray-400',
        bg: 'bg-gray-500/10',
        border: 'border-gray-500/30',
    },
};

/**
 * Single Event Card
 */
interface EventCardProps {
    event: EventBooking;
    isExpanded?: boolean;
    onToggle?: () => void;
    onVerify?: (id: string) => void;
}

function EventCard({ event, isExpanded = false, onToggle, onVerify }: EventCardProps) {
    const config = statusConfig[event.status];
    const StatusIcon = config.icon;

    return (
        <motion.div
            layout
            className={cn(
                "rounded-xl border overflow-hidden transition-all",
                config.border,
                event.status === 'action_required' && "ring-2 ring-red-500/20"
            )}
        >
            {/* Header */}
            <button
                onClick={onToggle}
                className={cn("w-full flex items-center gap-3 p-4 hover:bg-white/5 transition-colors", config.bg)}
            >
                <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center", config.bg)}>
                    <Ticket className={cn("h-5 w-5", config.color)} weight="fill" />
                </div>

                <div className="flex-1 text-left min-w-0">
                    <div className="flex items-center gap-2">
                        <span className="font-medium text-text-primary truncate">{event.name}</span>
                        <div className={cn("flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium", config.bg, config.color)}>
                            <StatusIcon className="h-3 w-3" weight="fill" />
                            {config.label}
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-text-secondary mt-0.5">
                        <CalendarCheck className="h-3.5 w-3.5" />
                        <span>{event.date} at {event.time}</span>
                    </div>
                </div>

                {isExpanded ? (
                    <CaretUp className="h-5 w-5 text-text-tertiary flex-shrink-0" />
                ) : (
                    <CaretDown className="h-5 w-5 text-text-tertiary flex-shrink-0" />
                )}
            </button>

            {/* Expanded Content */}
            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="px-4 pb-4 space-y-4 border-t border-white/5">
                            {/* Issues Alert */}
                            {event.issues && event.issues.length > 0 && (
                                <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30">
                                    <div className="flex items-center gap-2 text-red-400 mb-2">
                                        <Lightning className="h-4 w-4" weight="fill" />
                                        <span className="font-medium text-sm">Issues Found</span>
                                    </div>
                                    <ul className="space-y-1">
                                        {event.issues.map((issue, i) => (
                                            <li key={i} className="flex items-start gap-2 text-sm text-text-secondary">
                                                <span className="text-red-400">•</span>
                                                {issue}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* Details Grid */}
                            <div className="grid grid-cols-2 gap-4 mt-4">
                                {/* Location */}
                                <div className="space-y-1">
                                    <label className="text-xs text-text-tertiary">Location</label>
                                    <div className="flex items-center gap-1.5 text-sm text-text-primary">
                                        <MapPin className="h-4 w-4 text-text-secondary" />
                                        {event.location}
                                    </div>
                                </div>

                                {/* Confirmation Code */}
                                {event.confirmationCode && (
                                    <div className="space-y-1">
                                        <label className="text-xs text-text-tertiary">Confirmation</label>
                                        <div className="font-mono text-sm text-brand-indigo">
                                            {event.confirmationCode}
                                        </div>
                                    </div>
                                )}

                                {/* Contact */}
                                {event.contact && (
                                    <div className="space-y-1">
                                        <label className="text-xs text-text-tertiary">Contact</label>
                                        <div className="flex items-center gap-1.5 text-sm text-text-primary">
                                            <Phone className="h-4 w-4 text-text-secondary" />
                                            {event.contact}
                                        </div>
                                    </div>
                                )}

                                {/* Last Checked */}
                                <div className="space-y-1">
                                    <label className="text-xs text-text-tertiary">Last Verified</label>
                                    <div className="text-sm text-text-secondary">
                                        {formatTimeAgo(event.lastChecked)}
                                    </div>
                                </div>
                            </div>

                            {/* QR Code */}
                            {event.confirmationCode && event.status === 'confirmed' && (
                                <div className="flex items-center justify-center p-4 bg-white rounded-lg">
                                    <div className="text-center">
                                        <QrCode className="h-24 w-24 text-gray-800 mx-auto" weight="regular" />
                                        <p className="text-xs text-gray-600 mt-2 font-mono">{event.confirmationCode}</p>
                                    </div>
                                </div>
                            )}

                            {/* Notes */}
                            {event.notes && (
                                <div className="p-3 rounded-lg bg-canvas-surface">
                                    <p className="text-sm text-text-secondary">{event.notes}</p>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="flex items-center gap-2 pt-2">
                                <button
                                    onClick={() => onVerify?.(event.id)}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-indigo/10 text-brand-indigo text-sm font-medium hover:bg-brand-indigo/20 transition-colors"
                                >
                                    <ArrowsClockwise className="h-4 w-4" />
                                    Verify Now
                                </button>
                                {event.contact && (
                                    <a
                                        href={`tel:${event.contact}`}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-canvas-surface text-text-secondary text-sm font-medium hover:text-text-primary transition-colors"
                                    >
                                        <Phone className="h-4 w-4" />
                                        Call Venue
                                    </a>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

/**
 * Event Verification Panel
 */
interface EventVerificationPanelProps {
    events: EventBooking[];
    isLoading?: boolean;
    onVerify?: (id: string) => void;
    onVerifyAll?: () => void;
    className?: string;
}

export function EventVerificationPanel({
    events,
    isLoading = false,
    onVerify,
    onVerifyAll,
    className,
}: EventVerificationPanelProps) {
    const [expandedId, setExpandedId] = React.useState<string | null>(null);

    // Auto-expand first action_required
    React.useEffect(() => {
        const urgentEvent = events.find(e => e.status === 'action_required');
        if (urgentEvent && !expandedId) {
            setExpandedId(urgentEvent.id);
        }
    }, [events]);

    const confirmedCount = events.filter(e => e.status === 'confirmed').length;
    const issueCount = events.filter(e => e.status === 'action_required' || e.status === 'pending').length;

    return (
        <div className={cn("space-y-4", className)}>
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Ticket className="h-5 w-5 text-brand-indigo" weight="fill" />
                    <h2 className="font-semibold text-text-primary">Reservations</h2>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-medium">
                        {confirmedCount}/{events.length} confirmed
                    </span>
                    {issueCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-xs font-medium">
                            {issueCount} need attention
                        </span>
                    )}
                </div>
                {onVerifyAll && (
                    <button
                        onClick={onVerifyAll}
                        disabled={isLoading}
                        className="flex items-center gap-1.5 text-xs text-brand-indigo hover:underline"
                    >
                        <ArrowsClockwise className={cn("h-3.5 w-3.5", isLoading && "animate-spin")} />
                        Verify All
                    </button>
                )}
            </div>

            {/* Event List */}
            <div className="space-y-3">
                {events.map((event) => (
                    <EventCard
                        key={event.id}
                        event={event}
                        isExpanded={expandedId === event.id}
                        onToggle={() => setExpandedId(expandedId === event.id ? null : event.id)}
                        onVerify={onVerify}
                    />
                ))}
            </div>

            {/* Empty State */}
            {events.length === 0 && !isLoading && (
                <div className="text-center py-8">
                    <Ticket className="h-10 w-10 mx-auto text-text-tertiary mb-3" />
                    <p className="text-sm text-text-secondary">No reservations yet</p>
                </div>
            )}

            {/* Footer */}
            <div className="text-xs text-text-tertiary text-center pt-2 border-t border-white/5">
                Powered by event_booking_check • Auto-verifies before trip
            </div>
        </div>
    );
}

/**
 * Helper: Format time ago
 */
function formatTimeAgo(date: Date): string {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
}

/**
 * Mock event data from event_booking_check
 */
export const mockEventBookings: EventBooking[] = [
    {
        id: 'evt-1',
        name: 'TeamLab Borderless',
        type: 'activity',
        date: 'Dec 18, 2024',
        time: '14:00',
        location: 'Odaiba, Tokyo',
        status: 'confirmed',
        confirmationCode: 'TLB-2024-7X9M2',
        lastChecked: new Date(Date.now() - 2 * 3600000),
        notes: 'Arrive 15 minutes early. No flash photography.',
    },
    {
        id: 'evt-2',
        name: 'Sushi Jiro Reservation',
        type: 'restaurant',
        date: 'Dec 19, 2024',
        time: '19:30',
        location: 'Ginza, Tokyo',
        status: 'action_required',
        confirmationCode: 'SJ-891234',
        contact: '+81-3-1234-5678',
        lastChecked: new Date(Date.now() - 6 * 3600000),
        issues: [
            'Credit card pre-authorization required 24h before',
            'Cancellation policy: Full charge if cancelled within 48h',
        ],
    },
    {
        id: 'evt-3',
        name: 'Mt. Fuji Day Tour',
        type: 'tour',
        date: 'Dec 20, 2024',
        time: '07:00',
        location: 'Shinjuku Bus Terminal',
        status: 'pending',
        confirmationCode: 'Pending...',
        lastChecked: new Date(Date.now() - 30 * 60000),
        notes: 'Waiting for operator confirmation.',
    },
];
