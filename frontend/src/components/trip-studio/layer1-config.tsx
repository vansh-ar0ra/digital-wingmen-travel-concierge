"use client";

/**
 * Layer1 Config Panel - Location & Commute configuration
 * Allows users to add locations and configure commute between them
 */

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import {
    Plus,
    Clock,
    MapPin,
    CaretDown,
    Train,
    Car,
    Bus,
    Person,
} from "@phosphor-icons/react";
import type { Layer1Segment, LocationSegment, CommuteSegment, TransportMode } from "@/types/calendar.types";
import {
    AVAILABLE_LOCATIONS,
    TRANSPORT_OPTIONS,
    getCommuteDuration,
    formatDuration,
    type AvailableLocation
} from "@/data/itinerary-mock-data";

// ======================================
// TIME PICKER COMPONENT
// ======================================
interface TimePickerProps {
    value: string;
    onChange: (time: string) => void;
    label: string;
    min?: string;
    max?: string;
}

function TimePicker({ value, onChange, label, min = "08:00", max = "22:00" }: TimePickerProps) {
    return (
        <div className="flex flex-col gap-1">
            <label className="text-xs text-text-tertiary">{label}</label>
            <input
                type="time"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                min={min}
                max={max}
                className={cn(
                    "px-2 py-1.5 rounded-md text-sm font-mono",
                    "bg-white/5 border border-white/10",
                    "text-text-primary",
                    "focus:outline-none focus:border-brand-indigo/50",
                )}
            />
        </div>
    );
}

// ======================================
// LOCATION DROPDOWN
// ======================================
interface LocationDropdownProps {
    value: string | null;
    onChange: (location: AvailableLocation) => void;
    excludeIds?: string[];
}

function LocationDropdown({ value, onChange, excludeIds = [] }: LocationDropdownProps) {
    const [isOpen, setIsOpen] = React.useState(false);
    const availableOptions = AVAILABLE_LOCATIONS.filter(
        loc => !excludeIds.includes(loc.id)
    );

    const selectedLocation = AVAILABLE_LOCATIONS.find(l => l.id === value);

    return (
        <div className="relative">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg",
                    "bg-white/5 border border-white/10",
                    "text-sm text-text-primary",
                    "hover:border-white/20 transition-colors",
                )}
            >
                <div className="flex items-center gap-2">
                    {selectedLocation && (
                        <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: selectedLocation.color }}
                        />
                    )}
                    <span>{selectedLocation?.name || "Select location..."}</span>
                </div>
                <CaretDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className={cn(
                            "mt-1 z-50",
                            "bg-canvas-surface border border-white/10 rounded-lg shadow-lg",
                            "max-h-[450px] overflow-y-auto scrollbar-thin",
                        )}
                    >
                        {availableOptions.length === 0 ? (
                            <div className="px-3 py-2 text-sm text-text-tertiary">
                                No locations available
                            </div>
                        ) : (
                            availableOptions.map((loc) => (
                                <button
                                    key={loc.id}
                                    type="button"
                                    onClick={() => {
                                        onChange(loc);
                                        setIsOpen(false);
                                    }}
                                    className={cn(
                                        "w-full flex items-center gap-2 px-3 py-1.5 text-sm text-left",
                                        "hover:bg-white/5 transition-colors",
                                        loc.id === value && "bg-brand-indigo/10",
                                    )}
                                >
                                    <div
                                        className="w-3 h-3 rounded-full"
                                        style={{ backgroundColor: loc.color }}
                                    />
                                    <span className="text-text-primary">{loc.name}</span>
                                </button>
                            ))
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// ======================================
// TRANSPORT MODE SELECTOR
// ======================================
interface TransportSelectorProps {
    value: TransportMode;
    onChange: (mode: TransportMode) => void;
}

function TransportSelector({ value, onChange }: TransportSelectorProps) {
    return (
        <div className="flex gap-1">
            {TRANSPORT_OPTIONS.map((opt) => (
                <button
                    key={opt.mode}
                    type="button"
                    onClick={() => onChange(opt.mode)}
                    className={cn(
                        "px-2 py-1.5 rounded-md text-sm transition-colors",
                        value === opt.mode
                            ? "bg-brand-indigo/20 text-brand-indigo border border-brand-indigo/30"
                            : "bg-white/5 text-text-secondary hover:bg-white/10 border border-transparent",
                    )}
                    title={opt.label}
                >
                    {opt.icon}
                </button>
            ))}
        </div>
    );
}

// ======================================
// COMMUTE ROW
// ======================================
interface CommuteRowProps {
    commute: CommuteSegment;
    fromName: string;
    toName: string;
    onModeChange: (mode: TransportMode) => void;
}

function CommuteRow({ commute, fromName, toName, onModeChange }: CommuteRowProps) {
    return (
        <div className="p-3 rounded-lg bg-white/5 border border-dashed border-white/10">
            <div className="flex items-center gap-2 text-sm text-text-secondary mb-2">
                <span className="truncate">{fromName}</span>
                <span>→</span>
                <span className="truncate">{toName}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
                <TransportSelector
                    value={commute.transportMode}
                    onChange={onModeChange}
                />
                <div className="flex items-center gap-1 text-xs text-text-tertiary">
                    <Clock className="h-3 w-3" />
                    <span>{formatDuration(commute.duration)}</span>
                </div>
            </div>
        </div>
    );
}

// ======================================
// ADD LOCATION FORM
// ======================================
interface AddLocationFormProps {
    existingLocationIds: string[];
    onAdd: (locationId: string, startTime: string, endTime: string) => void;
    onCancel: () => void;
}

function AddLocationForm({ existingLocationIds, onAdd, onCancel }: AddLocationFormProps) {
    const [selectedLocation, setSelectedLocation] = React.useState<AvailableLocation | null>(null);
    const [startTime, setStartTime] = React.useState("10:00");
    const [endTime, setEndTime] = React.useState("15:00");

    const handleSubmit = () => {
        if (selectedLocation && startTime < endTime) {
            onAdd(selectedLocation.id, startTime, endTime);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, height: 0, overflow: "hidden" }}
            animate={{ 
                opacity: 1, 
                height: "auto",
                transitionEnd: { overflow: "visible" } 
            }}
            exit={{ opacity: 0, height: 0, overflow: "hidden" }}
        >
            <div className="p-3 rounded-lg bg-brand-indigo/10 border border-brand-indigo/30 space-y-3">
                <LocationDropdown
                    value={selectedLocation?.id || null}
                    onChange={setSelectedLocation}
                    excludeIds={existingLocationIds}
                />

                <div className="flex gap-2">
                    <TimePicker
                        label="Start"
                        value={startTime}
                        onChange={setStartTime}
                    />
                    <TimePicker
                        label="End"
                        value={endTime}
                        onChange={setEndTime}
                        min={startTime}
                    />
                </div>

                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="flex-1 px-3 py-2 rounded-lg border border-white/10 text-sm text-text-secondary hover:bg-white/5"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={!selectedLocation || startTime >= endTime}
                        className={cn(
                            "flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                            selectedLocation && startTime < endTime
                                ? "bg-brand-indigo text-white hover:bg-brand-indigo/90"
                                : "bg-white/10 text-text-tertiary cursor-not-allowed",
                        )}
                    >
                        Add Location
                    </button>
                </div>
            </div>
        </motion.div>
    );
}

// ======================================
// MAIN LAYER1 CONFIG COMPONENT
// ======================================
interface Layer1ConfigProps {
    dayId: string;
    segments: Layer1Segment[];
    hotelName: string;
    onAddLocation: (locationId: string, startTime: string, endTime: string) => void;
    onUpdateCommute: (commuteId: string, mode: TransportMode) => void;
}

export function Layer1Config({
    dayId,
    segments,
    hotelName,
    onAddLocation,
    onUpdateCommute,
}: Layer1ConfigProps) {
    const [showAddForm, setShowAddForm] = React.useState(false);

    // Extract locations and commutes from segments
    const locations = segments.filter((s): s is LocationSegment => s.type === 'location');
    const commutes = segments.filter((s): s is CommuteSegment => s.type === 'commute');

    // Get location name by ID
    const getLocationName = (id: string): string => {
        const loc = AVAILABLE_LOCATIONS.find(l => l.id === id);
        if (loc) return loc.name;

        // Try exact match in current segments first
        const exactMatch = locations.find(l => l.id === id);
        if (exactMatch) return exactMatch.locationName;

        // Fallback for hotel/gap segments - be more specific to avoid false matches
        const prefix = id.split('-')[0];
        if (prefix === 'hotel' || prefix === 'accommodation') {
            const hotelSegment = locations.find(l => l.id.startsWith(prefix));
            if (hotelSegment) return hotelSegment.locationName;
        }

        return "Unknown";
    };

    // For now, let's show all available locations in the dropdown
    // so users can add them even if they are already on the timeline
    const existingLocationIds: string[] = [];

    const handleAddLocation = (locationId: string, startTime: string, endTime: string) => {
        onAddLocation(locationId, startTime, endTime);
        setShowAddForm(false);
    };

    return (
        <div className="space-y-4 p-4 bg-canvas-surface rounded-xl border border-white/5">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h4 className="text-sm font-medium text-text-secondary uppercase tracking-wide">
                        Locations
                    </h4>
                    <p className="text-xs text-text-tertiary mt-0.5">
                        Where will you be today?
                    </p>
                </div>
                <MapPin className="h-5 w-5 text-text-tertiary" />
            </div>

            {/* Location List */}
            <div className="space-y-2">
                {locations.map((loc) => (
                    <div
                        key={loc.id}
                        className="flex items-center gap-3 px-3 py-1.5 rounded-lg bg-white/5"
                    >
                        <div
                            className="w-3 h-3 rounded-full flex-none"
                            style={{ backgroundColor: loc.color }}
                        />
                        <div className="flex-1 min-w-0">
                            <div className="text-sm text-text-primary truncate">
                                {loc.locationName}
                            </div>
                            <div className="text-xs text-text-tertiary">
                                {loc.startTime} - {loc.endTime}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Add Location Button */}
            <AnimatePresence mode="wait">
                {showAddForm ? (
                    <AddLocationForm
                        key="form"
                        existingLocationIds={existingLocationIds}
                        onAdd={handleAddLocation}
                        onCancel={() => setShowAddForm(false)}
                    />
                ) : (
                    <motion.button
                        key="button"
                        type="button"
                        onClick={() => setShowAddForm(true)}
                        className={cn(
                            "w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg",
                            "border border-dashed border-white/20",
                            "text-sm text-text-secondary",
                            "hover:bg-white/5 hover:border-white/30 transition-colors",
                        )}
                    >
                        <Plus className="h-4 w-4" />
                        Add Location
                    </motion.button>
                )}
            </AnimatePresence>

            {/* Commute Configuration */}
            {commutes.length > 0 && (
                <>
                    <div className="border-t border-white/5 pt-4">
                        <h4 className="text-sm font-medium text-text-secondary uppercase tracking-wide mb-3">
                            Commute
                        </h4>
                        <div className="space-y-2">
                            {commutes.map((commute) => (
                                <CommuteRow
                                    key={commute.id}
                                    commute={commute}
                                    fromName={getLocationName(commute.fromLocationId)}
                                    toName={getLocationName(commute.toLocationId)}
                                    onModeChange={(mode) => onUpdateCommute(commute.id, mode)}
                                />
                            ))}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
