/**
 * Pre-Trip Intelligence Panel
 * Consolidated display for visa, medical, advisory, and storm data
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShieldCheck,
    FirstAidKit,
    Warning,
    CloudRain,
    GlobeSimple,
    CheckCircle,
    CaretDown,
    CaretUp,
    ArrowsClockwise,
    MagnifyingGlass,
    Link,
    Lightning,
} from '@phosphor-icons/react';

// Intelligence Category Types
export interface IntelligenceItem {
    id: string;
    category: 'visa' | 'medical' | 'advisory' | 'weather';
    status: 'ok' | 'warning' | 'alert' | 'pending';
    title: string;
    summary: string;
    details?: string[];
    source?: {
        name: string;
        url: string;
    };
    lastUpdated: Date;
}

const categoryConfig: Record<string, {
    icon: React.ElementType;
    label: string;
    color: string;
    bg: string;
}> = {
    visa: {
        icon: GlobeSimple,
        label: 'Visa Requirements',
        color: 'text-blue-400',
        bg: 'bg-blue-500/10',
    },
    medical: {
        icon: FirstAidKit,
        label: 'Health & Vaccinations',
        color: 'text-green-400',
        bg: 'bg-green-500/10',
    },
    advisory: {
        icon: ShieldCheck,
        label: 'Travel Advisory',
        color: 'text-amber-400',
        bg: 'bg-amber-500/10',
    },
    weather: {
        icon: CloudRain,
        label: 'Weather Alerts',
        color: 'text-cyan-400',
        bg: 'bg-cyan-500/10',
    },
};

const statusConfig: Record<string, { icon: React.ElementType; color: string }> = {
    ok: { icon: CheckCircle, color: 'text-emerald-400' },
    warning: { icon: Warning, color: 'text-amber-400' },
    alert: { icon: Lightning, color: 'text-red-400' },
    pending: { icon: ArrowsClockwise, color: 'text-text-tertiary' },
};

/**
 * Single Intelligence Card
 */
interface IntelCardProps {
    item: IntelligenceItem;
    isExpanded?: boolean;
    onToggle?: () => void;
}

function IntelCard({ item, isExpanded = false, onToggle }: IntelCardProps) {
    const catConfig = categoryConfig[item.category];
    const statConfig = statusConfig[item.status];
    const Icon = catConfig.icon;
    const StatusIcon = statConfig.icon;

    return (
        <div className={cn(
            "rounded-xl border overflow-hidden transition-all",
            item.status === 'alert' && "border-red-500/50 bg-red-500/5",
            item.status === 'warning' && "border-amber-500/50 bg-amber-500/5",
            item.status === 'ok' && "border-white/10 bg-canvas-elevated",
            item.status === 'pending' && "border-white/5 bg-canvas-surface"
        )}>
            {/* Header */}
            <button
                onClick={onToggle}
                className="w-full flex items-center gap-3 p-4 hover:bg-white/5 transition-colors"
            >
                <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center", catConfig.bg)}>
                    <Icon className={cn("h-5 w-5", catConfig.color)} weight="fill" />
                </div>

                <div className="flex-1 text-left">
                    <div className="flex items-center gap-2">
                        <span className="font-medium text-text-primary">{catConfig.label}</span>
                        <StatusIcon
                            className={cn(
                                "h-4 w-4",
                                statConfig.color,
                                item.status === 'pending' && "animate-spin"
                            )}
                            weight={item.status === 'ok' ? 'fill' : 'bold'}
                        />
                    </div>
                    <p className="text-sm text-text-secondary truncate">{item.summary}</p>
                </div>

                {isExpanded ? (
                    <CaretUp className="h-5 w-5 text-text-tertiary" />
                ) : (
                    <CaretDown className="h-5 w-5 text-text-tertiary" />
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
                        <div className="px-4 pb-4 pt-0 border-t border-white/5">
                            {/* Details */}
                            {item.details && item.details.length > 0 && (
                                <ul className="space-y-2 mt-3">
                                    {item.details.map((detail, i) => (
                                        <li key={i} className="flex items-start gap-2 text-sm">
                                            <span className="text-brand-indigo mt-1">•</span>
                                            <span className="text-text-secondary">{detail}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            {/* Source */}
                            {item.source && (
                                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/5">
                                    <Link className="h-3.5 w-3.5 text-text-tertiary" />
                                    <span className="text-xs text-text-tertiary">Source:</span>
                                    <a
                                        href={item.source.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs text-brand-indigo hover:underline"
                                    >
                                        {item.source.name}
                                    </a>
                                    <span className="text-xs text-text-tertiary">
                                        • Updated {formatTimeAgo(item.lastUpdated)}
                                    </span>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

/**
 * Intelligence Panel - main export
 */
interface IntelligencePanelProps {
    items: IntelligenceItem[];
    destination?: string;
    isLoading?: boolean;
    onRefresh?: () => void;
    className?: string;
}

export function IntelligencePanel({
    items,
    destination,
    isLoading = false,
    onRefresh,
    className,
}: IntelligencePanelProps) {
    const [expandedId, setExpandedId] = React.useState<string | null>(null);

    // Auto-expand first alert/warning
    React.useEffect(() => {
        const alertItem = items.find(i => i.status === 'alert' || i.status === 'warning');
        if (alertItem && !expandedId) {
            setExpandedId(alertItem.id);
        }
    }, [items]);

    const alertCount = items.filter(i => i.status === 'alert' || i.status === 'warning').length;

    return (
        <div className={cn("space-y-4", className)}>
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-brand-indigo" weight="fill" />
                    <h2 className="font-semibold text-text-primary">Travel Intelligence</h2>
                    {alertCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-xs font-medium">
                            {alertCount} action{alertCount > 1 ? 's' : ''} needed
                        </span>
                    )}
                </div>
                {onRefresh && (
                    <button
                        onClick={onRefresh}
                        disabled={isLoading}
                        className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-primary transition-colors"
                    >
                        <ArrowsClockwise className={cn("h-4 w-4", isLoading && "animate-spin")} />
                        Refresh
                    </button>
                )}
            </div>

            {/* Destination */}
            {destination && (
                <div className="flex items-center gap-2 text-sm text-text-secondary">
                    <MagnifyingGlass className="h-4 w-4" />
                    <span>Intelligence for</span>
                    <span className="font-medium text-text-primary">{destination}</span>
                </div>
            )}

            {/* Loading State */}
            {isLoading && items.length === 0 && (
                <div className="space-y-3">
                    {['visa', 'medical', 'advisory', 'weather'].map((cat) => (
                        <div key={cat} className="rounded-xl bg-canvas-surface border border-white/5 p-4 animate-pulse">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-lg bg-white/5" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-4 w-32 rounded bg-white/5" />
                                    <div className="h-3 w-48 rounded bg-white/5" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Intelligence Cards */}
            {!isLoading && items.length > 0 && (
                <div className="space-y-3">
                    {items.map((item) => (
                        <IntelCard
                            key={item.id}
                            item={item}
                            isExpanded={expandedId === item.id}
                            onToggle={() => setExpandedId(expandedId === item.id ? null : item.id)}
                        />
                    ))}
                </div>
            )}

            {/* Empty State */}
            {!isLoading && items.length === 0 && (
                <div className="text-center py-8 text-text-secondary">
                    <ShieldCheck className="h-10 w-10 mx-auto mb-3 opacity-30" />
                    <p className="text-sm">No intelligence data yet.</p>
                    <p className="text-xs text-text-tertiary mt-1">Select a destination to get travel briefing.</p>
                </div>
            )}

            {/* Last Update Footer */}
            {items.length > 0 && (
                <div className="text-xs text-text-tertiary text-center">
                    Powered by google_search_grounding • Auto-updates before trip
                </div>
            )}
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

    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
}

/**
 * Mock intelligence data for demo
 */
export const mockIntelligence: IntelligenceItem[] = [
    {
        id: 'intel-visa',
        category: 'visa',
        status: 'ok',
        title: 'Visa Requirements',
        summary: 'No visa required for US citizens (≤90 days)',
        details: [
            'Visa-free entry for tourism up to 90 days',
            'Passport must be valid for 6 months beyond stay',
            'Return or onward ticket may be required',
        ],
        source: { name: 'travel.state.gov', url: 'https://travel.state.gov' },
        lastUpdated: new Date(Date.now() - 2 * 3600000),
    },
    {
        id: 'intel-medical',
        category: 'medical',
        status: 'warning',
        title: 'Health Requirements',
        summary: 'Recommended: Hepatitis A, Typhoid vaccines',
        details: [
            'No mandatory vaccinations required',
            'Hepatitis A vaccine recommended for all travelers',
            'Typhoid vaccine recommended if eating local food',
            'Routine vaccines should be up to date',
        ],
        source: { name: 'cdc.gov/travel', url: 'https://cdc.gov/travel' },
        lastUpdated: new Date(Date.now() - 1 * 3600000),
    },
    {
        id: 'intel-advisory',
        category: 'advisory',
        status: 'ok',
        title: 'Travel Advisory',
        summary: 'Level 1: Exercise Normal Precautions',
        details: [
            'Overall risk level: Low',
            'Standard travel precautions apply',
            'Register with STEP program for alerts',
        ],
        source: { name: 'travel.state.gov', url: 'https://travel.state.gov' },
        lastUpdated: new Date(Date.now() - 4 * 3600000),
    },
    {
        id: 'intel-weather',
        category: 'weather',
        status: 'ok',
        title: 'Weather Outlook',
        summary: 'Clear conditions expected, avg 72°F',
        details: [
            '7-day forecast: Mostly sunny',
            'Average temperature: 68-75°F',
            'No severe weather alerts',
        ],
        source: { name: 'weather.gov', url: 'https://weather.gov' },
        lastUpdated: new Date(Date.now() - 30 * 60000),
    },
];
