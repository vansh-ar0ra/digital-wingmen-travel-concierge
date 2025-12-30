"use client";

/**
 * Activity Palette - Draggable library of activities and meals
 * Items are filtered based on selected Layer 1 location
 */

import * as React from "react";
import { motion } from "framer-motion";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "@/lib/utils";
import {
    Clock,
    CurrencyDollar,
    ForkKnife,
    Mountains,
    Eye,
    Sparkle,
    Leaf,
    Egg,
    Hamburger,
    Coffee,
} from "@phosphor-icons/react";
import type { ItineraryActivity, ItineraryMeal, ActivityType, MealType } from "@/types/calendar.types";
import {
    MOCK_ACTIVITIES,
    MOCK_MEALS,
    getActivityBorderColor,
    getMealBorderColor,
    formatDuration,
    getActivitiesForLocation,
    getMealsForLocation,
} from "@/data/itinerary-mock-data";

// ======================================
// TYPE ICONS
// ======================================
const ActivityTypeIcons: Record<ActivityType, React.ReactNode> = {
    adventure: <Mountains className="h-4 w-4" />,
    sightseeing: <Eye className="h-4 w-4" />,
    wildcard: <Sparkle className="h-4 w-4" />,
};

const MealTypeIcons: Record<MealType, React.ReactNode> = {
    vegan: <Leaf className="h-4 w-4" />,
    vegetarian: <Egg className="h-4 w-4" />,
    meat: <Hamburger className="h-4 w-4" />,
    impromptu: <Coffee className="h-4 w-4" />,
};

// ======================================
// DRAGGABLE ACTIVITY CARD
// ======================================
interface DraggableActivityCardProps {
    activity: ItineraryActivity;
}

function DraggableActivityCard({ activity }: DraggableActivityCardProps) {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: `activity-${activity.id}`,
        data: {
            type: 'activity',
            item: activity,
        },
    });

    const borderColor = getActivityBorderColor(activity.type);

    return (
        <motion.div
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            className={cn(
                "p-3 rounded-lg cursor-grab active:cursor-grabbing",
                "bg-canvas-surface border-2 transition-colors",
                "hover:bg-canvas-highlight",
                borderColor,
                isDragging && "opacity-50 scale-95",
            )}
            style={{
                transform: CSS.Translate.toString(transform),
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
        >
            <div className="flex gap-3">
                {activity.image && (
                    <img
                        src={activity.image}
                        alt=""
                        className="w-16 h-16 object-cover rounded-md flex-none"
                    />
                )}
                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                        <div className="text-sm font-medium text-text-primary line-clamp-1">
                            {activity.title}
                        </div>
                        <div className="flex-none text-text-tertiary">
                            {ActivityTypeIcons[activity.type]}
                        </div>
                    </div>

                    {activity.description && (
                        <p className="text-xs text-text-secondary line-clamp-2 mt-0.5">
                            {activity.description}
                        </p>
                    )}

                    <div className="flex items-center gap-3 mt-2 text-xs text-text-tertiary">
                        <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDuration(activity.duration)}
                        </span>
                        {activity.price !== undefined && activity.price > 0 && (
                            <span className="flex items-center gap-0.5">
                                <CurrencyDollar className="h-3 w-3" />
                                {activity.price}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

// ======================================
// DRAGGABLE MEAL CARD
// ======================================
interface DraggableMealCardProps {
    meal: ItineraryMeal;
}

function DraggableMealCard({ meal }: DraggableMealCardProps) {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: `meal-${meal.id}`,
        data: {
            type: 'meal',
            item: meal,
        },
    });

    const borderColor = getMealBorderColor(meal.type);

    return (
        <motion.div
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            className={cn(
                "p-3 rounded-lg cursor-grab active:cursor-grabbing",
                "bg-canvas-surface border-2 transition-colors",
                "hover:bg-canvas-highlight",
                borderColor,
                isDragging && "opacity-50 scale-95",
            )}
            style={{
                transform: CSS.Translate.toString(transform),
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
        >
            <div className="flex gap-3">
                {meal.image && (
                    <img
                        src={meal.image}
                        alt=""
                        className="w-16 h-16 object-cover rounded-md flex-none"
                    />
                )}
                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                        <div className="text-sm font-medium text-text-primary line-clamp-1">
                            {meal.title}
                        </div>
                        <div className="flex-none text-text-tertiary">
                            {MealTypeIcons[meal.type]}
                        </div>
                    </div>

                    {meal.description && (
                        <p className="text-xs text-text-secondary line-clamp-2 mt-0.5">
                            {meal.description}
                        </p>
                    )}

                    <div className="flex items-center gap-3 mt-2 text-xs text-text-tertiary">
                        <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDuration(meal.duration)}
                        </span>
                        {meal.price !== undefined && meal.price > 0 && (
                            <span className="flex items-center gap-0.5">
                                <CurrencyDollar className="h-3 w-3" />
                                {meal.price}
                            </span>
                        )}
                        {meal.price === 0 && (
                            <span className="text-green-400">Included</span>
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

// ======================================
// EMPTY STATE
// ======================================
function EmptyState({ message }: { message: string }) {
    return (
        <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-3">
                <Eye className="h-6 w-6 text-text-tertiary" />
            </div>
            <p className="text-sm text-text-tertiary max-w-[200px]">
                {message}
            </p>
        </div>
    );
}

// ======================================
// MAIN ACTIVITY PALETTE COMPONENT
// ======================================
interface ActivityPaletteProps {
    selectedLocationId: string | null;
    selectedLocationName?: string;
}

export function ActivityPalette({
    selectedLocationId,
    selectedLocationName
}: ActivityPaletteProps) {
    const [activeTab, setActiveTab] = React.useState<'activities' | 'meals'>('activities');

    // Filter items based on selected location
    const filteredActivities = selectedLocationId
        ? getActivitiesForLocation(selectedLocationId)
        : MOCK_ACTIVITIES;

    const filteredMeals = selectedLocationId
        ? getMealsForLocation(selectedLocationId)
        : MOCK_MEALS;

    const currentItems = activeTab === 'activities' ? filteredActivities : filteredMeals;

    return (
        <div className="bg-canvas-surface rounded-xl border border-white/5 overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3 border-b border-white/5">
                <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium text-text-secondary uppercase tracking-wide">
                        {activeTab === 'activities' ? 'Activities' : 'Meals'}
                    </h4>
                    <ForkKnife className="h-5 w-5 text-text-tertiary" />
                </div>
                {selectedLocationName && (
                    <p className="text-xs text-brand-indigo mt-0.5">
                        Showing options for {selectedLocationName}
                    </p>
                )}
            </div>

            {/* Tabs */}
            <div className="flex border-b border-white/5">
                <button
                    type="button"
                    onClick={() => setActiveTab('activities')}
                    className={cn(
                        "flex-1 px-4 py-2.5 text-sm font-medium transition-colors",
                        activeTab === 'activities'
                            ? "text-brand-indigo border-b-2 border-brand-indigo"
                            : "text-text-secondary hover:text-text-primary",
                    )}
                >
                    Activities
                    <span className="ml-1.5 text-xs text-text-tertiary">
                        ({filteredActivities.length})
                    </span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('meals')}
                    className={cn(
                        "flex-1 px-4 py-2.5 text-sm font-medium transition-colors",
                        activeTab === 'meals'
                            ? "text-brand-indigo border-b-2 border-brand-indigo"
                            : "text-text-secondary hover:text-text-primary",
                    )}
                >
                    Meals
                    <span className="ml-1.5 text-xs text-text-tertiary">
                        ({filteredMeals.length})
                    </span>
                </button>
            </div>

            {/* Content */}
            <div className="p-3 max-h-[400px] overflow-y-auto">
                {currentItems.length === 0 ? (
                    <EmptyState
                        message={
                            selectedLocationId
                                ? "No options available for this location"
                                : "Select a location on the canvas to see options"
                        }
                    />
                ) : (
                    <div className="space-y-2">
                        {activeTab === 'activities'
                            ? filteredActivities.map((activity) => (
                                <DraggableActivityCard
                                    key={activity.id}
                                    activity={activity}
                                />
                            ))
                            : filteredMeals.map((meal) => (
                                <DraggableMealCard
                                    key={meal.id}
                                    meal={meal}
                                />
                            ))
                        }
                    </div>
                )}
            </div>

            {/* Legend */}
            <div className="px-3 py-2 border-t border-white/5 bg-white/[0.02]">
                <p className="text-xs text-text-tertiary mb-2">Border colors:</p>
                {activeTab === 'activities' ? (
                    <div className="flex flex-wrap gap-2 text-xs">
                        <span className="flex items-center gap-1">
                            <span className="w-2 h-2 rounded bg-orange-500" /> Adventure
                        </span>
                        <span className="flex items-center gap-1">
                            <span className="w-2 h-2 rounded bg-blue-400" /> Sightseeing
                        </span>
                        <span className="flex items-center gap-1">
                            <span className="w-2 h-2 rounded bg-amber-400" /> Wildcard
                        </span>
                    </div>
                ) : (
                    <div className="flex flex-wrap gap-2 text-xs">
                        <span className="flex items-center gap-1">
                            <span className="w-2 h-2 rounded bg-green-500" /> Vegan
                        </span>
                        <span className="flex items-center gap-1">
                            <span className="w-2 h-2 rounded bg-yellow-400" /> Vegetarian
                        </span>
                        <span className="flex items-center gap-1">
                            <span className="w-2 h-2 rounded bg-red-500" /> Meat
                        </span>
                        <span className="flex items-center gap-1">
                            <span className="w-2 h-2 rounded border border-dashed border-gray-500" /> Impromptu
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}
