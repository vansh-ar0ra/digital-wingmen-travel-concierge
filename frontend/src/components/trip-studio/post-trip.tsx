/**
 * Post-Trip Components
 * Trip recap, feedback collection, and preference extraction
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import {
    Star,
    Camera,
    MapPin,
    Airplane,
    Bed,
    Heart,
    ThumbsUp,
    ThumbsDown,
    PaperPlaneTilt,
    CheckCircle,
    Sparkle,
} from '@phosphor-icons/react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Trip Recap Card
 */
interface TripRecapProps {
    destination: string;
    dates: string;
    totalDays: number;
    placesVisited: number;
    photosCount?: number;
    highlights: string[];
    coverImage: string;
    className?: string;
}

export function TripRecap({
    destination,
    dates,
    totalDays,
    placesVisited,
    photosCount,
    highlights,
    coverImage,
    className,
}: TripRecapProps) {
    return (
        <div className={cn(
            "rounded-2xl overflow-hidden bg-canvas-elevated border border-white/10",
            className
        )}>
            {/* Cover Image */}
            <div className="relative h-48">
                <img
                    src={coverImage}
                    alt={destination}
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-canvas-base via-canvas-base/50 to-transparent" />

                <div className="absolute bottom-4 left-4 right-4">
                    <h2 className="text-2xl font-bold text-white mb-1">{destination}</h2>
                    <div className="text-sm text-white/80">{dates}</div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 p-4 border-b border-white/5">
                <div className="text-center">
                    <div className="text-2xl font-bold text-brand-indigo">{totalDays}</div>
                    <div className="text-xs text-text-tertiary">Days</div>
                </div>
                <div className="text-center">
                    <div className="text-2xl font-bold text-brand-indigo">{placesVisited}</div>
                    <div className="text-xs text-text-tertiary">Places</div>
                </div>
                <div className="text-center">
                    <div className="text-2xl font-bold text-brand-indigo">{photosCount || 0}</div>
                    <div className="text-xs text-text-tertiary">Photos</div>
                </div>
            </div>

            {/* Highlights */}
            <div className="p-4">
                <h3 className="text-sm font-medium text-text-secondary mb-3">Trip Highlights</h3>
                <div className="flex flex-wrap gap-2">
                    {highlights.map((highlight, index) => (
                        <span
                            key={index}
                            className="px-3 py-1 rounded-full bg-brand-indigo/10 text-brand-indigo text-xs"
                        >
                            {highlight}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}

/**
 * Star Rating Input
 */
interface StarRatingProps {
    value: number;
    onChange: (value: number) => void;
    size?: 'sm' | 'md' | 'lg';
}

export function StarRating({ value, onChange, size = 'md' }: StarRatingProps) {
    const [hoverValue, setHoverValue] = React.useState(0);

    const sizes = {
        sm: 'h-4 w-4',
        md: 'h-6 w-6',
        lg: 'h-8 w-8',
    };

    return (
        <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    onMouseEnter={() => setHoverValue(star)}
                    onMouseLeave={() => setHoverValue(0)}
                    onClick={() => onChange(star)}
                    className="transition-transform hover:scale-110"
                >
                    <Star
                        className={cn(
                            sizes[size],
                            star <= (hoverValue || value)
                                ? "text-amber-400"
                                : "text-white/20"
                        )}
                        weight={star <= (hoverValue || value) ? "fill" : "regular"}
                    />
                </button>
            ))}
        </div>
    );
}

/**
 * Feedback Collection Form
 */
interface FeedbackFormProps {
    onSubmit: (feedback: {
        overallRating: number;
        flightRating?: number;
        hotelRating?: number;
        highlights: string[];
        improvements: string;
        wouldRecommend: boolean;
    }) => void;
    className?: string;
}

export function FeedbackForm({ onSubmit, className }: FeedbackFormProps) {
    const [overallRating, setOverallRating] = React.useState(0);
    const [flightRating, setFlightRating] = React.useState(0);
    const [hotelRating, setHotelRating] = React.useState(0);
    const [selectedHighlights, setSelectedHighlights] = React.useState<string[]>([]);
    const [improvements, setImprovements] = React.useState('');
    const [wouldRecommend, setWouldRecommend] = React.useState<boolean | null>(null);
    const [isSubmitted, setIsSubmitted] = React.useState(false);

    const highlightOptions = [
        'Great destinations',
        'Smooth flights',
        'Amazing hotels',
        'Perfect itinerary',
        'Helpful recommendations',
        'Easy booking',
    ];

    const toggleHighlight = (highlight: string) => {
        setSelectedHighlights((prev) =>
            prev.includes(highlight)
                ? prev.filter((h) => h !== highlight)
                : [...prev, highlight]
        );
    };

    const handleSubmit = () => {
        if (overallRating === 0) return;

        onSubmit({
            overallRating,
            flightRating: flightRating || undefined,
            hotelRating: hotelRating || undefined,
            highlights: selectedHighlights,
            improvements,
            wouldRecommend: wouldRecommend ?? true,
        });
        setIsSubmitted(true);
    };

    if (isSubmitted) {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={cn(
                    "p-8 rounded-xl bg-canvas-elevated border border-white/10 text-center",
                    className
                )}
            >
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring" }}
                    className="h-16 w-16 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-4"
                >
                    <CheckCircle className="h-8 w-8 text-emerald-400" weight="fill" />
                </motion.div>
                <h3 className="text-xl font-semibold text-text-primary mb-2">Thank you for your feedback!</h3>
                <p className="text-text-secondary">Your input helps us create better travel experiences.</p>
            </motion.div>
        );
    }

    return (
        <div className={cn(
            "p-6 rounded-xl bg-canvas-elevated border border-white/10 space-y-6",
            className
        )}>
            <div className="flex items-center gap-2 mb-4">
                <Sparkle className="h-5 w-5 text-brand-indigo" weight="fill" />
                <h3 className="font-semibold text-text-primary">How was your trip?</h3>
            </div>

            {/* Overall Rating */}
            <div>
                <label className="block text-sm text-text-secondary mb-2">Overall Experience</label>
                <StarRating value={overallRating} onChange={setOverallRating} size="lg" />
            </div>

            {/* Component Ratings */}
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm text-text-secondary mb-2 flex items-center gap-1">
                        <Airplane className="h-4 w-4" /> Flights
                    </label>
                    <StarRating value={flightRating} onChange={setFlightRating} size="sm" />
                </div>
                <div>
                    <label className="block text-sm text-text-secondary mb-2 flex items-center gap-1">
                        <Bed className="h-4 w-4" /> Hotels
                    </label>
                    <StarRating value={hotelRating} onChange={setHotelRating} size="sm" />
                </div>
            </div>

            {/* Highlights */}
            <div>
                <label className="block text-sm text-text-secondary mb-2">What did you love?</label>
                <div className="flex flex-wrap gap-2">
                    {highlightOptions.map((highlight) => (
                        <button
                            key={highlight}
                            onClick={() => toggleHighlight(highlight)}
                            className={cn(
                                "px-3 py-1.5 rounded-full text-sm transition-all",
                                selectedHighlights.includes(highlight)
                                    ? "bg-brand-indigo text-white"
                                    : "bg-canvas-surface border border-white/10 text-text-secondary hover:border-white/20"
                            )}
                        >
                            {highlight}
                        </button>
                    ))}
                </div>
            </div>

            {/* Improvements */}
            <div>
                <label className="block text-sm text-text-secondary mb-2">Any suggestions for improvement?</label>
                <textarea
                    value={improvements}
                    onChange={(e) => setImprovements(e.target.value)}
                    placeholder="Tell us what could be better..."
                    className="w-full p-3 rounded-lg bg-canvas-surface border border-white/10 text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-brand-indigo resize-none"
                    rows={3}
                />
            </div>

            {/* Would Recommend */}
            <div>
                <label className="block text-sm text-text-secondary mb-2">Would you recommend Digital Wingmen?</label>
                <div className="flex gap-3">
                    <button
                        onClick={() => setWouldRecommend(true)}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-lg transition-all",
                            wouldRecommend === true
                                ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400"
                                : "bg-canvas-surface border border-white/10 text-text-secondary hover:border-white/20"
                        )}
                    >
                        <ThumbsUp className="h-5 w-5" weight={wouldRecommend === true ? "fill" : "regular"} />
                        Yes!
                    </button>
                    <button
                        onClick={() => setWouldRecommend(false)}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-lg transition-all",
                            wouldRecommend === false
                                ? "bg-red-500/20 border-red-500/50 text-red-400"
                                : "bg-canvas-surface border border-white/10 text-text-secondary hover:border-white/20"
                        )}
                    >
                        <ThumbsDown className="h-5 w-5" weight={wouldRecommend === false ? "fill" : "regular"} />
                        Not yet
                    </button>
                </div>
            </div>

            {/* Submit */}
            <button
                onClick={handleSubmit}
                disabled={overallRating === 0}
                className={cn(
                    "w-full py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2",
                    overallRating > 0
                        ? "bg-brand-indigo text-white hover:bg-brand-rose"
                        : "bg-canvas-surface text-text-tertiary cursor-not-allowed"
                )}
            >
                <PaperPlaneTilt className="h-5 w-5" weight="fill" />
                Submit Feedback
            </button>
        </div>
    );
}

/**
 * Preference Card (extracted preferences)
 */
interface PreferenceCardProps {
    preferences: {
        category: string;
        items: string[];
    }[];
    className?: string;
}

export function PreferenceCard({ preferences, className }: PreferenceCardProps) {
    return (
        <div className={cn(
            "p-4 rounded-xl bg-canvas-elevated border border-white/10",
            className
        )}>
            <div className="flex items-center gap-2 mb-4">
                <Heart className="h-5 w-5 text-brand-rose" weight="fill" />
                <h3 className="font-semibold text-text-primary">Your Travel Preferences</h3>
            </div>
            <p className="text-sm text-text-secondary mb-4">
                Based on your trip, we've learned these about you:
            </p>
            <div className="space-y-4">
                {preferences.map((pref) => (
                    <div key={pref.category}>
                        <div className="text-xs font-medium text-text-tertiary uppercase tracking-wider mb-2">
                            {pref.category}
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {pref.items.map((item) => (
                                <span
                                    key={item}
                                    className="px-2 py-1 rounded-full bg-brand-rose/10 text-brand-rose text-xs"
                                >
                                    {item}
                                </span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
