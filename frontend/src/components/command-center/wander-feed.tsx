"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Play, Heart, ShareNetwork } from "@phosphor-icons/react";

const FEED_ITEMS = [
    {
        id: 1,
        title: "Hidden Kyoto",
        location: "Kyoto, Japan",
        image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=400&q=80",
        tags: ["Culture", "Relaxed"],
    },
    {
        id: 2,
        title: "Amalfi Drive",
        location: "Positano, Italy",
        image: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=400&q=80",
        tags: ["Driving", "Scenery"],
    },
    {
        id: 3,
        title: "Icelandic Aurora",
        location: "Reykjavik, Iceland",
        image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=400&q=80",
        tags: ["Adventure", "Nature"],
    },
    {
        id: 4,
        title: "Safari Sunset",
        location: "Maasai Mara, Kenya",
        image: "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=400&q=80",
        tags: ["Wildlife", "Luxury"],
    },
];

export function WanderFeed() {
    return (
        <div className="w-full">
            <div className="flex items-center justify-between mb-4 px-4 lg:px-0">
                <h2 className="text-xl font-semibold text-text-primary">Wander Feed</h2>
                <button className="text-sm text-brand-indigo hover:text-brand-rose transition-colors">View All</button>
            </div>

            {/* Horizontal Scroll Container */}
            <div className="flex gap-4 overflow-x-auto pb-8 snap-x px-4 lg:px-0 scrollbar-hide">
                {FEED_ITEMS.map((item) => (
                    <div
                        key={item.id}
                        className="group relative h-96 w-72 shrink-0 snap-center overflow-hidden rounded-2xl bg-canvas-highlight"
                    >
                        {/* Image */}
                        <img
                            src={item.image}
                            alt={item.title}
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />

                        {/* Gradient Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 transition-opacity group-hover:opacity-80" />

                        {/* Content */}
                        <div className="absolute bottom-0 left-0 right-0 p-4">
                            <div className="flex gap-2 mb-2">
                                {item.tags.map(tag => (
                                    <span key={tag} className="px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-[10px] font-medium text-white">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                            <h3 className="text-lg font-bold text-white">{item.title}</h3>
                            <p className="text-sm text-white/80">{item.location}</p>
                        </div>

                        {/* Actions (Hover) */}
                        <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 transform translate-x-4 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0">
                            <button className="h-10 w-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center hover:bg-white/20 text-white">
                                <Heart weight="fill" className="h-5 w-5" />
                            </button>
                            <button className="h-10 w-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center hover:bg-white/20 text-white">
                                <ShareNetwork weight="bold" className="h-5 w-5" />
                            </button>
                            <button className="h-10 w-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center hover:bg-white/20 text-white mt-auto">
                                <Play weight="fill" className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
