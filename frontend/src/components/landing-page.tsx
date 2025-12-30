"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Sparkle, ArrowRight, MagnifyingGlass, List, CaretDown } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

// Month destination data
const MONTH_DESTINATIONS = [
    { month: "January", image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=400&q=80", destination: "Maldives" },
    { month: "February", image: "https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=400&q=80", destination: "Morocco" },
    { month: "March", image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=400&q=80", destination: "Santorini" },
    { month: "April", image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=400&q=80", destination: "Dolomites" },
    { month: "May", image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=400&q=80", destination: "Norway" },
    { month: "June", image: "/costarica.jpg", destination: "Costa Rica" },
    { month: "July", image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=400&q=80", destination: "Tuscany" },
    { month: "August", image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80", destination: "Bali" },
    { month: "September", image: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=400&q=80", destination: "Patagonia" },
    { month: "October", image: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=400&q=80", destination: "Switzerland" },
    { month: "November", image: "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=400&q=80", destination: "Thailand" },
    { month: "December", image: "https://images.unsplash.com/photo-1482192505345-5655af888cc4?auto=format&fit=crop&w=400&q=80", destination: "Iceland" },
];

const FILTER_TABS = ["By Traveller", "Most Popular", "By Month", "In The Spotlight"];

export function LandingPage() {
    // Ensure hero text/CTA render immediately, independent of video load
    const [isLoaded, setIsLoaded] = React.useState(true);
    const [activeFilter, setActiveFilter] = React.useState("By Month");
    const router = useRouter();

    // Clear session storage on mount to ensure a fresh start when visiting the landing page
    React.useEffect(() => {
        if (typeof window !== "undefined") {
            // Identify keys to remove - specific to trip planning state
            const keysToRemove: string[] = [];
            for (let i = 0; i < sessionStorage.length; i++) {
                const key = sessionStorage.key(i);
                if (key && (
                    key.startsWith('planning-phase-') || 
                    key.startsWith('trip-') || 
                    key.startsWith('trip-chat-') ||
                    key === 'homepage-query'
                )) {
                    keysToRemove.push(key);
                }
            }
            
            // Remove them
            keysToRemove.forEach(key => sessionStorage.removeItem(key));
        }
    }, []);

    const handleDestinationClick = (destination: string, month: string) => {
        // Store the selected destination in session storage for the homepage to pick up
        const queryData = {
            destination,
            country: getCountryForDestination(destination),
            emoji: getEmojiForDestination(destination),
            month,
            query: `I want to visit ${destination} in ${month}`,
        };
        sessionStorage.setItem('homepage-query', JSON.stringify(queryData));
        router.push('/home');
    };

    return (
        <div className="relative w-full bg-black">
            {/* Hero Section with Video */}
            <div className="relative min-h-screen w-full overflow-hidden">
                {/* Video Background */}
                <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    onCanPlay={() => setIsLoaded(true)}
                    onLoadedData={() => setIsLoaded(true)}
                    onError={() => setIsLoaded(true)}
                    className="absolute inset-0 w-full h-full object-cover"
                    poster="https://images.unsplash.com/photo-1682687220742-aba13b6e50ba?auto=format&fit=crop&w=1920&q=80"
                >
                    <source
                        src="https://media.blacktomato.com/2025%2F02%2Fblack-tomato-homepage.mp4"
                        type="video/mp4"
                    />
                </video>

                {/* Dark Overlay for better text readability */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/50" />

                {/* Minimal Header */}
                <motion.header
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-6 lg:px-12 py-6"
                >
                    {/* Logo */}
                    <div className="flex items-center gap-2">
                        <div className="h-10 w-10 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center">
                            <Sparkle className="h-5 w-5 text-white" weight="fill" />
                        </div>
                        <span className="text-xl font-bold tracking-tight text-white">Digital Wingmen</span>
                    </div>

                    {/* Navigation */}
                    <nav className="hidden md:flex items-center gap-8">
                        <button className="flex items-center gap-1.5 text-sm font-medium text-white/80 hover:text-white transition-colors">
                            <List className="h-4 w-4" />
                        </button>
                    </nav>

                    {/* Mobile Menu Button */}
                    <button className="md:hidden flex items-center justify-center h-10 w-10 rounded-xl bg-white/10 backdrop-blur-md border border-white/20">
                        <List className="h-5 w-5 text-white" />
                    </button>
                </motion.header>

                {/* Main Content - Centered over video only */}
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center">
                    {/* Tagline */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : 30 }}
                        transition={{ duration: 1, delay: 0.5 }}
                        className="mb-8"
                    >
                        <h1 className="text-4xl md:text-6xl lg:text-7xl font-light tracking-wide text-white uppercase">
                            Put the world
                        </h1>
                        <h1 className="text-4xl md:text-6xl lg:text-7xl font-light tracking-wide text-white uppercase mt-2">
                            in your hands
                        </h1>
                    </motion.div>

                    {/* CTA Button */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : 20 }}
                        transition={{ duration: 0.8, delay: 1 }}
                    >
                        <Link href="/home">
                            <button className="px-10 py-4 bg-transparent border-2 border-white text-white text-sm font-semibold tracking-widest uppercase hover:bg-white hover:text-black transition-all duration-300">
                                Start Planning
                            </button>
                        </Link>
                    </motion.div>

                    {/* Scroll indicator */}
                    <motion.a
                        href="#journey"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.7 }}
                        transition={{ duration: 1, delay: 2 }}
                        className="absolute bottom-8 left-1/2 -translate-x-1/2 cursor-pointer hover:opacity-100 transition-opacity"
                    >
                        <div className="flex flex-col items-center gap-2 text-white/70">
                            <span className="text-xs uppercase tracking-widest">Explore</span>
                            <CaretDown className="h-5 w-5 animate-bounce" />
                        </div>
                    </motion.a>
                </div>

                {/* Bottom Gradient Fade */}
                <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent pointer-events-none" />
            </div>

            {/* Start Your Journey Section - Dark Theme matching Planning Phase */}
            <section id="journey" className="relative bg-canvas-base py-20 px-6 lg:px-12 overflow-hidden">
                {/* Background Ambient Glows */}
                <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-brand-indigo/20 blur-[150px] pointer-events-none" />
                <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-brand-rose/10 blur-[150px] pointer-events-none" />

                <div className="relative z-10 max-w-7xl mx-auto">
                    {/* Section Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="text-center mb-12"
                    >
                        <h2 className="text-3xl md:text-4xl font-light tracking-wide text-white uppercase mb-4">
                            Start Your Journey
                        </h2>
                        <p className="text-sm font-medium uppercase tracking-widest text-text-secondary border-b-2 border-brand-indigo inline-block pb-2">
                            By Month
                        </p>
                    </motion.div>

                    {/* Month Grid */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4"
                    >
                        {MONTH_DESTINATIONS.map((item, index) => (
                            <motion.div
                                key={item.month}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: index * 0.05 }}
                                onClick={() => handleDestinationClick(item.destination, item.month)}
                                className="group relative aspect-[3/4] rounded-xl overflow-hidden cursor-pointer border border-white/10 hover:border-brand-indigo/50 transition-all duration-300 hover:shadow-glow"
                            >
                                {/* Image */}
                                <img
                                    src={item.image}
                                    alt={item.month}
                                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                />

                                {/* Overlay with gradient */}
                                <div className="absolute inset-0 bg-gradient-to-t from-canvas-base via-black/40 to-transparent" />

                                {/* Month Label */}
                                <div className="absolute inset-0 flex flex-col items-center justify-end pb-4">
                                    <span className="text-white text-sm md:text-base font-semibold uppercase tracking-widest">
                                        {item.month}
                                    </span>
                                    <span className="text-text-tertiary text-xs mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {item.destination}
                                    </span>
                                </div>

                                {/* Hover Glow Effect */}
                                <div className="absolute inset-0 bg-gradient-to-t from-brand-indigo/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            </motion.div>
                        ))}
                    </motion.div>

                    {/* Bottom CTA */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                        className="text-center mt-12"
                    >
                        <Link href="/home">
                            <button className="px-8 py-3 rounded-full bg-magic-gradient text-white font-medium hover:opacity-90 transition-opacity shadow-lg">
                                <span className="flex items-center gap-2">
                                    <Sparkle className="h-4 w-4" weight="fill" />
                                    Explore All Destinations
                                </span>
                            </button>
                        </Link>
                    </motion.div>
                </div>
            </section>
        </div>
    );
}

// Helper functions
function getCountryForDestination(destination: string): string {
    const countryMap: Record<string, string> = {
        Maldives: "Maldives",
        Morocco: "Morocco",
        Santorini: "Greece",
        Dolomites: "Italy",
        Norway: "Norway",
        "Costa Rica": "Costa Rica",
        Tuscany: "Italy",
        Bali: "Indonesia",
        Patagonia: "Argentina",
        Switzerland: "Switzerland",
        Thailand: "Thailand",
        Iceland: "Iceland",
    };
    return countryMap[destination] || destination;
}

function getEmojiForDestination(destination: string): string {
    const emojiMap: Record<string, string> = {
        Maldives: "🏝️",
        Morocco: "🇲🇦",
        Santorini: "🇬🇷",
        Dolomites: "🏔️",
        Norway: "🇳🇴",
        "Costa Rica": "🦜",
        Tuscany: "🇮🇹",
        Bali: "🌺",
        Patagonia: "🏔️",
        Switzerland: "🇨🇭",
        Thailand: "🇹🇭",
        Iceland: "🇮🇸",
    };
    return emojiMap[destination] || "✈️";
}

