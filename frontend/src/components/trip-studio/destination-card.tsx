/**
 * Destination Card Component
 * Displays destination recommendations from place_agent
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import {
    MapPin,
    Star,
    Airplane,
    Heart,
    CaretRight,
} from '@phosphor-icons/react';
import { motion } from 'framer-motion';

export interface DestinationData {
    id: string;
    name: string;
    country: string;
    description: string;
    image: string;
    rating?: number;
    flightTime?: string;
    highlights?: string[];
    bestFor?: string[];
}

interface DestinationCardProps {
    destination: DestinationData;
    isSelected?: boolean;
    onSelect?: (destination: DestinationData) => void;
    className?: string;
}

export function DestinationCard({
    destination,
    isSelected = false,
    onSelect,
    className
}: DestinationCardProps) {
    const [isHovered, setIsHovered] = React.useState(false);
    const [isFavorite, setIsFavorite] = React.useState(false);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onClick={() => onSelect?.(destination)}
            className={cn(
                "relative group cursor-pointer rounded-xl overflow-hidden",
                "border-2 transition-all duration-300",
                isSelected
                    ? "border-brand-indigo shadow-glow"
                    : "border-white/10 hover:border-white/20",
                className
            )}
        >
            {/* Image */}
            <div className="relative h-48 overflow-hidden">
                <img
                    src={destination.image}
                    alt={destination.name}
                    className={cn(
                        "w-full h-full object-cover transition-transform duration-500",
                        isHovered && "scale-110"
                    )}
                />
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-canvas-base via-canvas-base/20 to-transparent" />

                {/* Favorite Button */}
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        setIsFavorite(!isFavorite);
                    }}
                    className="absolute top-3 right-3 p-2 rounded-full bg-canvas-base/50 backdrop-blur-sm hover:bg-canvas-base/80 transition-colors"
                >
                    <Heart
                        className={cn(
                            "h-4 w-4 transition-colors",
                            isFavorite ? "text-brand-rose" : "text-white"
                        )}
                        weight={isFavorite ? "fill" : "regular"}
                    />
                </button>

                {/* Rating Badge */}
                {destination.rating && (
                    <div className="absolute top-3 left-3 flex items-center gap-1 px-2 py-1 rounded-full bg-canvas-base/50 backdrop-blur-sm">
                        <Star className="h-3 w-3 text-amber-400" weight="fill" />
                        <span className="text-xs font-medium text-white">{destination.rating}</span>
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="p-4 bg-canvas-elevated">
                <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                        <h3 className="font-semibold text-text-primary text-lg">{destination.name}</h3>
                        <div className="flex items-center gap-1 text-text-secondary text-sm">
                            <MapPin className="h-3.5 w-3.5" weight="fill" />
                            <span>{destination.country}</span>
                        </div>
                    </div>
                    {destination.flightTime && (
                        <div className="flex items-center gap-1 text-text-tertiary text-xs">
                            <Airplane className="h-3.5 w-3.5" />
                            <span>{destination.flightTime}</span>
                        </div>
                    )}
                </div>

                <p className="text-sm text-text-secondary line-clamp-2 mb-3">
                    {destination.description}
                </p>

                {/* Tags */}
                {destination.bestFor && destination.bestFor.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {destination.bestFor.slice(0, 3).map((tag) => (
                            <span
                                key={tag}
                                className="px-2 py-0.5 rounded-full bg-brand-indigo/10 text-brand-indigo text-xs"
                            >
                                {tag}
                            </span>
                        ))}
                    </div>
                )}

                {/* Select Indicator */}
                {isSelected && (
                    <div className="absolute bottom-4 right-4 flex items-center gap-1 text-brand-indigo text-sm font-medium">
                        <span>Selected</span>
                        <CaretRight className="h-4 w-4" weight="bold" />
                    </div>
                )}
            </div>
        </motion.div>
    );
}

/**
 * Destination Grid - displays multiple destination cards
 */
interface DestinationGridProps {
    destinations: DestinationData[];
    selectedId?: string;
    onSelect?: (destination: DestinationData) => void;
    className?: string;
}

export function DestinationGrid({
    destinations,
    selectedId,
    onSelect,
    className
}: DestinationGridProps) {
    if (destinations.length === 0) {
        return (
            <div className="text-center py-8 text-text-secondary">
                <MapPin className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No destinations found. Try a different search.</p>
            </div>
        );
    }

    return (
        <div className={cn(
            "grid gap-4",
            destinations.length === 1 ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2",
            className
        )}>
            {destinations.map((destination, index) => (
                <motion.div
                    key={destination.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                >
                    <DestinationCard
                        destination={destination}
                        isSelected={destination.id === selectedId}
                        onSelect={onSelect}
                    />
                </motion.div>
            ))}
        </div>
    );
}
