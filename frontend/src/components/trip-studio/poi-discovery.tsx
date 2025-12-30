/**
 * POI Discovery Panel
 * Rich activity discovery from poi_agent with categories, filters, and drag-to-calendar
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useDraggable } from '@dnd-kit/core';
import {
    MapPin,
    Star,
    Clock,
    Ticket,
    ForkKnife,
    Storefront,
    Mountains,
    Buildings,
    Sparkle,
    Heart,
    Plus,
    CaretRight,
    DotsSixVertical,
    MagnifyingGlass,
    FunnelSimple,
    X,
} from '@phosphor-icons/react';

// POI Types from backend
export interface POIData {
    id: string;
    name: string;
    category: 'attraction' | 'restaurant' | 'shopping' | 'nature' | 'culture' | 'entertainment';
    description: string;
    rating?: number;
    reviewCount?: number;
    priceLevel?: 1 | 2 | 3 | 4;
    duration?: string;
    address?: string;
    image?: string;
    tags?: string[];
    openNow?: boolean;
    distance?: string;
}

// Category Configuration
const categoryConfig: Record<string, {
    icon: React.ElementType;
    label: string;
    color: string;
    bg: string;
}> = {
    attraction: { icon: MapPin, label: 'Attractions', color: 'text-blue-400', bg: 'bg-blue-500/10' },
    restaurant: { icon: ForkKnife, label: 'Dining', color: 'text-orange-400', bg: 'bg-orange-500/10' },
    shopping: { icon: Storefront, label: 'Shopping', color: 'text-pink-400', bg: 'bg-pink-500/10' },
    nature: { icon: Mountains, label: 'Nature', color: 'text-green-400', bg: 'bg-green-500/10' },
    culture: { icon: Buildings, label: 'Culture', color: 'text-purple-400', bg: 'bg-purple-500/10' },
    entertainment: { icon: Sparkle, label: 'Entertainment', color: 'text-amber-400', bg: 'bg-amber-500/10' },
};

/**
 * Draggable POI Card (for calendar integration)
 */
interface DraggablePOICardProps {
    poi: POIData;
    onAddToItinerary?: (poi: POIData) => void;
    onFavorite?: (poi: POIData) => void;
    isFavorite?: boolean;
}

export function DraggablePOICard({ poi, onAddToItinerary, onFavorite, isFavorite }: DraggablePOICardProps) {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: `poi-${poi.id}`,
        data: {
            type: 'poi',
            id: poi.id,
            title: poi.name,
            category: poi.category,
            duration: poi.duration,
        },
    });

    const config = categoryConfig[poi.category] || categoryConfig.attraction;
    const Icon = config.icon;

    const style = transform ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    } : undefined;

    return (
        <motion.div
            ref={setNodeRef}
            style={style}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: isDragging ? 0.5 : 1, y: 0 }}
            className={cn(
                "group relative rounded-xl border overflow-hidden transition-all",
                "bg-canvas-elevated border-white/10 hover:border-brand-indigo/50",
                isDragging && "ring-2 ring-brand-indigo shadow-lg"
            )}
        >
            {/* Drag Handle */}
            <div
                {...listeners}
                {...attributes}
                className="absolute left-0 top-0 bottom-0 w-8 flex items-center justify-center cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-r from-white/5 to-transparent"
            >
                <DotsSixVertical className="h-4 w-4 text-text-tertiary" weight="bold" />
            </div>

            <div className="p-4 pl-8">
                {/* Header */}
                <div className="flex items-start gap-3">
                    <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0", config.bg)}>
                        <Icon className={cn("h-5 w-5", config.color)} weight="fill" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-text-primary truncate">{poi.name}</h4>
                        <div className="flex items-center gap-2 text-sm text-text-secondary">
                            <span className={config.color}>{config.label}</span>
                            {poi.duration && (
                                <>
                                    <span className="text-text-tertiary">•</span>
                                    <span className="flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        {poi.duration}
                                    </span>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Rating */}
                    {poi.rating && (
                        <div className="flex items-center gap-1 text-amber-400">
                            <Star className="h-4 w-4" weight="fill" />
                            <span className="text-sm font-medium">{poi.rating}</span>
                        </div>
                    )}
                </div>

                {/* Description */}
                <p className="text-sm text-text-tertiary mt-2 line-clamp-2">{poi.description}</p>

                {/* Tags */}
                {poi.tags && poi.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-3">
                        {poi.tags.slice(0, 3).map((tag) => (
                            <span key={tag} className="px-2 py-0.5 rounded-full bg-canvas-surface text-text-tertiary text-xs">
                                {tag}
                            </span>
                        ))}
                    </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/5">
                    <button
                        onClick={() => onAddToItinerary?.(poi)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-indigo/10 text-brand-indigo text-sm font-medium hover:bg-brand-indigo/20 transition-colors"
                    >
                        <Plus className="h-4 w-4" />
                        Add to Itinerary
                    </button>
                    <button
                        onClick={() => onFavorite?.(poi)}
                        className={cn(
                            "p-1.5 rounded-lg transition-colors",
                            isFavorite ? "text-rose-400 bg-rose-400/10" : "text-text-tertiary hover:text-rose-400"
                        )}
                    >
                        <Heart className="h-4 w-4" weight={isFavorite ? 'fill' : 'regular'} />
                    </button>
                </div>
            </div>
        </motion.div>
    );
}

/**
 * POI Discovery Panel
 */
interface POIDiscoveryPanelProps {
    pois: POIData[];
    destination?: string;
    isLoading?: boolean;
    onAddToItinerary?: (poi: POIData) => void;
    onFavorite?: (poi: POIData) => void;
    favorites?: string[];
    className?: string;
}

export function POIDiscoveryPanel({
    pois,
    destination,
    isLoading = false,
    onAddToItinerary,
    onFavorite,
    favorites = [],
    className,
}: POIDiscoveryPanelProps) {
    const [searchQuery, setSearchQuery] = React.useState('');
    const [selectedCategory, setSelectedCategory] = React.useState<string | null>(null);
    const [showFilters, setShowFilters] = React.useState(false);

    // Filter POIs
    const filteredPOIs = React.useMemo(() => {
        return pois.filter((poi) => {
            const matchesSearch = !searchQuery ||
                poi.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                poi.description.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesCategory = !selectedCategory || poi.category === selectedCategory;
            return matchesSearch && matchesCategory;
        });
    }, [pois, searchQuery, selectedCategory]);

    // Group by category
    const groupedPOIs = React.useMemo(() => {
        if (selectedCategory) {
            return { [selectedCategory]: filteredPOIs };
        }
        return filteredPOIs.reduce((acc, poi) => {
            if (!acc[poi.category]) acc[poi.category] = [];
            acc[poi.category].push(poi);
            return acc;
        }, {} as Record<string, POIData[]>);
    }, [filteredPOIs, selectedCategory]);

    return (
        <div className={cn("space-y-4", className)}>
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-text-primary">Discover Activities</h2>
                    {destination && (
                        <p className="text-sm text-text-secondary">
                            Explore things to do in <span className="text-brand-indigo">{destination}</span>
                        </p>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-text-tertiary">{filteredPOIs.length} activities</span>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={cn(
                            "p-2 rounded-lg transition-colors",
                            showFilters ? "bg-brand-indigo/20 text-brand-indigo" : "text-text-secondary hover:text-text-primary"
                        )}
                    >
                        <FunnelSimple className="h-4 w-4" />
                    </button>
                </div>
            </div>

            {/* Search & Filters */}
            <AnimatePresence>
                {showFilters && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="space-y-3 pb-2">
                            {/* Search */}
                            <div className="relative">
                                <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search activities..."
                                    className="w-full pl-10 pr-4 py-2 rounded-lg bg-canvas-surface border border-white/10 text-text-primary placeholder:text-text-tertiary text-sm focus:outline-none focus:border-brand-indigo/50"
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery('')}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-primary"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                )}
                            </div>

                            {/* Category Pills */}
                            <div className="flex flex-wrap gap-2">
                                {Object.entries(categoryConfig).map(([key, config]) => {
                                    const Icon = config.icon;
                                    const isSelected = selectedCategory === key;
                                    return (
                                        <button
                                            key={key}
                                            onClick={() => setSelectedCategory(isSelected ? null : key)}
                                            className={cn(
                                                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all",
                                                isSelected
                                                    ? `${config.bg} ${config.color}`
                                                    : "bg-canvas-surface text-text-secondary hover:text-text-primary"
                                            )}
                                        >
                                            <Icon className="h-3.5 w-3.5" />
                                            {config.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Loading State */}
            {isLoading && (
                <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="rounded-xl bg-canvas-surface p-4 animate-pulse">
                            <div className="flex gap-3">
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

            {/* POI List */}
            {!isLoading && (
                <div className="space-y-6">
                    {Object.entries(groupedPOIs).map(([category, categoryPOIs]) => (
                        <div key={category}>
                            {!selectedCategory && (
                                <div className="flex items-center gap-2 mb-3">
                                    {React.createElement(categoryConfig[category]?.icon || MapPin, {
                                        className: cn("h-4 w-4", categoryConfig[category]?.color || 'text-text-secondary'),
                                        weight: 'fill'
                                    })}
                                    <h3 className="text-sm font-medium text-text-secondary">
                                        {categoryConfig[category]?.label || category}
                                    </h3>
                                    <span className="text-xs text-text-tertiary">({categoryPOIs.length})</span>
                                </div>
                            )}
                            <div className="space-y-3">
                                {categoryPOIs.map((poi) => (
                                    <DraggablePOICard
                                        key={poi.id}
                                        poi={poi}
                                        onAddToItinerary={onAddToItinerary}
                                        onFavorite={onFavorite}
                                        isFavorite={favorites.includes(poi.id)}
                                    />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Empty State */}
            {!isLoading && filteredPOIs.length === 0 && (
                <div className="text-center py-8">
                    <MapPin className="h-10 w-10 mx-auto text-text-tertiary mb-3" />
                    <p className="text-sm text-text-secondary">No activities found</p>
                    <p className="text-xs text-text-tertiary mt-1">Try adjusting your filters</p>
                </div>
            )}

            {/* Tip */}
            <div className="text-xs text-text-tertiary text-center pt-2 border-t border-white/5">
                💡 Tip: Drag activities to your itinerary to schedule them
            </div>
        </div>
    );
}

/**
 * Mock POI data from poi_agent
 */
export const mockPOIs: POIData[] = [
    {
        id: 'poi-1',
        name: 'Senso-ji Temple',
        category: 'culture',
        description: 'Tokyo\'s oldest temple with iconic red gate and traditional shopping street.',
        rating: 4.7,
        reviewCount: 45000,
        duration: '2-3 hours',
        tags: ['Historic', 'Photography', 'Free Entry'],
        openNow: true,
    },
    {
        id: 'poi-2',
        name: 'TeamLab Borderless',
        category: 'entertainment',
        description: 'Immersive digital art museum with stunning interactive installations.',
        rating: 4.8,
        reviewCount: 23000,
        duration: '3-4 hours',
        priceLevel: 3,
        tags: ['Art', 'Interactive', 'Must-See'],
    },
    {
        id: 'poi-3',
        name: 'Tsukiji Outer Market',
        category: 'restaurant',
        description: 'Famous seafood market with fresh sushi and Japanese street food.',
        rating: 4.6,
        reviewCount: 18000,
        duration: '2 hours',
        tags: ['Seafood', 'Sushi', 'Local'],
    },
    {
        id: 'poi-4',
        name: 'Shibuya Crossing',
        category: 'attraction',
        description: 'World\'s busiest pedestrian crossing and iconic Tokyo landmark.',
        rating: 4.5,
        reviewCount: 52000,
        duration: '30 min',
        tags: ['Photography', 'Free', 'Iconic'],
        openNow: true,
    },
    {
        id: 'poi-5',
        name: 'Shinjuku Gyoen',
        category: 'nature',
        description: 'Beautiful national garden with Japanese, French, and English gardens.',
        rating: 4.7,
        reviewCount: 15000,
        duration: '2 hours',
        priceLevel: 1,
        tags: ['Gardens', 'Peaceful', 'Cherry Blossoms'],
    },
    {
        id: 'poi-6',
        name: 'Ginza Shopping District',
        category: 'shopping',
        description: 'Upscale shopping area with luxury brands and department stores.',
        rating: 4.4,
        reviewCount: 12000,
        duration: '3+ hours',
        priceLevel: 4,
        tags: ['Luxury', 'Shopping', 'Fashion'],
    },
];
