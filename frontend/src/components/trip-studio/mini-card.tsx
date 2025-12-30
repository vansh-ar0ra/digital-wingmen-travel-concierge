"use client";

import * as React from "react";
import { useDraggable } from "@dnd-kit/core";
import { cn } from "@/lib/utils";
import {
    Bed,
    Airplane,
    ForkKnife,
    Ticket,
    Train,
    Star,
} from "@phosphor-icons/react";

export interface MiniCardProps {
    id: string;
    title: string;
    rating: number;
    ratingCount: number;
    price: string;
    image: string;
    category: "lodging" | "flight" | "food" | "activity" | "transit";
}

const categoryIcons = {
    lodging: Bed,
    flight: Airplane,
    food: ForkKnife,
    activity: Ticket,
    transit: Train,
};

export function DraggableMiniCard({ data }: { data: MiniCardProps }) {
    const { attributes, listeners, setNodeRef, transform, isDragging } =
        useDraggable({
            id: data.id,
            data: data,
        });

    const style = transform
        ? {
            transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        }
        : undefined;

    const Icon = categoryIcons[data.category];

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...listeners}
            {...attributes}
            className={cn(
                "mini-card group flex w-full items-start gap-3 select-none touch-none", // touch-none for DnD
                isDragging && "opacity-50"
            )}
        >
            {/* Thumbnail */}
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-canvas-highlight">
                <img
                    src={data.image}
                    alt={data.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute bottom-1 right-1 flex items-center justify-center rounded-sm bg-black/60 p-1 backdrop-blur-sm">
                    <Icon className="h-3 w-3 text-white" weight="fill" />
                </div>
            </div>

            {/* Content */}
            <div className="flex min-w-0 flex-1 flex-col gap-1">
                <h4 className="truncate text-sm font-medium text-text-primary">
                    {data.title}
                </h4>

                <div className="flex items-center gap-2 text-xs text-text-secondary">
                    <div className="flex items-center gap-1">
                        <Star weight="fill" className="h-3 w-3 text-brand-indigo" />
                        <span className="font-medium text-text-primary">{data.rating}</span>
                        <span className="text-text-tertiary">({data.ratingCount})</span>
                    </div>
                    <span>•</span>
                    <span className="font-mono text-text-primary">{data.price}</span>
                </div>

                <div className="mt-1 flex gap-2">
                    <span className="inline-flex items-center rounded-full bg-canvas-highlight px-2 py-0.5 text-[10px] text-text-secondary">
                        2h duration
                    </span>
                </div>
            </div>
        </div>
    );
}
