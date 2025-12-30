"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { MapTrifold } from "@phosphor-icons/react";

export function MapView() {
    return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-canvas-base/50 text-text-secondary">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-canvas-highlight mb-4">
                <MapTrifold className="h-8 w-8 text-brand-indigo" />
            </div>
            <h3 className="text-lg font-medium text-text-primary">Map View</h3>
            <p className="max-w-xs text-center text-sm">
                Mapbox integration requires an API token.
                <br />
                Placeholder for geospatial visualization.
            </p>
        </div>
    );
}
