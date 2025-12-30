"use client";

import * as React from "react";
import { motion, useMotionValue, useTransform, AnimatePresence, PanInfo, animate } from "framer-motion";
import { Heart, X, MapPin, Star, Mountains, CaretLeft, CaretRight, ThumbsUp } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export interface SwipeCardData {
    id: string;
    name: string;
    country: string;
    emoji: string;
    image: string;
    description: string;
    highlights: string[];
    rating: number;
}

interface SwipeCardProps {
    card: SwipeCardData;
    onSwipe: (direction: "left" | "right", card: SwipeCardData) => void;
    isTop: boolean;
    index: number;
    isExiting?: boolean;
    exitDirection?: "left" | "right" | null;
}

export function SwipeCard({ card, onSwipe, isTop, index, isExiting = false, exitDirection = null }: SwipeCardProps) {
    const x = useMotionValue(0);
    
    // Animate card out when programmatically swiped
    React.useEffect(() => {
        if (isExiting && isTop && exitDirection) {
            const targetX = exitDirection === "right" ? 300 : -300;
            // Use animate for smooth transition
            animate(x, targetX, {
                duration: 0.3,
                ease: "easeOut"
            });
        } else if (!isExiting && isTop) {
            // Reset position when not exiting
            x.set(0);
        }
    }, [isExiting, exitDirection, isTop, x]);

    // Transform x position to rotation and opacity for like/skip indicators
    const rotate = useTransform(x, [-200, 0, 200], [-15, 0, 15]);
    const likeOpacity = useTransform(x, [0, 100], [0, 1]);
    const skipOpacity = useTransform(x, [-100, 0], [1, 0]);

    // Background color based on swipe direction
    const backgroundColor = useTransform(
        x,
        [-200, 0, 200],
        ["rgba(239, 68, 68, 0.1)", "rgba(0, 0, 0, 0)", "rgba(34, 197, 94, 0.1)"]
    );

    const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
        const threshold = 100;
        if (info.offset.x > threshold) {
            onSwipe("right", card);
        } else if (info.offset.x < -threshold) {
            onSwipe("left", card);
        }
    };

    // Stack offset for cards behind
    const stackOffset = index * 8;
    const stackScale = 1 - index * 0.05;

    return (
        <motion.div
            className={cn(
                "absolute inset-0 origin-bottom cursor-grab active:cursor-grabbing",
                !isTop && "pointer-events-none"
            )}
            style={{
                x: isTop ? x : 0,
                rotate: isTop ? rotate : 0,
                scale: stackScale,
                y: stackOffset,
                zIndex: isExiting ? 100 : (10 - index), // Higher z-index when exiting
            }}
            drag={isTop ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.9}
            onDragEnd={handleDragEnd}
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: stackScale, opacity: 1, y: stackOffset }}
            exit={{
                x: exitDirection === "right" ? 300 : exitDirection === "left" ? -300 : (x.get() > 0 ? 300 : -300),
                opacity: 0,
                transition: { duration: 0.3 }
            }}
        >
            <motion.div
                className="h-full w-full rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-canvas-base"
            >
                {/* Swipe direction color overlay */}
                <motion.div
                    className="absolute inset-0 pointer-events-none z-10 rounded-2xl"
                    style={{ backgroundColor }}
                />
                {/* Image */}
                <div className="relative h-[50%] overflow-hidden">
                    <img
                        src={card.image}
                        alt={card.name}
                        className="w-full h-full object-cover"
                        draggable={false}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-canvas-base via-transparent to-transparent" />

                    {/* Like/Skip Indicators */}
                    {isTop && (
                        <>
                            <motion.div
                                className="absolute top-6 right-6 px-4 py-2 rounded-xl border-4 border-emerald-500 bg-emerald-500/20 backdrop-blur-sm"
                                style={{ opacity: likeOpacity }}
                            >
                                <span className="text-2xl font-bold text-emerald-500">LIKE</span>
                            </motion.div>
                            <motion.div
                                className="absolute top-6 left-6 px-4 py-2 rounded-xl border-4 border-red-500 bg-red-500/20 backdrop-blur-sm"
                                style={{ opacity: skipOpacity }}
                            >
                                <span className="text-2xl font-bold text-red-500">NOPE</span>
                            </motion.div>
                        </>
                    )}
                </div>

                {/* Content */}
                <div className="h-[50%] p-4 bg-canvas-elevated flex flex-col overflow-hidden">
                    <div className="flex items-start justify-between mb-2">
                        <div className="min-w-0 flex-1">
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                {card.emoji} {card.name}
                            </h3>
                            <div className="flex items-center gap-1 text-text-secondary mt-0.5">
                                <MapPin className="h-3.5 w-3.5 flex-shrink-0" weight="fill" />
                                <span className="text-sm">{card.country}</span>
                            </div>
                        </div>
                        <Mountains className="h-6 w-6 text-brand-indigo flex-shrink-0" weight="duotone" />
                    </div>

                    <p className="text-text-secondary text-xs mb-2 line-clamp-2">{card.description}</p>

                    {/* Rating below text - centered pill, pushed toward bottom */}
                    <div className="flex justify-center mt-auto mb-12">
                        <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-canvas-base/80 border border-white/10 shadow-sm">
                            <Star className="h-6 w-6 text-amber-400" weight="fill" />
                            <span className="text-base font-semibold text-text-primary">
                                {card.rating.toFixed(1)}
                            </span>
                        </div>
                    </div>

                    {/* Highlights */}
                    <div className="flex flex-wrap gap-1.5">
                        {card.highlights.map((highlight) => (
                            <span
                                key={highlight}
                                className="px-2 py-0.5 rounded-full bg-brand-indigo/20 text-brand-indigo text-[10px] font-medium"
                            >
                                {highlight}
                            </span>
                        ))}
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
}

// Swipe Action Buttons
interface SwipeButtonsProps {
    onSwipe: (direction: "left" | "right") => void;
    onLike?: () => void;
    disabled?: boolean;
}

export function SwipeButtons({ onSwipe, onLike, disabled }: SwipeButtonsProps) {
    return (
        <div className="flex items-center justify-center gap-6 mt-4">
            {/* Left Button */}
            <button
                onClick={() => onSwipe("left")}
                disabled={disabled}
                className={cn(
                    "h-14 w-14 rounded-full flex items-center justify-center",
                    "border-2 border-white/20 bg-canvas-surface hover:bg-white/5",
                    "text-white transition-all hover:scale-110 hover:border-white/40",
                    disabled && "opacity-50 cursor-not-allowed hover:scale-100"
                )}
            >
                <CaretLeft className="h-6 w-6" weight="bold" />
            </button>
            
            {/* Like Button (Center) */}
            <button
                onClick={onLike}
                disabled={disabled}
                className={cn(
                    "h-16 w-16 rounded-full flex items-center justify-center",
                    "border-2 border-emerald-500/50 bg-emerald-500/10 hover:bg-emerald-500/20",
                    "text-emerald-500 transition-all hover:scale-110",
                    disabled && "opacity-50 cursor-not-allowed hover:scale-100"
                )}
            >
                <ThumbsUp className="h-8 w-8" weight="fill" />
            </button>
            
            {/* Right Button */}
            <button
                onClick={() => onSwipe("right")}
                disabled={disabled}
                className={cn(
                    "h-14 w-14 rounded-full flex items-center justify-center",
                    "border-2 border-white/20 bg-canvas-surface hover:bg-white/5",
                    "text-white transition-all hover:scale-110 hover:border-white/40",
                    disabled && "opacity-50 cursor-not-allowed hover:scale-100"
                )}
            >
                <CaretRight className="h-6 w-6" weight="bold" />
            </button>
        </div>
    );
}
