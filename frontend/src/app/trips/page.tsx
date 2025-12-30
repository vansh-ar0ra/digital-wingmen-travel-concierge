"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Airplane, Calendar, MapPin, Clock, ArrowRight, CheckCircle, CaretRight } from "@phosphor-icons/react";
import { motion } from "framer-motion";

interface TripSummary {
    id: string;
    destination: string;
    country: string;
    startDate: string;
    endDate: string;
    status: "upcoming" | "completed";
    image: string;
    bookingReference?: string;
    travelers?: number;
}

export default function TripsPage() {
    const router = useRouter();
    const [upcomingTrips, setUpcomingTrips] = useState<TripSummary[]>([]);
    const [pastTrips, setPastTrips] = useState<TripSummary[]>([
        {
            id: "past-1",
            destination: "Kyoto",
            country: "Japan",
            startDate: "2023-11-10",
            endDate: "2023-11-24",
            status: "completed",
            image: "/kyoto.jpg",
            bookingReference: "VOY-JP88X2",
            travelers: 2
        },
        {
            id: "past-2",
            destination: "Barcelona",
            country: "Spain",
            startDate: "2023-06-15",
            endDate: "2023-06-22",
            status: "completed",
            image: "/barcelona.jpeg",
            bookingReference: "VOY-ES44M9",
            travelers: 1
        }
    ]);

    useEffect(() => {
        // Load upcoming trip from sessionStorage
        // We scan for keys starting with 'trip-'
        const trips: TripSummary[] = [];
        
        // Helper to get image based on destination
        const getImage = (dest: string) => {
            const d = dest.toLowerCase();
            if (d.includes("zermatt") || d.includes("switzerland")) return "/zermatt.jpg";
            if (d.includes("chamonix")) return "/chamonix.jpg";
            if (d.includes("bali")) return "/bali.jpeg";
            return "/globe.svg";
        };

        // Try to find the active trip ID from URL or just scan storage
        // Since we are in /trips, we don't have ID in URL.
        // We'll iterate all keys.
        if (typeof window !== 'undefined') {
            for (let i = 0; i < sessionStorage.length; i++) {
                const key = sessionStorage.key(i);
                if (key && key.startsWith('trip-') && !key.includes('chat') && !key.includes('phase')) {
                    const id = key.replace('trip-', '');
                    try {
                        const data = JSON.parse(sessionStorage.getItem(key) || '{}');
                        const bookingData = JSON.parse(sessionStorage.getItem(`booking-${id}`) || '{}');
                        
                        // Only add if it has basic data
                        if (data.destination) {
                            trips.push({
                                id,
                                destination: data.destination,
                                country: data.country || "",
                                startDate: data.startDate || data.dateRange?.start,
                                endDate: data.endDate || data.dateRange?.end,
                                status: "upcoming", // Assume session trips are upcoming for this demo
                                image: getImage(data.destination),
                                bookingReference: bookingData.bookingReference || "PENDING",
                                travelers: data.travelers || 1
                            });
                        }
                    } catch (e) {
                        console.error("Error parsing trip", key, e);
                    }
                }
            }
        }
        
        // Deduplicate and set
        const uniqueTrips = Array.from(new Map(trips.map(t => [t.id, t])).values());
        setUpcomingTrips(uniqueTrips);
    }, []);

    const formatDate = (dateStr: string) => {
        if (!dateStr) return "TBD";
        return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
    };

    const getDuration = (start: string, end: string) => {
        if (!start || !end) return "";
        const s = new Date(start);
        const e = new Date(end);
        const diff = Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
        return `${diff} days`;
    };

    return (
        <div className="min-h-screen bg-canvas-base text-text-primary p-6 md:p-12">
            <div className="max-w-5xl mx-auto">
                <header className="mb-12 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-white mb-2">Your Trips</h1>
                        <p className="text-text-secondary">Manage your upcoming adventures and view past journeys</p>
                    </div>
                    <button 
                        onClick={() => router.push('/')}
                        className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors"
                    >
                        Back to Home
                    </button>
                </header>

                {/* Upcoming Trips Section */}
                <section className="mb-12">
                    <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                        <Calendar className="h-5 w-5 text-brand-indigo" weight="fill" />
                        Upcoming Trips
                    </h2>
                    
                    {upcomingTrips.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {upcomingTrips.map((trip) => (
                                <motion.div 
                                    key={trip.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="group relative rounded-2xl overflow-hidden bg-canvas-elevated border border-white/10 hover:border-brand-indigo/50 transition-all cursor-pointer shadow-lg hover:shadow-brand-indigo/10"
                                    onClick={() => router.push(`/trip/${trip.id}/summary`)}
                                >
                                    {/* Image Header */}
                                    <div className="h-48 relative overflow-hidden">
                                        <div className="absolute inset-0 bg-gradient-to-t from-canvas-elevated/80 to-transparent z-10" />
                                        <img 
                                            src={trip.image} 
                                            alt={trip.destination}
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                        />
                                        <div className="absolute top-4 right-4 z-20 px-3 py-1 rounded-full bg-emerald-500/90 text-white text-xs font-bold backdrop-blur-md shadow-sm">
                                            CONFIRMED
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="p-5 relative z-20">
                                        <div className="flex items-start justify-between mb-4">
                                            <div>
                                                <h3 className="text-2xl font-bold text-white leading-tight">{trip.country}</h3>
                                                <p className="text-text-secondary">{trip.destination}</p>
                                            </div>
                                            <div className="h-10 w-10 rounded-full bg-brand-indigo/20 flex items-center justify-center text-brand-indigo border border-brand-indigo/30">
                                                <Airplane className="h-5 w-5" weight="fill" />
                                            </div>
                                        </div>

                                        <div className="space-y-3 mb-6">
                                            <div className="flex items-center gap-3 text-sm text-text-secondary">
                                                <Calendar className="h-4 w-4 text-text-tertiary" />
                                                <span>{formatDate(trip.startDate)} - {formatDate(trip.endDate)}</span>
                                                <span className="text-text-tertiary">•</span>
                                                <span>{getDuration(trip.startDate, trip.endDate)}</span>
                                            </div>
                                            <div className="flex items-center gap-3 text-sm text-text-secondary">
                                                <CheckCircle className="h-4 w-4 text-emerald-400" />
                                                <span className="font-mono text-xs bg-white/5 px-2 py-0.5 rounded text-text-tertiary">
                                                    REF: {trip.bookingReference}
                                                </span>
                                            </div>
                                        </div>

                                        <button className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 text-white font-medium transition-all flex items-center justify-center gap-2 group-hover:bg-brand-indigo group-hover:text-white group-hover:border-brand-indigo/50">
                                            View Itinerary
                                            <ArrowRight className="h-4 w-4" />
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <div className="p-12 rounded-2xl bg-canvas-elevated border border-dashed border-white/10 text-center">
                            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                                <Airplane className="h-8 w-8 text-text-tertiary" />
                            </div>
                            <h3 className="text-lg font-medium text-white mb-2">No upcoming trips</h3>
                            <p className="text-text-secondary mb-6">You haven't booked any trips yet.</p>
                            <button 
                                onClick={() => router.push('/')}
                                className="px-6 py-3 rounded-xl bg-brand-indigo text-white font-medium hover:bg-brand-indigo/90 transition-colors"
                            >
                                Plan a New Trip
                            </button>
                        </div>
                    )}
                </section>

                {/* Past Trips Section */}
                <section>
                    <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                        <Clock className="h-5 w-5 text-text-tertiary" weight="fill" />
                        Previous Trips
                    </h2>
                    
                    <div className="space-y-4">
                        {pastTrips.map((trip) => (
                            <div 
                                key={trip.id}
                                className="group flex items-center gap-6 p-4 rounded-xl bg-canvas-surface border border-white/5 hover:border-white/10 hover:bg-white/5 transition-all cursor-pointer"
                            >
                                <div className="h-16 w-24 rounded-lg overflow-hidden flex-shrink-0">
                                    <img src={trip.image} alt={trip.destination} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                                </div>
                                
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-lg font-bold text-white truncate">{trip.destination}, {trip.country}</h3>
                                    <div className="flex items-center gap-2 text-sm text-text-tertiary mt-1">
                                        <span>{formatDate(trip.startDate)} - {formatDate(trip.endDate)}</span>
                                        <span>•</span>
                                        <span>{trip.travelers} Travelers</span>
                                    </div>
                                </div>

                                <div className="hidden sm:block text-right">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/5 text-text-secondary">
                                        Completed
                                    </span>
                                </div>

                                <div className="h-8 w-8 rounded-full bg-white/5 flex items-center justify-center text-text-tertiary group-hover:text-white transition-colors">
                                    <CaretRight className="h-4 w-4" />
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}
