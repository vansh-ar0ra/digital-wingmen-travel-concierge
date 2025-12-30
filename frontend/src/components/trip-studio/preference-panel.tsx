/**
 * Preference Persistence Panel
 * Displays memorize tool feedback and learned preferences
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Brain,
    Heart,
    Sparkle,
    Check,
    X,
    Plus,
    Tag,
    ArrowsClockwise,
    Lightbulb,
    ThumbsUp,
    ThumbsDown,
    PencilSimple,
    Trash,
} from '@phosphor-icons/react';

// Preference Types
export type PreferenceSource = 'explicit' | 'inferred' | 'feedback';
export type PreferenceCategory = 'cuisine' | 'activities' | 'accommodation' | 'travel_style' | 'budget' | 'timing';

export interface LearnedPreference {
    id: string;
    category: PreferenceCategory;
    value: string;
    confidence: number; // 0-1
    source: PreferenceSource;
    lastUpdated: Date;
    usageCount?: number;
}

export interface PreferenceFeedback {
    id: string;
    type: 'learned' | 'applied' | 'suggested';
    message: string;
    preferences: string[];
    timestamp: Date;
    accepted?: boolean;
}

// Category Configuration
const categoryConfig: Record<PreferenceCategory, {
    label: string;
    color: string;
    bg: string;
}> = {
    cuisine: { label: 'Cuisine', color: 'text-orange-400', bg: 'bg-orange-500/10' },
    activities: { label: 'Activities', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    accommodation: { label: 'Stay', color: 'text-purple-400', bg: 'bg-purple-500/10' },
    travel_style: { label: 'Style', color: 'text-blue-400', bg: 'bg-blue-500/10' },
    budget: { label: 'Budget', color: 'text-amber-400', bg: 'bg-amber-500/10' },
    timing: { label: 'Timing', color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
};

/**
 * Preference Tag
 */
interface PreferenceTagProps {
    preference: LearnedPreference;
    onRemove?: () => void;
    onEdit?: () => void;
    compact?: boolean;
}

function PreferenceTag({ preference, onRemove, onEdit, compact = false }: PreferenceTagProps) {
    const config = categoryConfig[preference.category];

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={cn(
                "group flex items-center gap-2 rounded-full border transition-all",
                config.bg,
                `border-${config.color.replace('text-', '')}/30`,
                compact ? "px-2 py-1" : "px-3 py-1.5"
            )}
        >
            {/* Confidence Indicator */}
            {!compact && preference.confidence < 0.8 && (
                <div
                    className={cn("h-1.5 w-1.5 rounded-full",
                        preference.confidence > 0.5 ? 'bg-amber-400' : 'bg-red-400'
                    )}
                    title={`${Math.round(preference.confidence * 100)}% confidence`}
                />
            )}

            <span className={cn("font-medium", config.color, compact ? "text-xs" : "text-sm")}>
                {preference.value}
            </span>

            {/* Source Badge */}
            {!compact && preference.source === 'inferred' && (
                <Sparkle className="h-3 w-3 text-brand-indigo" weight="fill" />
            )}

            {/* Actions */}
            {(onRemove || onEdit) && !compact && (
                <div className="hidden group-hover:flex items-center gap-1 ml-1">
                    {onEdit && (
                        <button onClick={onEdit} className="text-text-tertiary hover:text-text-primary">
                            <PencilSimple className="h-3 w-3" />
                        </button>
                    )}
                    {onRemove && (
                        <button onClick={onRemove} className="text-text-tertiary hover:text-red-400">
                            <X className="h-3 w-3" />
                        </button>
                    )}
                </div>
            )}
        </motion.div>
    );
}

/**
 * Learning Notification (toast-like)
 */
interface LearningNotificationProps {
    feedback: PreferenceFeedback;
    onAccept?: () => void;
    onReject?: () => void;
    onDismiss?: () => void;
}

export function LearningNotification({ feedback, onAccept, onReject, onDismiss }: LearningNotificationProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 max-w-md w-full mx-4 p-4 rounded-xl bg-canvas-elevated border border-brand-indigo/30 shadow-xl z-50"
        >
            <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-full bg-brand-indigo/20 flex items-center justify-center flex-shrink-0">
                    <Brain className="h-5 w-5 text-brand-indigo" weight="fill" />
                </div>
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-text-primary">Learning from you</span>
                        <Sparkle className="h-3 w-3 text-brand-indigo animate-pulse" weight="fill" />
                    </div>
                    <p className="text-sm text-text-secondary">{feedback.message}</p>

                    {/* Preferences */}
                    <div className="flex flex-wrap gap-1 mt-2">
                        {feedback.preferences.map((pref, i) => (
                            <span key={i} className="px-2 py-0.5 rounded-full bg-brand-indigo/10 text-brand-indigo text-xs font-medium">
                                {pref}
                            </span>
                        ))}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 mt-3">
                        {onAccept && (
                            <button
                                onClick={onAccept}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-indigo text-white text-xs font-medium hover:bg-brand-indigo/90 transition-colors"
                            >
                                <ThumbsUp className="h-3.5 w-3.5" />
                                That's right
                            </button>
                        )}
                        {onReject && (
                            <button
                                onClick={onReject}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-canvas-surface text-text-secondary text-xs font-medium hover:text-text-primary transition-colors"
                            >
                                <ThumbsDown className="h-3.5 w-3.5" />
                                Not quite
                            </button>
                        )}
                    </div>
                </div>

                {onDismiss && (
                    <button onClick={onDismiss} className="text-text-tertiary hover:text-text-primary">
                        <X className="h-4 w-4" />
                    </button>
                )}
            </div>
        </motion.div>
    );
}

/**
 * Preference Profile Panel
 */
interface PreferenceProfileProps {
    preferences: LearnedPreference[];
    onRemove?: (id: string) => void;
    onEdit?: (id: string) => void;
    onAddPreference?: (category: PreferenceCategory) => void;
    isLoading?: boolean;
    className?: string;
}

export function PreferenceProfile({
    preferences,
    onRemove,
    onEdit,
    onAddPreference,
    isLoading = false,
    className,
}: PreferenceProfileProps) {
    // Group by category
    const grouped = React.useMemo(() => {
        return preferences.reduce((acc, pref) => {
            if (!acc[pref.category]) acc[pref.category] = [];
            acc[pref.category].push(pref);
            return acc;
        }, {} as Record<PreferenceCategory, LearnedPreference[]>);
    }, [preferences]);

    const inferredCount = preferences.filter(p => p.source === 'inferred').length;
    const totalConfidence = preferences.length > 0
        ? Math.round(preferences.reduce((acc, p) => acc + p.confidence, 0) / preferences.length * 100)
        : 0;

    return (
        <div className={cn("space-y-4", className)}>
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Brain className="h-5 w-5 text-brand-indigo" weight="fill" />
                    <h2 className="font-semibold text-text-primary">Your Travel Profile</h2>
                </div>
                <div className="flex items-center gap-2 text-xs text-text-tertiary">
                    <span>{preferences.length} preferences</span>
                    {inferredCount > 0 && (
                        <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-indigo/10 text-brand-indigo">
                            <Sparkle className="h-3 w-3" weight="fill" />
                            {inferredCount} learned
                        </span>
                    )}
                </div>
            </div>

            {/* Profile Strength */}
            <div className="p-3 rounded-xl bg-gradient-to-r from-brand-indigo/10 to-brand-rose/5 border border-brand-indigo/20">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-text-secondary">Profile Strength</span>
                    <span className="text-sm font-bold text-brand-indigo">{totalConfidence}%</span>
                </div>
                <div className="h-2 bg-canvas-surface rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${totalConfidence}%` }}
                        transition={{ duration: 0.5 }}
                        className="h-full bg-gradient-to-r from-brand-indigo to-brand-rose rounded-full"
                    />
                </div>
                <p className="text-xs text-text-tertiary mt-2">
                    <Lightbulb className="inline h-3 w-3 mr-1" />
                    The more you use Digital Wingmen, the better we understand your preferences
                </p>
            </div>

            {/* Categories */}
            <div className="space-y-4">
                {(Object.keys(categoryConfig) as PreferenceCategory[]).map((category) => {
                    const config = categoryConfig[category];
                    const categoryPrefs = grouped[category] || [];

                    return (
                        <div key={category}>
                            <div className="flex items-center justify-between mb-2">
                                <h3 className={cn("text-sm font-medium", config.color)}>{config.label}</h3>
                                {onAddPreference && (
                                    <button
                                        onClick={() => onAddPreference(category)}
                                        className="text-text-tertiary hover:text-text-primary transition-colors"
                                    >
                                        <Plus className="h-4 w-4" />
                                    </button>
                                )}
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {categoryPrefs.length > 0 ? (
                                    <AnimatePresence mode="popLayout">
                                        {categoryPrefs.map((pref) => (
                                            <PreferenceTag
                                                key={pref.id}
                                                preference={pref}
                                                onRemove={onRemove ? () => onRemove(pref.id) : undefined}
                                                onEdit={onEdit ? () => onEdit(pref.id) : undefined}
                                            />
                                        ))}
                                    </AnimatePresence>
                                ) : (
                                    <span className="text-xs text-text-tertiary italic">No preferences yet</span>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Footer */}
            <div className="text-xs text-text-tertiary text-center pt-2 border-t border-white/5">
                Powered by memorize tool • Your preferences help personalize recommendations
            </div>
        </div>
    );
}

/**
 * Mock preferences
 */
export const mockLearnedPreferences: LearnedPreference[] = [
    { id: 'p1', category: 'cuisine', value: 'Japanese', confidence: 0.95, source: 'explicit', lastUpdated: new Date(), usageCount: 5 },
    { id: 'p2', category: 'cuisine', value: 'Sushi', confidence: 0.88, source: 'inferred', lastUpdated: new Date() },
    { id: 'p3', category: 'cuisine', value: 'Ramen', confidence: 0.75, source: 'inferred', lastUpdated: new Date() },
    { id: 'p4', category: 'activities', value: 'Museums', confidence: 0.92, source: 'explicit', lastUpdated: new Date() },
    { id: 'p5', category: 'activities', value: 'Photography', confidence: 0.85, source: 'inferred', lastUpdated: new Date() },
    { id: 'p6', category: 'accommodation', value: 'Luxury', confidence: 0.90, source: 'explicit', lastUpdated: new Date() },
    { id: 'p7', category: 'accommodation', value: 'City Center', confidence: 0.78, source: 'inferred', lastUpdated: new Date() },
    { id: 'p8', category: 'travel_style', value: 'Cultural Immersion', confidence: 0.82, source: 'inferred', lastUpdated: new Date() },
    { id: 'p9', category: 'budget', value: 'Mid-range to High', confidence: 0.70, source: 'inferred', lastUpdated: new Date() },
];

export const mockPreferenceFeedback: PreferenceFeedback = {
    id: 'fb1',
    type: 'learned',
    message: 'Based on your recent bookings, I noticed you prefer:',
    preferences: ['Luxury stays', 'City center locations', 'Japanese cuisine'],
    timestamp: new Date(),
};
