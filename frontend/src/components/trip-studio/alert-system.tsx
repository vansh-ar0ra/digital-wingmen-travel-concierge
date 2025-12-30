/**
 * Alert System & Trip Health Dashboard
 * Mission-critical alerting for hyperscale airline SaaS
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Warning,
    CheckCircle,
    Info,
    Lightning,
    Airplane,
    CloudRain,
    Ticket,
    Bell,
    X,
    CaretRight,
    ArrowsClockwise,
    ShieldCheck,
} from '@phosphor-icons/react';

// Alert Types
export type AlertSeverity = 'critical' | 'warning' | 'info' | 'success';
export type AlertCategory = 'flight' | 'weather' | 'event' | 'health' | 'visa' | 'system';

export interface TripAlert {
    id: string;
    severity: AlertSeverity;
    category: AlertCategory;
    title: string;
    message: string;
    timestamp: Date;
    actions?: Array<{
        label: string;
        onClick: () => void;
        primary?: boolean;
    }>;
    dismissible?: boolean;
    autoExpire?: number; // ms
}

// Alert Configuration
const alertConfig: Record<AlertSeverity, {
    bg: string;
    border: string;
    text: string;
    icon: React.ElementType;
}> = {
    critical: {
        bg: 'bg-red-500/10',
        border: 'border-red-500/50',
        text: 'text-red-400',
        icon: Lightning,
    },
    warning: {
        bg: 'bg-amber-500/10',
        border: 'border-amber-500/50',
        text: 'text-amber-400',
        icon: Warning,
    },
    info: {
        bg: 'bg-blue-500/10',
        border: 'border-blue-500/50',
        text: 'text-blue-400',
        icon: Info,
    },
    success: {
        bg: 'bg-emerald-500/10',
        border: 'border-emerald-500/50',
        text: 'text-emerald-400',
        icon: CheckCircle,
    },
};

const categoryIcons: Record<AlertCategory, React.ElementType> = {
    flight: Airplane,
    weather: CloudRain,
    event: Ticket,
    health: ShieldCheck,
    visa: ShieldCheck,
    system: Info,
};

/**
 * Single Alert Card
 */
interface AlertCardProps {
    alert: TripAlert;
    onDismiss?: (id: string) => void;
    compact?: boolean;
}

export function AlertCard({ alert, onDismiss, compact = false }: AlertCardProps) {
    const config = alertConfig[alert.severity];
    const CategoryIcon = categoryIcons[alert.category];

    return (
        <motion.div
            layout
            initial={{ opacity: 0, x: -20, height: 0 }}
            animate={{ opacity: 1, x: 0, height: 'auto' }}
            exit={{ opacity: 0, x: 20, height: 0 }}
            className={cn(
                "overflow-hidden rounded-xl border transition-all",
                config.bg,
                config.border,
                alert.severity === 'critical' && "ring-2 ring-red-500/30 animate-pulse"
            )}
        >
            <div className={cn("p-4", compact && "p-3")}>
                <div className="flex items-start gap-3">
                    {/* Icon */}
                    <div className={cn(
                        "flex-shrink-0 rounded-full p-2",
                        alert.severity === 'critical' && "bg-red-500/20",
                        alert.severity === 'warning' && "bg-amber-500/20",
                        alert.severity === 'info' && "bg-blue-500/20",
                        alert.severity === 'success' && "bg-emerald-500/20"
                    )}>
                        <CategoryIcon className={cn("h-5 w-5", config.text)} weight="fill" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                            <h4 className={cn("font-semibold", config.text, compact && "text-sm")}>
                                {alert.title}
                            </h4>
                            <span className="text-xs text-text-tertiary">
                                {formatTimeAgo(alert.timestamp)}
                            </span>
                        </div>
                        <p className={cn("text-text-secondary", compact ? "text-xs" : "text-sm")}>
                            {alert.message}
                        </p>

                        {/* Actions */}
                        {alert.actions && alert.actions.length > 0 && (
                            <div className="flex items-center gap-2 mt-3">
                                {alert.actions.map((action, i) => (
                                    <button
                                        key={i}
                                        onClick={action.onClick}
                                        className={cn(
                                            "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                                            action.primary
                                                ? `${config.bg} ${config.text} hover:brightness-125`
                                                : "bg-canvas-surface text-text-secondary hover:text-text-primary"
                                        )}
                                    >
                                        {action.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Dismiss */}
                    {alert.dismissible !== false && onDismiss && (
                        <button
                            onClick={() => onDismiss(alert.id)}
                            className="text-text-tertiary hover:text-text-primary transition-colors p-1"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>
            </div>
        </motion.div>
    );
}

/**
 * Alert Stack - shows multiple alerts
 */
interface AlertStackProps {
    alerts: TripAlert[];
    onDismiss?: (id: string) => void;
    maxVisible?: number;
    className?: string;
}

export function AlertStack({
    alerts,
    onDismiss,
    maxVisible = 3,
    className
}: AlertStackProps) {
    const [isExpanded, setIsExpanded] = React.useState(false);
    const visibleAlerts = isExpanded ? alerts : alerts.slice(0, maxVisible);
    const hiddenCount = alerts.length - maxVisible;

    if (alerts.length === 0) return null;

    return (
        <div className={cn("space-y-2", className)}>
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-brand-indigo" weight="fill" />
                    <span className="text-sm font-medium text-text-primary">Active Alerts</span>
                    <span className="px-1.5 py-0.5 rounded-full bg-red-500/20 text-red-400 text-xs font-medium">
                        {alerts.length}
                    </span>
                </div>
                {hiddenCount > 0 && (
                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="text-xs text-brand-indigo hover:underline"
                    >
                        {isExpanded ? 'Show less' : `+${hiddenCount} more`}
                    </button>
                )}
            </div>

            {/* Alerts */}
            <AnimatePresence mode="popLayout">
                {visibleAlerts.map((alert) => (
                    <AlertCard
                        key={alert.id}
                        alert={alert}
                        onDismiss={onDismiss}
                        compact={alerts.length > 2}
                    />
                ))}
            </AnimatePresence>
        </div>
    );
}

/**
 * Trip Health Score
 */
interface TripHealthProps {
    categories: Array<{
        name: string;
        score: number; // 0-100
        status: 'ok' | 'warning' | 'critical';
        detail?: string;
    }>;
    overallScore?: number;
    className?: string;
}

export function TripHealthDashboard({ categories, overallScore, className }: TripHealthProps) {
    const calculatedScore = overallScore ?? Math.round(
        categories.reduce((acc, c) => acc + c.score, 0) / categories.length
    );

    const getScoreColor = (score: number) => {
        if (score >= 90) return 'text-emerald-400';
        if (score >= 70) return 'text-amber-400';
        return 'text-red-400';
    };

    const getBarColor = (status: string) => {
        if (status === 'ok') return 'bg-emerald-400';
        if (status === 'warning') return 'bg-amber-400';
        return 'bg-red-400';
    };

    return (
        <div className={cn(
            "p-4 rounded-xl bg-canvas-elevated border border-white/10",
            className
        )}>
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-brand-indigo" weight="fill" />
                    <h3 className="font-semibold text-text-primary">Trip Health</h3>
                </div>
                <div className={cn("text-2xl font-bold", getScoreColor(calculatedScore))}>
                    {calculatedScore}
                </div>
            </div>

            {/* Category Bars */}
            <div className="space-y-3">
                {categories.map((cat) => (
                    <div key={cat.name} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-text-secondary">{cat.name}</span>
                            <div className="flex items-center gap-2">
                                <span className={cn(
                                    "font-medium",
                                    cat.status === 'ok' && 'text-emerald-400',
                                    cat.status === 'warning' && 'text-amber-400',
                                    cat.status === 'critical' && 'text-red-400'
                                )}>
                                    {cat.score}%
                                </span>
                                {cat.status === 'ok' && <CheckCircle className="h-4 w-4 text-emerald-400" weight="fill" />}
                                {cat.status === 'warning' && <Warning className="h-4 w-4 text-amber-400" weight="fill" />}
                                {cat.status === 'critical' && <Lightning className="h-4 w-4 text-red-400" weight="fill" />}
                            </div>
                        </div>
                        <div className="h-2 bg-canvas-surface rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${cat.score}%` }}
                                transition={{ duration: 0.5, ease: "easeOut" }}
                                className={cn("h-full rounded-full", getBarColor(cat.status))}
                            />
                        </div>
                        {cat.detail && (
                            <p className="text-xs text-text-tertiary">{cat.detail}</p>
                        )}
                    </div>
                ))}
            </div>

            {/* Last Check */}
            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-white/5 text-xs text-text-tertiary">
                <ArrowsClockwise className="h-3.5 w-3.5" />
                <span>Auto-refreshing every 5 minutes</span>
            </div>
        </div>
    );
}

/**
 * Mini Alert Toast (for less intrusive notifications)
 */
interface MiniAlertProps {
    message: string;
    severity: AlertSeverity;
    onDismiss?: () => void;
    action?: {
        label: string;
        onClick: () => void;
    };
}

export function MiniAlert({ message, severity, onDismiss, action }: MiniAlertProps) {
    const config = alertConfig[severity];
    const Icon = config.icon;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-lg border",
                config.bg,
                config.border
            )}
        >
            <Icon className={cn("h-4 w-4 flex-shrink-0", config.text)} weight="fill" />
            <span className="text-sm text-text-primary flex-1">{message}</span>
            {action && (
                <button
                    onClick={action.onClick}
                    className={cn("text-xs font-medium hover:underline", config.text)}
                >
                    {action.label}
                </button>
            )}
            {onDismiss && (
                <button onClick={onDismiss} className="text-text-tertiary hover:text-text-primary">
                    <X className="h-3.5 w-3.5" />
                </button>
            )}
        </motion.div>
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
 * Mock alerts for demo
 */
export const mockAlerts: TripAlert[] = [
    {
        id: 'alert-flight-delay',
        severity: 'warning',
        category: 'flight',
        title: 'Flight SQ11 Delayed',
        message: 'Your flight is delayed by 45 minutes. New departure: 11:15 AM. Gate changed to A14.',
        timestamp: new Date(Date.now() - 5 * 60000),
        actions: [
            { label: 'View Options', onClick: () => { }, primary: true },
            { label: 'Notify Hotel', onClick: () => { } },
        ],
    },
    {
        id: 'alert-weather',
        severity: 'info',
        category: 'weather',
        title: 'Weather Advisory',
        message: 'Light rain expected on Dec 18. Consider indoor alternatives for outdoor activities.',
        timestamp: new Date(Date.now() - 30 * 60000),
        actions: [
            { label: 'See Alternatives', onClick: () => { } },
        ],
    },
];

/**
 * Mock health data for demo
 */
export const mockHealthCategories = [
    { name: 'Flights', score: 92, status: 'warning' as const, detail: '1 flight delayed by 45min' },
    { name: 'Hotels', score: 100, status: 'ok' as const },
    { name: 'Events', score: 87, status: 'ok' as const, detail: '1 pending confirmation' },
    { name: 'Documents', score: 100, status: 'ok' as const },
];
