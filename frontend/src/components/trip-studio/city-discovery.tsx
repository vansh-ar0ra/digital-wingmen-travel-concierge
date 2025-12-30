"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface CityInfo {
    id: string;
    name: string;
    description: string;
    image: string;
    highlights?: string[];
    coordinates?: { lat: number; lng: number };
}

interface CityCardProps {
    city: CityInfo;
    selected?: boolean;
    onToggle?: (city: CityInfo) => void;
    className?: string;
}

export function CityCard({ city, selected = false, onToggle, className }: CityCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
            onClick={() => onToggle?.(city)}
            className={cn(
                "relative cursor-pointer rounded-xl overflow-hidden border-2 transition-all",
                selected ? "border-brand-indigo bg-brand-indigo/5" : "border-white/10 hover:border-white/20",
                className
            )}
        >
            <div className="relative h-40 md:h-44">
                <img src={city.image} alt={city.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-canvas-base via-canvas-base/10 to-transparent" />
                {selected && (
                    <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-brand-indigo/80 text-white text-xs font-medium shadow">
                        Selected
                    </span>
                )}
            </div>
            <div className="p-3">
                <h4 className="text-white font-semibold text-base md:text-lg">{city.name}</h4>
                <p className="text-xs md:text-sm text-text-secondary mt-1">{city.description}</p>
                {city.highlights && city.highlights.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                        {city.highlights.slice(0, 4).map((h) => (
                            <span key={h} className="px-2 py-0.5 rounded-full bg-canvas-surface text-text-tertiary text-[10px] md:text-xs">
                                {h}
                            </span>
                        ))}
                    </div>
                )}
            </div>
        </motion.div>
    );
}

interface CityDiscoveryPanelProps {
    title?: string; // defaults to "Select Cities"
    cities: CityInfo[];
    selectedIds: string[];
    onToggle: (id: string) => void;
    className?: string;
}

export function CityDiscoveryPanel({ title = "Select Cities", cities, selectedIds, onToggle, className }: CityDiscoveryPanelProps) {
    return (
        <div className={cn("space-y-4", className)}>
            <div className="sticky top-6 z-10 bg-canvas-base/70 backdrop-blur-md pb-3">
                <h3 className="text-xl md:text-2xl font-bold text-white">{title}</h3>
                <p className="text-sm md:text-base text-text-secondary">Pick one or more nearby cities</p>
            </div>
            <div className="relative -mx-2 px-2">
                <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory">
                    {cities.map((c, i) => (
                        <motion.div
                            key={c.id}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.03 }}
                            className="snap-start min-w-[260px] max-w-[260px]"
                        >
                            <CityCard
                                city={c}
                                selected={selectedIds.includes(c.id)}
                                onToggle={() => onToggle(c.id)}
                                className="h-full"
                            />
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
}
