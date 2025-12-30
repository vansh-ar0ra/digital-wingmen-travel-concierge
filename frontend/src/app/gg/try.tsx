"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Sparkle,
    Mountains,
    Snowflake,
    Drop,
    Check,
    ArrowRight,
    Bell,
    Envelope,
    Clock,
    MapPin,
    CurrencyDollar,
    CheckCircle,
    Lightning,
    Star,
    ArrowClockwise,
    CaretRight,
    CloudSnow,
    ThermometerCold,
    Warning,
    WifiHigh,
    BatteryFull,
    CellSignalFull,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

// Animation stages
type AnimationStage = "lockscreen" | "notification" | "email" | "alternatives";

// Alternative options data
const ALTERNATIVES = [
    {
        id: "gornergrat",
        title: "Gornergrat Railway",
        subtitle: "Panoramic Alpine Experience",
        description: "Scenic cogwheel train ascending to 3,089m with unobstructed Matterhorn views and mountain restaurant",
        image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=400&q=80",
        tag: "Clear skies forecast",
        tagIcon: Mountains,
        tagColor: "emerald",
        price: "CHF 95",
        duration: "3 hours",
        matchScore: 94,
        highlights: ["Matterhorn views", "Heated carriages", "Photo stops"],
    },
    {
        id: "glacier",
        title: "Matterhorn Glacier Paradise",
        subtitle: "Europe's Highest Viewing Platform",
        description: "Year-round snow experience at 3,883m with crystal grotto and panoramic platform",
        image: "https://images.unsplash.com/photo-1516490981167-dc990a242afe?auto=format&fit=crop&w=400&q=80",
        tag: "100% weatherproof",
        tagIcon: Snowflake,
        tagColor: "blue",
        price: "CHF 110",
        duration: "4 hours",
        matchScore: 89,
        highlights: ["Ice palace", "Indoor viewing", "Glacier skiing"],
    },
    {
        id: "spa",
        title: "Wellness & Reschedule",
        subtitle: "Relaxation Day + Jungfrau Day 6",
        description: "Alpine spa experience at your hotel with Jungfrau automatically rebooked for clear weather",
        image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=400&q=80",
        tag: "Smart reschedule",
        tagIcon: Drop,
        tagColor: "purple",
        price: "CHF 75",
        duration: "Half day",
        matchScore: 85,
        highlights: ["Thermal pools", "Mountain views", "Auto-rebook"],
    },
];

export default function InTripDemoPage() {
    const [stage, setStage] = React.useState<AnimationStage>("lockscreen");
    const [selectedOption, setSelectedOption] = React.useState<string | null>(null);
    const [isAutoPlaying, setIsAutoPlaying] = React.useState(true);
    const [showConfirmation, setShowConfirmation] = React.useState(false);

    // Auto-advance through stages
    React.useEffect(() => {
        if (!isAutoPlaying) return;

        const timers: NodeJS.Timeout[] = [];

        if (stage === "lockscreen") {
            timers.push(setTimeout(() => setStage("notification"), 2500));
        } else if (stage === "notification") {
            timers.push(setTimeout(() => setStage("email"), 3500));
        } else if (stage === "email") {
            timers.push(setTimeout(() => setStage("alternatives"), 3000));
        }

        return () => timers.forEach(clearTimeout);
    }, [stage, isAutoPlaying]);

    const resetDemo = () => {
        setStage("lockscreen");
        setSelectedOption(null);
        setIsAutoPlaying(true);
        setShowConfirmation(false);
    };

    const handleOptionSelect = (id: string) => {
        setSelectedOption(id);
        setIsAutoPlaying(false);
    };

    const handleConfirm = () => {
        setShowConfirmation(true);
    };

    // Current time for lock screen
    const timeString = new Date().toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    });
    const currentDate = new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
    });

    const StatusBar = () => (
        <div className="absolute inset-x-0 top-0 h-[60px] z-50 pointer-events-none text-slate-900">
            {/* Time */}
            <div className="absolute top-[14px] left-[36px] text-[15px] font-semibold tracking-wide">
                {timeString}
            </div>
            {/* Status Icons */}
            <div className="absolute top-[14px] right-[32px] flex items-center gap-1.5">
                <CellSignalFull className="w-4 h-4" weight="fill" />
                <WifiHigh className="w-4 h-4" weight="bold" />
                <BatteryFull className="w-[22px] h-[22px]" weight="fill" />
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#0a0a0f] flex flex-col items-center justify-center p-4 md:p-8 relative overflow-hidden">
            {/* Animated Background */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute top-[-30%] left-[-20%] w-[70%] h-[70%] rounded-full bg-indigo-600/20 blur-[180px] animate-pulse" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-rose-600/15 blur-[180px] animate-pulse" style={{ animationDelay: "1s" }} />
                <div className="absolute top-[40%] right-[20%] w-[30%] h-[30%] rounded-full bg-cyan-500/10 blur-[120px] animate-pulse" style={{ animationDelay: "2s" }} />
            </div>

            {/* Subtle grid pattern */}
            <div
                className="absolute inset-0 opacity-[0.015]"
                style={{
                    backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
                    backgroundSize: '50px 50px'
                }}
            />

            {/* Header */}
            <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6 }}
                className="text-center mb-8 relative z-10"
            >
                <div className="flex items-center justify-center gap-3 mb-4">
                    <motion.div
                        className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-rose-500 flex items-center justify-center shadow-lg shadow-indigo-500/30"
                        whileHover={{ scale: 1.05, rotate: 5 }}
                        transition={{ type: "spring", stiffness: 400 }}
                    >
                        <Sparkle className="h-6 w-6 text-white" weight="fill" />
                    </motion.div>
                    <div className="text-left">
                        <span className="text-xl font-bold text-white tracking-tight">Digital Wingmen</span>
                        <p className="text-xs text-white/50 font-medium">AI Travel Co-Pilot</p>
                    </div>
                </div>

                {/* Scenario Badge */}
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/20 backdrop-blur-sm"
                >
                    <CloudSnow className="h-4 w-4 text-amber-400" weight="fill" />
                    <span className="text-sm font-medium text-amber-300">Live Disruption Scenario</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-[10px] font-bold text-amber-400">DAY 4</span>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="flex items-center justify-center gap-4 mt-4 text-sm text-white/40"
                >
                    <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        Zermatt, Switzerland
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                        <ThermometerCold className="h-3 w-3" />
                        -8°C Snowstorm
                    </span>
                </motion.div>
            </motion.div>

            {/* Main Content */}
            <div className="flex flex-col lg:flex-row items-start gap-8 relative z-10 w-full max-w-6xl justify-center scale-90 md:scale-100 origin-top">
                {/* iPhone Mockup */}
                <motion.div
                    initial={{ x: -30, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="relative flex-shrink-0"
                >
                    {/* iPhone 15 Pro Frame */}
                    <div className="relative w-[340px] h-[690px] rounded-[55px] bg-[#1a1a1f] p-[6px] shadow-[0_0_0_4px_#3a3a42,0_0_0_5px_#111,0_20px_50px_-10px_rgba(0,0,0,0.5)] overflow-hidden">
                         {/* Metallic Frame Gradient */}
                        <div className="absolute inset-0 rounded-[55px] bg-gradient-to-tr from-[#3a3a42] via-[#5a5a62] to-[#3a3a42] pointer-events-none" />
                        <div className="absolute inset-[4px] rounded-[51px] bg-black pointer-events-none" />
                        
                        {/* Dynamic Island */}
                        <div className="absolute top-[18px] left-1/2 -translate-x-1/2 w-[96px] h-[26px] bg-black rounded-full z-50 flex items-center justify-center overflow-hidden transition-all duration-500 ease-spring">
                            <motion.div
                                animate={stage === "notification" ? { 
                                    width: 330,
                                    height: 80,
                                    borderRadius: 40,
                                    y: 20
                                } : {
                                    width: 96,
                                    height: 26,
                                    borderRadius: 999,
                                    y: 0
                                }}
                                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                                className="absolute inset-0 bg-black flex items-center justify-center overflow-hidden"
                            >
                                <motion.div
                                    animate={stage === "notification" ? { scale: [1, 1.1, 1] } : {}}
                                    transition={{ duration: 0.5 }}
                                    className="flex items-center gap-1"
                                >
                                    {stage === "notification" && (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="flex items-center gap-3 px-4 w-full"
                                        >
                                            <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center">
                                                <Bell className="h-4 w-4 text-white" weight="fill" />
                                            </div>
                                            <div className="flex-1 text-left">
                                                <p className="text-white text-xs font-semibold">Notifications Silenced</p>
                                            </div>
                                        </motion.div>
                                    )}
                                </motion.div>
                            </motion.div>
                        </div>

                        {/* Screen */}
                        <div className="relative w-full h-full bg-white rounded-[48px] overflow-hidden">
                            <StatusBar />
                            
                            {/* Screen content */}
                            <AnimatePresence>
                                {/* Lock Screen */}
                                {(stage === "lockscreen" || stage === "notification") && (
                                    <motion.div
                                        key="lockscreen"
                                        initial={{ opacity: 1, y: 0 }}
                                        exit={{ y: -800, opacity: 1, pointerEvents: "none" }}
                                        transition={{ duration: 0.8, ease: [0.32, 0.72, 0, 1] }}
                                        className="absolute inset-0 flex flex-col items-center z-20 bg-white"
                                    >
                                        {/* Wallpaper */}
                                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-100 via-purple-100 to-rose-100" />
                                        
                                        {/* Time Display */}
                                        <motion.div
                                            initial={{ y: 0 }}
                                            animate={{ y: stage === "notification" ? -10 : 0 }}
                                            className="text-center pt-24 relative z-10"
                                        >
                                            <p className="text-[82px] font-semibold text-slate-800 tracking-tight leading-none font-['SF_Pro_Display']">{timeString}</p>
                                            <p className="text-xl text-slate-600 mt-2 font-medium">{currentDate}</p>
                                        </motion.div>


                                        {/* Push Notification */}
                                        <AnimatePresence>
                                            {stage === "notification" && (
                                                <motion.div
                                                    initial={{ y: -50, opacity: 0, scale: 0.9 }}
                                                    animate={{ y: 0, opacity: 1, scale: 1 }}
                                                    exit={{ y: -50, opacity: 0, scale: 0.9 }}
                                                    transition={{
                                                        type: "spring",
                                                        damping: 25,
                                                        stiffness: 300
                                                    }}
                                                    className="absolute top-[220px] left-3 right-3"
                                                >
                                                    {/* Clean iOS-style notification */}
                                                    <div className="relative bg-[#2c2c2e]/80 backdrop-blur-xl rounded-[20px] overflow-hidden shadow-lg">
                                                        <div className="p-3.5">
                                                            {/* Header row */}
                                                            <div className="flex items-center gap-2 mb-2">
                                                                <div className="h-5 w-5 rounded-[5px] bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                                                    <Sparkle className="h-3 w-3 text-white" weight="fill" />
                                                                </div>
                                                                <span className="text-[13px] font-medium text-white/90 flex-1">DIGITAL WINGMEN</span>
                                                                <span className="text-[11px] text-white/50">now</span>
                                                            </div>

                                                            {/* Content */}
                                                            <div className="pl-0">
                                                                <p className="text-[15px] font-semibold text-white leading-tight mb-1">
                                                                    ⚠️ Jungfrau cable ride closed
                                                                </p>
                                                                <p className="text-[14px] text-white/90 leading-snug">
                                                                    Weather alert • 3 alternatives ready
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>


                                        {/* Lock screen bottom */}
                                        <div className="absolute bottom-6 left-0 right-0 text-center">
                                            <motion.div
                                                animate={{ y: [0, 4, 0] }}
                                                transition={{ duration: 2, repeat: Infinity }}
                                                className="text-slate-400 text-xs font-medium"
                                            >
                                                Swipe up to unlock
                                            </motion.div>
                                        </div>
                                    </motion.div>
                                )}

                                {/* Email View */}
                                {(stage === "email" || stage === "alternatives") && (
                                    <motion.div
                                        key="email"
                                        initial={{ opacity: 1, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ duration: 0.5, delay: 0.1 }}
                                        className="absolute inset-0 bg-white z-10"
                                    >
                                        {/* Top spacer for status bar */}
                                        <div className="h-[44px]" />

                                        {/* Email Content */}
                                        <div className="px-5 overflow-hidden h-[calc(100%-60px)]">
                                            {/* Email Header */}
                                            <div className="py-4 border-b border-gray-100">
                                                <div className="flex items-start justify-between mb-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-sm">
                                                            <Sparkle className="h-5 w-5 text-white" weight="fill" />
                                                        </div>
                                                        <div>
                                                            <p className="text-[15px] font-bold text-slate-900 leading-tight">Digital Wingmen</p>
                                                            <p className="text-[13px] text-slate-500 leading-tight">to: Jeet@email.com</p>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-[12px] text-slate-400 font-medium">Just now</p>
                                                    </div>
                                                </div>
                                                <h1 className="text-[20px] font-bold text-slate-900 leading-tight tracking-tight">🚨 Trip Update: Jungfrau Cancelled</h1>
                                            </div>

                                            {/* Email Body */}
                                            <div className="py-5 space-y-4">
                                                <p className="text-[15px] text-slate-600 leading-relaxed">Hi Jeet,</p>
                                                <p className="text-[15px] text-slate-600 leading-relaxed">
                                                    Due to severe snowstorm conditions, the <span className="font-semibold text-slate-900">Jungfrau Cableway</span> has suspended all operations today.
                                                </p>

                                                {/* Status Cards */}
                                                <div className="space-y-2.5 py-2">
                                                    {[
                                                        { icon: CheckCircle, text: "Booking auto-cancelled", color: "emerald", delay: 0.2 },
                                                        { icon: CurrencyDollar, text: "CHF 89.00 refunded", color: "emerald", delay: 0.4 },
                                                        { icon: Sparkle, text: "3 alternatives curated", color: "indigo", delay: 0.6 },
                                                    ].map((item, i) => (
                                                        <motion.div
                                                            key={i}
                                                            initial={{ x: -15, opacity: 0 }}
                                                            animate={{ x: 0, opacity: 1 }}
                                                            transition={{ delay: item.delay, duration: 0.3 }}
                                                            className={cn(
                                                                "flex items-center gap-3 p-3 rounded-xl border shadow-sm",
                                                                item.color === "emerald"
                                                                    ? "bg-emerald-50 border-emerald-100"
                                                                    : "bg-indigo-50 border-indigo-100"
                                                            )}
                                                        >
                                                            <item.icon
                                                                className={cn(
                                                                    "h-5 w-5",
                                                                    item.color === "emerald" ? "text-emerald-600" : "text-indigo-600"
                                                                )}
                                                                weight="fill"
                                                            />
                                                            <p className={cn(
                                                                "text-[13px] font-medium",
                                                                item.color === "emerald" ? "text-emerald-800" : "text-indigo-800"
                                                            )}>
                                                                {item.text}
                                                            </p>
                                                        </motion.div>
                                                    ))}
                                                </div>

                                                <p className="text-[15px] text-slate-600 leading-relaxed">
                                                    I've found 3 amazing alternatives that fit your itinerary perfectly. See them on the right →
                                                </p>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                            
                            {/* Home Indicator - Only visible after unlocking */}
                            <AnimatePresence>
                                {stage !== "lockscreen" && stage !== "notification" && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.5 }}
                                        className="absolute bottom-[8px] left-1/2 -translate-x-1/2 w-[130px] h-[5px] bg-slate-900 rounded-full z-50 pointer-events-none"
                                    />
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Stage indicator */}
                    <div className="flex items-center justify-center gap-1.5 mt-5">
                        {(["lockscreen", "notification", "email", "alternatives"] as AnimationStage[]).map((s, i) => (
                            <button
                                key={s}
                                onClick={() => {
                                    setStage(s);
                                    setIsAutoPlaying(false);
                                }}
                                className={cn(
                                    "h-1.5 rounded-full transition-all duration-300",
                                    stage === s
                                        ? "w-8 bg-gradient-to-r from-indigo-500 to-purple-500"
                                        : "w-1.5 bg-white/20 hover:bg-white/40"
                                )}
                            />
                        ))}
                    </div>
                </motion.div>

                {/* Alternatives Panel */}
                <AnimatePresence>
                    {stage === "alternatives" && !showConfirmation && (
                        <motion.div
                            initial={{ x: 60, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: 60, opacity: 0 }}
                            transition={{ type: "spring", damping: 25, stiffness: 200 }}
                            className="w-full max-w-lg"
                        >
                            {/* Section Header */}
                            <div className="relative mb-6">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <div className="h-6 w-6 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
                                            <Sparkle className="h-3.5 w-3.5 text-white" weight="fill" />
                                        </div>
                                        <h2 className="text-lg font-bold text-white">Curated Alternatives</h2>
                                    </div>
                                    <p className="text-sm text-white/50">Personalized for Jeet's preferences</p>
                                </div>
                                <div className="absolute top-[2px] right-40 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
                                    <Star className="h-3.5 w-3.5 text-amber-400" weight="fill" />
                                    <span className="text-xs text-white/70">AI-ranked</span>
                                </div>
                            </div>

                            {/* Alternative Cards */}
                            <div className="space-y-4 w-full md:w-[650px]">
                                {ALTERNATIVES.map((alt, index) => {
                                    const TagIcon = alt.tagIcon;
                                    const isSelected = selectedOption === alt.id;

                                    return (
                                        <motion.div
                                            key={alt.id}
                                            initial={{ y: 30, opacity: 0 }}
                                            animate={{ y: 0, opacity: 1 }}
                                            transition={{ delay: index * 0.12, duration: 0.4 }}
                                            onClick={() => handleOptionSelect(alt.id)}
                                            whileHover={{ scale: 1.01 }}
                                            whileTap={{ scale: 0.99 }}
                                            className={cn(
                                                "group relative flex flex-col md:flex-row gap-5 p-5 rounded-3xl border cursor-pointer transition-all duration-300 overflow-hidden",
                                                isSelected
                                                    ? "bg-gradient-to-r from-indigo-500/20 via-purple-500/15 to-rose-500/10 border-indigo-500/50 shadow-xl shadow-indigo-500/10"
                                                    : "bg-white/[0.03] border-white/10 hover:border-white/20 hover:bg-white/[0.05]"
                                            )}
                                        >
                                            {/* Background glow on hover */}
                                            <div className={cn(
                                                "absolute inset-0 opacity-0 transition-opacity duration-300",
                                                isSelected ? "opacity-100" : "group-hover:opacity-50"
                                            )}>
                                                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 rounded-full blur-3xl" />
                                            </div>

                                            {/* Match Score Badge */}
                                            <motion.div
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                transition={{ delay: index * 0.12 + 0.3, type: "spring" }}
                                                className="absolute top-[20px] right-[20px] z-20"
                                            >
                                                <div className="px-3 py-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-xs font-bold text-white shadow-lg shadow-emerald-500/30 flex items-center gap-1.5 backdrop-blur-md border border-white/10">
                                                    <Star className="h-3 w-3 text-white" weight="fill" />
                                                    {alt.matchScore}% Match
                                                </div>
                                            </motion.div>

                                            {/* Image */}
                                            <div className="w-full md:w-32 h-48 md:h-32 rounded-2xl overflow-hidden flex-shrink-0 relative shadow-lg">
                                                <img
                                                    src={alt.image}
                                                    alt={alt.title}
                                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                                            </div>

                                            {/* Content */}
                                            <div className="flex-1 min-w-0 relative z-10 flex flex-col justify-between pt-1 md:pt-0">
                                                <div>
                                                    <div className="flex items-start justify-between">
                                                        <h3 className="text-xl font-bold text-white tracking-tight leading-tight mb-1 pr-16">{alt.title}</h3>
                                                    </div>
                                                    <p className="text-sm text-white/60 font-medium mb-3">{alt.subtitle}</p>
                                                    <p className="text-sm text-white/70 leading-relaxed line-clamp-2">{alt.description}</p>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-4 mt-4">
                                                    {/* Tag */}
                                                    <div className={cn(
                                                        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ring-1 ring-inset",
                                                        alt.tagColor === "emerald" && "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20",
                                                        alt.tagColor === "blue" && "bg-blue-500/10 text-blue-400 ring-blue-500/20",
                                                        alt.tagColor === "purple" && "bg-purple-500/10 text-purple-400 ring-purple-500/20"
                                                    )}>
                                                        <TagIcon className="h-3.5 w-3.5" weight="fill" />
                                                        {alt.tag}
                                                    </div>

                                                    {/* Divider */}
                                                    <div className="hidden md:block w-1 h-1 rounded-full bg-white/20" />

                                                    {/* Meta */}
                                                    <div className="flex items-center gap-4 text-white/50 text-xs font-medium">
                                                        <div className="flex items-center gap-1.5">
                                                            <Clock className="h-3.5 w-3.5" />
                                                            <span>{alt.duration}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1.5">
                                                            <CurrencyDollar className="h-3.5 w-3.5" />
                                                            <span>{alt.price}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Selection indicator - Desktop */}
                                            <div className={cn(
                                                "hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 transition-all duration-300",
                                                isSelected ? "opacity-100 translate-x-0" : "opacity-0 translate-x-4"
                                            )}>
                                                <motion.div
                                                    initial={{ scale: 0 }}
                                                    animate={{ scale: isSelected ? 1 : 0 }}
                                                    className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/30 border border-white/20"
                                                >
                                                    <Check className="h-4 w-4 text-white" weight="bold" />
                                                </motion.div>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>

                            {/* Confirm Button */}
                            <AnimatePresence>
                                {selectedOption && (
                                    <motion.button
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        exit={{ y: 20, opacity: 0 }}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={handleConfirm}
                                        className="w-full mt-5 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-rose-600 text-white font-semibold flex items-center justify-center gap-2.5 shadow-xl shadow-purple-500/25 hover:shadow-purple-500/40 transition-shadow"
                                    >
                                        <Sparkle className="h-5 w-5" weight="fill" />
                                        Confirm & Update Itinerary
                                        <ArrowRight className="h-5 w-5" />
                                    </motion.button>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    )}

                    {/* Confirmation State */}
                    {showConfirmation && (
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="w-full max-w-md text-center"
                        >
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", delay: 0.2 }}
                                className="h-20 w-20 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-500/30"
                            >
                                <Check className="h-10 w-10 text-white" weight="bold" />
                            </motion.div>
                            <h2 className="text-2xl font-bold text-white mb-2">Itinerary Updated!</h2>
                            <p className="text-white/60 mb-6">
                                Your trip has been seamlessly adjusted. {ALTERNATIVES.find(a => a.id === selectedOption)?.title} is now scheduled for today.
                            </p>
                            <button
                                onClick={resetDemo}
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 border border-white/10 text-white font-medium hover:bg-white/20 transition-colors cursor-pointer relative z-50 pointer-events-auto"
                            >
                                <ArrowClockwise className="h-4 w-4" />
                                Replay Demo
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Reset Button (only when not showing confirmation) */}
            {!showConfirmation && (
                <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    onClick={resetDemo}
                    className="mt-8 px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/60 text-sm font-medium hover:bg-white/10 hover:text-white transition-all flex items-center gap-2 cursor-pointer relative z-50 pointer-events-auto"
                >
                    <ArrowClockwise className="h-4 w-4" />
                    Replay Demo
                </motion.button>
            )}
        </div>
    );
}
