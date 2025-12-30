/**
 * Pre-Trip Components
 * Travel checklist, packing list, countdown, document reminders
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import {
    CheckCircle,
    Circle,
    Warning,
    IdentificationBadge,
    FirstAidKit,
    Suitcase,
    CalendarCheck,
    Clock,
    CaretDown,
    CaretUp,
    Notepad,
    ShieldCheck,
    Thermometer,
    CloudRain,
    Check,
} from '@phosphor-icons/react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Countdown Widget
 */
interface CountdownWidgetProps {
    tripStartDate: Date;
    destination: string;
    className?: string;
}

export function CountdownWidget({ tripStartDate, destination, className }: CountdownWidgetProps) {
    const [timeLeft, setTimeLeft] = React.useState({ days: 0, hours: 0, minutes: 0 });

    React.useEffect(() => {
        const calculateTimeLeft = () => {
            const now = new Date();
            const diff = tripStartDate.getTime() - now.getTime();

            if (diff <= 0) {
                return { days: 0, hours: 0, minutes: 0 };
            }

            return {
                days: Math.floor(diff / (1000 * 60 * 60 * 24)),
                hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
                minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
            };
        };

        setTimeLeft(calculateTimeLeft());
        const timer = setInterval(() => setTimeLeft(calculateTimeLeft()), 60000);
        return () => clearInterval(timer);
    }, [tripStartDate]);

    return (
        <div className={cn(
            "p-6 rounded-2xl bg-canvas-elevated border border-white/10 shadow-xl overflow-hidden relative",
            className
        )}>
            {/* Background Accent */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-indigo/10 blur-3xl -mr-16 -mt-16" />
            
            <div className="flex items-center gap-2 mb-6 relative z-10">
                <div className="p-1.5 rounded-md bg-brand-indigo/20">
                    <CalendarCheck className="h-4 w-4 text-brand-indigo" weight="fill" />
                </div>
                <span className="text-sm font-medium text-text-secondary">Trip to {destination}</span>
            </div>

            <div className="flex items-center gap-3 relative z-10">
                {[
                    { label: 'days', value: timeLeft.days },
                    { label: 'hours', value: timeLeft.hours },
                    { label: 'mins', value: timeLeft.minutes }
                ].map((unit, idx) => (
                    <React.Fragment key={unit.label}>
                        <div className="flex-1">
                            <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                                <div className="text-3xl font-bold text-white tabular-nums leading-none mb-1">
                                    {unit.value}
                                </div>
                                <div className="text-[10px] uppercase tracking-wider text-text-tertiary font-bold">
                                    {unit.label}
                                </div>
                            </div>
                        </div>
                        {idx < 2 && (
                            <div className="text-xl font-light text-white/20">:</div>
                        )}
                    </React.Fragment>
                ))}
            </div>

            {timeLeft.days <= 7 && timeLeft.days > 0 && (
                <div className="flex items-center gap-2 text-amber-400 text-xs mt-4 font-medium px-3 py-1.5 rounded-lg bg-amber-400/10 border border-amber-400/20 relative z-10">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Adventure begins soon!</span>
                </div>
            )}
        </div>
    );
}

/**
 * Travel Checklist Item
 */
interface ChecklistItem {
    id: string;
    title: string;
    description: string;
    status: 'pending' | 'completed' | 'warning';
    category: 'visa' | 'medical' | 'travel_advisory' | 'packing' | 'documents';
    icon: React.ElementType;
}

interface ChecklistItemProps {
    item: ChecklistItem;
    onToggle?: (id: string) => void;
}

function ChecklistItemCard({ item, onToggle }: ChecklistItemProps) {
    const Icon = item.icon;

    return (
        <motion.div
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onToggle?.(item.id)}
            className={cn(
                "flex items-start gap-4 p-4 rounded-xl cursor-pointer transition-all border",
                item.status === 'completed' 
                    ? "bg-emerald-500/5 border-emerald-500/20 opacity-80" 
                    : item.status === 'warning' 
                        ? "bg-amber-500/5 border-amber-500/30 hover:border-amber-500/50"
                        : "bg-white/5 border-white/5 hover:border-white/20 hover:bg-white/10"
            )}
        >
            <div className={cn(
                "h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors",
                item.status === 'completed' ? "bg-emerald-500/20" : 
                item.status === 'warning' ? "bg-amber-500/20" : "bg-white/10"
            )}>
                <Icon className={cn(
                    "h-5 w-5",
                    item.status === 'completed' ? "text-emerald-400" : 
                    item.status === 'warning' ? "text-amber-400" : "text-text-secondary"
                )} weight="fill" />
            </div>

            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <h4 className={cn(
                        "font-semibold text-sm transition-all",
                        item.status === 'completed' ? "text-text-tertiary line-through" : "text-white"
                    )}>
                        {item.title}
                    </h4>
                    {item.status === 'warning' && (
                        <Warning className="h-4 w-4 text-amber-400" weight="fill" />
                    )}
                </div>
                <p className={cn(
                    "text-xs mt-1 leading-relaxed",
                    item.status === 'completed' ? "text-text-tertiary" : "text-text-secondary"
                )}>
                    {item.description}
                </p>
            </div>

            <div className="flex-shrink-0 mt-1">
                {item.status === 'completed' ? (
                    <div className="h-6 w-6 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                        <Check className="h-4 w-4 text-white" weight="bold" />
                    </div>
                ) : (
                    <div className={cn(
                        "h-6 w-6 rounded-full border-2 transition-all",
                        item.status === 'warning' ? "border-amber-500/50" : "border-white/10"
                    )} />
                )}
            </div>
        </motion.div>
    );
}

/**
 * Travel Checklist Panel
 */
interface TravelChecklistProps {
    items: ChecklistItem[];
    onToggle?: (id: string) => void;
    className?: string;
}

export function TravelChecklist({ items, onToggle, className }: TravelChecklistProps) {
    const [isExpanded, setIsExpanded] = React.useState(true);
    const completedCount = items.filter(i => i.status === 'completed').length;
    const warningCount = items.filter(i => i.status === 'warning').length;

    return (
        <div className={cn("rounded-2xl bg-canvas-elevated border border-white/10 overflow-hidden shadow-xl", className)}>
            {/* Header */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full flex items-center justify-between p-5 hover:bg-white/5 transition-colors border-b border-white/5"
            >
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-brand-indigo/20">
                        <Notepad className="h-5 w-5 text-brand-indigo" weight="fill" />
                    </div>
                    <div>
                        <h3 className="font-bold text-text-primary text-left">Travel Checklist</h3>
                        <p className="text-xs text-text-tertiary text-left">Essential tasks before departure</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-white/5 text-[10px] font-bold text-text-secondary">
                            {completedCount}/{items.length} DONE
                        </span>
                        {warningCount > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-[10px] font-bold text-amber-400">
                                {warningCount} URGENT
                            </span>
                        )}
                    </div>
                    {isExpanded ? (
                        <CaretUp className="h-5 w-5 text-text-tertiary" />
                    ) : (
                        <CaretDown className="h-5 w-5 text-text-tertiary" />
                    )}
                </div>
            </button>

            {/* Items */}
            <AnimatePresence initial={false}>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        <div className="p-5 space-y-3">
                            {items.map((item) => (
                                <ChecklistItemCard key={item.id} item={item} onToggle={onToggle} />
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

/**
 * Packing List Item
 */
interface PackingItem {
    id: string;
    name: string;
    category: string;
    packed: boolean;
}

interface PackingListProps {
    items: PackingItem[];
    onToggle?: (id: string) => void;
    className?: string;
}

export function PackingList({ items, onToggle, className }: PackingListProps) {
    const categories = [...new Set(items.map(i => i.category))];
    const packedCount = items.filter(i => i.packed).length;

    return (
        <div className={cn("rounded-xl bg-canvas-elevated border border-white/10", className)}>
            <div className="flex items-center justify-between p-4 border-b border-white/5">
                <div className="flex items-center gap-2">
                    <Suitcase className="h-5 w-5 text-brand-indigo" weight="fill" />
                    <h3 className="font-semibold text-text-primary">Packing List</h3>
                </div>
                <span className="text-sm text-text-secondary">{packedCount}/{items.length} packed</span>
            </div>

            <div className="p-4 space-y-4">
                {categories.map((category) => (
                    <div key={category}>
                        <h4 className="text-xs font-medium text-text-tertiary uppercase tracking-wider mb-2">
                            {category}
                        </h4>
                        <div className="space-y-1">
                            {items
                                .filter(i => i.category === category)
                                .map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => onToggle?.(item.id)}
                                        className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-white/5 transition-colors"
                                    >
                                        {item.packed ? (
                                            <CheckCircle className="h-4 w-4 text-emerald-400" weight="fill" />
                                        ) : (
                                            <Circle className="h-4 w-4 text-text-tertiary" />
                                        )}
                                        <span className={cn(
                                            "text-sm",
                                            item.packed ? "text-text-tertiary line-through" : "text-text-primary"
                                        )}>
                                            {item.name}
                                        </span>
                                    </button>
                                ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

/**
 * Document Reminder Card
 */
interface DocumentReminderProps {
    documents: Array<{
        id: string;
        name: string;
        status: 'valid' | 'expiring_soon' | 'expired';
        expiryDate?: string;
    }>;
    className?: string;
}

export function DocumentReminder({ documents, className }: DocumentReminderProps) {
    return (
        <div className={cn("rounded-2xl bg-canvas-elevated border border-white/10 overflow-hidden shadow-xl", className)}>
            <div className="flex items-center gap-3 p-5 border-b border-white/5 bg-white/5">
                <div className="p-2 rounded-lg bg-brand-indigo/20">
                    <IdentificationBadge className="h-5 w-5 text-brand-indigo" weight="fill" />
                </div>
                <div>
                    <h3 className="font-bold text-text-primary">Travel Documents</h3>
                    <p className="text-xs text-text-tertiary">Passport & Insurance status</p>
                </div>
            </div>

            <div className="p-5 space-y-3">
                {documents.map((doc) => (
                    <div
                        key={doc.id}
                        className={cn(
                            "flex items-center justify-between p-4 rounded-xl border transition-all",
                            doc.status === 'valid' && "bg-emerald-500/5 border-emerald-500/10",
                            doc.status === 'expiring_soon' && "bg-amber-500/5 border-amber-500/10",
                            doc.status === 'expired' && "bg-red-500/5 border-red-500/10"
                        )}
                    >
                        <div className="flex items-center gap-3">
                            <div className={cn(
                                "h-8 w-8 rounded-lg flex items-center justify-center",
                                doc.status === 'valid' && "bg-emerald-500/20",
                                doc.status === 'expiring_soon' && "bg-amber-500/20",
                                doc.status === 'expired' && "bg-red-500/20"
                            )}>
                                <ShieldCheck className={cn(
                                    "h-4 w-4",
                                    doc.status === 'valid' && "text-emerald-400",
                                    doc.status === 'expiring_soon' && "text-amber-400",
                                    doc.status === 'expired' && "text-red-400"
                                )} weight="fill" />
                            </div>
                            <span className="text-sm font-medium text-text-primary">{doc.name}</span>
                        </div>
                        {doc.expiryDate && (
                            <div className="text-right">
                                <div className={cn(
                                    "text-[10px] font-bold uppercase tracking-wider mb-0.5",
                                    doc.status === 'valid' && "text-emerald-400/60",
                                    doc.status === 'expiring_soon' && "text-amber-400/60",
                                    doc.status === 'expired' && "text-red-400/60"
                                )}>
                                    {doc.status === 'expired' ? 'Status' : 'Expiry'}
                                </div>
                                <div className={cn(
                                    "text-xs font-semibold",
                                    doc.status === 'valid' && "text-emerald-400",
                                    doc.status === 'expiring_soon' && "text-amber-400",
                                    doc.status === 'expired' && "text-red-400"
                                )}>
                                    {doc.status === 'expired' ? 'Expired' : doc.expiryDate}
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

// Default checklist items for demo
export const defaultChecklistItems: ChecklistItem[] = [
    {
        id: 'visa',
        title: 'Visa Requirements',
        description: 'Check visa requirements for your destination',
        status: 'pending',
        category: 'visa',
        icon: IdentificationBadge,
    },
    {
        id: 'medical',
        title: 'Medical Requirements',
        description: 'Vaccinations and health precautions',
        status: 'warning',
        category: 'medical',
        icon: FirstAidKit,
    },
    {
        id: 'advisory',
        title: 'Travel Advisory',
        description: 'Check government travel advisories',
        status: 'completed',
        category: 'travel_advisory',
        icon: ShieldCheck,
    },
    {
        id: 'weather',
        title: 'Weather Check',
        description: 'Pack for expected weather conditions',
        status: 'pending',
        category: 'packing',
        icon: CloudRain,
    },
];
