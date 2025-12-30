"use client";

import { TripStudioLayout } from "@/components/trip-studio/layout";
import { ChatInterface } from "@/components/trip-studio/chat-interface";
import { PlanningFlow } from "@/components/trip-studio/planning-flow";
import { useParams } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { getDestinationData } from "@/lib/mock-data";

interface TripData {
    destination?: string;
    country?: string;
    emoji?: string;
    dateRange?: { start: string; end: string };
    travelers?: number;
    query?: string;
}

interface VibeChatMessage {
    type: "user" | "agent";
    content: string;
}

export default function TripPage() {
    const params = useParams();
    const tripId = params.id as string;

    const [initialQuery, setInitialQuery] = useState<string | null>(null);
    const [tripData, setTripData] = useState<TripData | null>(null);
    const [vibeChatHistory, setVibeChatHistory] = useState<VibeChatMessage[]>([]);

    // Phase tracking - dynamically updated by PlanningFlow
    const [activePhase, setActivePhase] = useState(2);
    const [completedPhases, setCompletedPhases] = useState<number[]>([1]);

    // Callback for when planning sub-phase changes
    const handlePhaseChange = useCallback((phase: number, completed: number[]) => {
        setActivePhase(phase);
        setCompletedPhases(completed);
    }, []);

    // Load trip data from sessionStorage
    useEffect(() => {
        console.log('TripPage - Loading trip data for:', tripId);
        if (tripId) {
            try {
                const tripDataStr = sessionStorage.getItem(`trip-${tripId}`);
                console.log('TripPage - Session storage data:', tripDataStr);
                if (tripDataStr && tripDataStr.trim()) {
                    const data = JSON.parse(tripDataStr);
                    console.log('TripPage - Parsed trip data:', data);

                    // Normalize the data structure to handle both flat (startDate/endDate) 
                    // and nested (dateRange: { start, end }) formats from home page
                    
                    // Handle legacy data where travelers might be stored as an array of details
                    let travelers = data.travelers;
                    if (Array.isArray(travelers)) {
                        travelers = travelers.length;
                    }

                    const normalizedData = {
                        ...data,
                        travelers,
                        dateRange: data.dateRange || {
                            start: data.startDate || '',
                            end: data.endDate || ''
                        }
                    };
                    console.log('TripPage - Normalized trip data:', normalizedData);
                    setTripData(normalizedData);
                    if (data.query) {
                        console.log('TripPage - Setting initial query:', data.query);
                        setInitialQuery(data.query);
                    }
                } else {
                    console.warn('TripPage - No trip data found in sessionStorage, using defaults');
                    setDefaultTripData();
                }
            } catch (error) {
                console.error('Failed to parse trip data:', error);
                setDefaultTripData();
            }
        } else {
            setDefaultTripData();
        }

        // Load any Vibe Check chat history associated with this trip (if coming from Vibe Check canvas)
        try {
            const chatDataStr = sessionStorage.getItem(`trip-chat-${tripId}`);
            if (chatDataStr) {
                const parsed: VibeChatMessage[] = JSON.parse(chatDataStr);
                if (Array.isArray(parsed)) {
                    setVibeChatHistory(parsed);
                }
            }
        } catch (error) {
            console.error('Failed to parse Vibe Check chat history:', error);
        }
    }, [tripId]);

    // Helper function to set default trip data with dynamic dates
    const setDefaultTripData = () => {
        const today = new Date();
        const startDate = new Date(today);
        startDate.setDate(today.getDate() + 30); // Default to 30 days from now
        const endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 7); // Default to 7-day trip

        // Use trip id to infer destination when possible (e.g. /trip/triglav)
        const destData = getDestinationData(tripId || "zermatt");

        setTripData({
            destination: destData.name,
            country: destData.country,
            emoji: destData.emoji,
            dateRange: {
                start: startDate.toISOString().split('T')[0],
                end: endDate.toISOString().split('T')[0]
            },
            travelers: 2,
        });
    };

    // Callback for when trip data changes (e.g. dates from graph)
    const handleTripDataChange = useCallback((newData: any) => {
        setTripData((prev) => {
            if (!prev) return prev;

            const updated = { ...prev };

            // Map flat dates back to dateRange structure
            if (newData.startDate || newData.endDate) {
                updated.dateRange = {
                    start: newData.startDate || prev.dateRange?.start || '',
                    end: newData.endDate || prev.dateRange?.end || ''
                };
            }

            // Update other fields
            if (newData.destination) updated.destination = newData.destination;
            if (newData.country) updated.country = newData.country;
            if (newData.emoji) updated.emoji = newData.emoji;
            if (newData.travelers) updated.travelers = newData.travelers;

            // Persist
            sessionStorage.setItem(`trip-${tripId}`, JSON.stringify(updated));
            console.log('TripPage - Updated trip data:', updated);
            return updated;
        });
    }, [tripId]);

    // Prevent hydration mismatch
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    if (!mounted) return null;

    const tripName = tripData
        ? `${tripData.emoji || '✈️'} ${tripData.country || tripData.destination || 'Trip'}`
        : "Your Trip";

    return (
        <TripStudioLayout
            tripName={tripName}
            activePhase={activePhase}
            completedPhases={completedPhases}
            showCalendarButton={completedPhases.includes(3)}
            chat={
                // Hide chat in Pre-Trip (4), In-Trip (5), and Post-Trip (6) phases
                activePhase >= 4 ? null : (
                    <ChatInterface
                        initialQuery={initialQuery}
                        destinationId={tripId}
                        tripData={{
                            destination: tripData?.destination,
                            country: tripData?.country,
                            emoji: tripData?.emoji,
                            startDate: tripData?.dateRange?.start,
                            endDate: tripData?.dateRange?.end,
                            travelers: tripData?.travelers,
                        }}
                        vibeChatHistory={vibeChatHistory}
                    />
                )
            }
            canvas={
                <PlanningFlow
                    tripData={{
                        destination: tripData?.destination,
                        country: tripData?.country,
                        emoji: tripData?.emoji,
                        startDate: tripData?.dateRange?.start,
                        endDate: tripData?.dateRange?.end,
                        travelers: tripData?.travelers,
                    }}
                    onPhaseChange={handlePhaseChange}
                    onTripDataChange={handleTripDataChange}
                />
            }
        />
    );
}
