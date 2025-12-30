"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
    Airplane,
    ArrowRight,
    CheckCircle,
    Tag,
} from "@phosphor-icons/react";
import { Input } from "@/components/ui/input";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    ReferenceLine,
} from "recharts";
import { FLIGHT_GRAPH_DATA, EXTENDED_FLIGHT_DATA, GraphPoint } from "@/lib/mock-data";

// Helper to get price with fallback for any date
const getPriceForDate = (dateStr: string, type: "outbound" | "return"): number => {
    // 1. Try exact match in extended data
    if (EXTENDED_FLIGHT_DATA[dateStr]) {
        return EXTENDED_FLIGHT_DATA[dateStr];
    }

    // 2. Fallback: Generate consistent "fake" price based on date string hash
    const hash = dateStr.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    if (type === "outbound") {
        // Range: $265 - $556. Base 260 + variation up to 300.
        return 260 + (hash % 30) * 10;
    } else {
        // Range: $512 - $1169. Base 510 + variation up to 660.
        return 510 + (hash % 66) * 10;
    }
};

interface DualGraphSchedulerProps {
    initialDuration?: number;
    tripData?: {
        startDate?: string;
        endDate?: string;
    };
    onComplete: (departureDate: string, returnDate: string, duration: number) => void;
}

interface CustomDotProps {
    cx?: number;
    cy?: number;
    payload?: GraphPoint;
    isSelected?: boolean;
    isHovered?: boolean;
    onClick?: (data: GraphPoint) => void;
}

const CustomDot: React.FC<CustomDotProps> = ({ cx, cy, payload, isSelected, isHovered, onClick }) => {
    if (!cx || !cy || !payload) return null;

    if (isHovered) {
        return (
            <g onClick={() => onClick?.(payload)}>
                <circle
                    cx={cx}
                    cy={cy}
                    r={8}
                    fill={isSelected ? "#6366f1" : "white"}
                    stroke={isSelected ? "#fff" : "#6366f1"}
                    strokeWidth={2}
                    className="cursor-pointer transition-all duration-200"
                />
                {!isSelected && (
                    <circle
                        cx={cx}
                        cy={cy}
                        r={12}
                        fill="#6366f1"
                        opacity={0.2}
                        className="animate-pulse"
                    />
                )}
            </g>
        );
    }

    return (
        <g onClick={() => onClick?.(payload)}>
            <circle
                cx={cx}
                cy={cy}
                r={isSelected ? 8 : 4}
                fill={isSelected ? "#6366f1" : "#64748b"}
                stroke={isSelected ? "#fff" : "transparent"}
                strokeWidth={2}
                className="cursor-pointer"
            />
        </g>
    );
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CustomCursor: React.FC<any> = (props) => {
    const { points, height } = props;
    if (!points || !points[0]) return null;
    const { x } = points[0];

    return (
        <line
            x1={x}
            y1={0}
            x2={x}
            y2={height}
            stroke="#10b981"
            strokeWidth={2}
            strokeDasharray="4 4"
        />
    );
};

interface CustomTooltipProps {
    active?: boolean;
    payload?: Array<{
        payload: GraphPoint;
        value?: number;
    }>;
    coordinate?: { x?: number; y?: number };
    label?: string;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, coordinate }) => {
    if (!active || !payload || !payload[0] || !coordinate) return null;

    const data = payload[0].payload;

    // Recharts positions the wrapper at the coordinate, we adjust to center above the point
    return (
        <div
            className="flex flex-col items-center pointer-events-none"
            style={{
                transform: 'translate(-50%, -100%)',
                marginTop: '-10px'
            }}
        >
            <div className="bg-canvas-elevated border border-white/10 rounded-lg px-3 py-2 shadow-xl flex flex-col items-center justify-center min-w-[80px] mb-1">
                <div className="text-sm font-medium text-white">{data.displayDate}</div>
                <div className="flex items-center gap-1 text-sm">
                    <span className={cn(
                        "font-bold",
                        data.isLowPrice ? "text-emerald-400" : "text-white"
                    )}>
                        ${data.price}
                    </span>
                    {data.isLowPrice && (
                        <span className="text-[10px] text-emerald-400">LOW</span>
                    )}
                </div>
            </div>
            <div className="w-2 h-2 bg-canvas-elevated border-r border-b border-white/10 rotate-45"></div>
        </div>
    );
};

export function DualGraphScheduler({
    initialDuration = 8,
    tripData,
    onComplete,
}: DualGraphSchedulerProps) {
    // Calculate initial duration from tripData if available
    const getInitialDuration = () => {
        if (tripData?.startDate && tripData?.endDate) {
            const start = new Date(tripData.startDate);
            const end = new Date(tripData.endDate);
            return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
        }
        return initialDuration;
    };

    const [duration, setDuration] = React.useState(getInitialDuration());

    // View state: Controls what part of the calendar we are LOOKING at (center of the graph)
    const [viewCenterDate, setViewCenterDate] = React.useState<string>(
        tripData?.startDate || FLIGHT_GRAPH_DATA.baseParams.initialDeparture
    );

    // Selection state: The actual selected date (can be null if nothing selected yet)
    // Initialize to null per request ("Till the point no value is selected...")
    // OR initialize to start date if tripData is provided? 
    // User request: "Till the point no value is selected, I want you to not show any total"
    // implies it can be unselected. However, for "Initial View", we might want it pre-selected if checking an existing trip.
    // Let's stick to: If tripData provided -> Selected. If not -> Null.
    const [selectedDeparture, setSelectedDeparture] = React.useState<string | null>(
        tripData?.startDate ? tripData.startDate : null
    );

    const [selectedReturn, setSelectedReturn] = React.useState<string | null>(
        tripData?.endDate ?? null
    );
    const [hoveredDate, setHoveredDate] = React.useState<string | null>(null);

    // Calculate return date based on departure + duration
    React.useEffect(() => {
        if (!selectedDeparture) {
            setSelectedReturn(null);
            return;
        }
        const departureDate = new Date(selectedDeparture);
        departureDate.setDate(departureDate.getDate() + duration);
        const returnDateStr = departureDate.toISOString().split("T")[0];
        setSelectedReturn(returnDateStr);
    }, [selectedDeparture, duration]);

    // Sync selectedDeparture when tripData.startDate changes externally
    React.useEffect(() => {
        if (tripData?.startDate && tripData.startDate !== selectedDeparture) {
            setSelectedDeparture(tripData.startDate);
            setViewCenterDate(tripData.startDate);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tripData?.startDate]);

    // Sync duration from tripData if it changes externally (e.g., parent component updates)
    React.useEffect(() => {
        if (tripData?.startDate && tripData?.endDate) {
            const start = new Date(tripData.startDate);
            const end = new Date(tripData.endDate);
            const newDuration = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
            if (newDuration > 0 && newDuration !== duration) {
                setDuration(newDuration);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tripData?.startDate, tripData?.endDate]);


    // Helper to generate a 7-day window centered on a date
    const generateGraphWindow = React.useCallback((centerDateStr: string, type: "outbound" | "return") => {
        if (!centerDateStr) return [];

        const center = new Date(centerDateStr);
        // Start 3 days before center to put center in middle (index 3 of 0-6)
        const start = new Date(center);
        start.setDate(center.getDate() - 3);

        return Array.from({ length: 7 }).map((_, i) => {
            const date = new Date(start);
            date.setDate(date.getDate() + i);
            const dateStr = date.toISOString().split("T")[0];

            const price = getPriceForDate(dateStr, type);
            // Simple logic for low price: lower than average or arbitrarily defined for demo
            const isLowPrice = type === "outbound" ? price < 350 : price < 650;

            return {
                date: dateStr,
                price,
                displayDate: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
                isLowPrice,
            };
        });
    }, []);

    // 1. Dynamic Outbound Graph (Centered on viewCenterDate)
    const outboundGraphData = React.useMemo(() => {
        return generateGraphWindow(viewCenterDate, "outbound");
    }, [viewCenterDate, generateGraphWindow]);

    // 2. Dynamic Return Graph (Centered on viewCenterDate + duration)
    // The Return View should ideally be aligned with the Outbound View + Duration offset
    // so that the "aligned" return date is in the middle.
    const returnGraphData = React.useMemo(() => {
        const center = new Date(viewCenterDate);
        center.setDate(center.getDate() + duration);
        return generateGraphWindow(center.toISOString().split("T")[0], "return");
    }, [viewCenterDate, duration, generateGraphWindow]);

    const handleDepartureClick = (data: GraphPoint) => {
        setSelectedDeparture(data.date);
        // Do NOT update viewCenterDate (Graph stays put)
    };

    const handleGraphHover = (data: GraphPoint) => {
        setHoveredDate(data.date);
    };

    const handleGraphLeave = () => {
        setHoveredDate(null);
    };

    const handleReturnClick = (data: GraphPoint) => {
        const returnDate = new Date(data.date);

        // Calculate corresponding departure
        const newDeparture = new Date(returnDate);
        newDeparture.setDate(returnDate.getDate() - duration);
        const newDepartureStr = newDeparture.toISOString().split("T")[0];

        setSelectedDeparture(newDepartureStr);
        // Do NOT update viewCenterDate
    };

    const handleDurationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newDuration = parseInt(e.target.value, 10);
        if (newDuration > 0 && newDuration <= 30) {
            setDuration(newDuration);
        }
    };

    const handleDepartureDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.value) {
            setSelectedDeparture(e.target.value);
            setViewCenterDate(e.target.value); // Jump graph to date
        }
    };

    const handleReturnDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.value) {
            const newReturnDate = new Date(e.target.value);
            // Calculate new departure: Return - Duration
            const newDeparture = new Date(newReturnDate);
            newDeparture.setDate(newReturnDate.getDate() - duration);
            const newDepartureStr = newDeparture.toISOString().split("T")[0];

            setSelectedDeparture(newDepartureStr);
            setViewCenterDate(newDepartureStr); // Jump graph
        }
    };

    // Get prices for selected dates
    const getOutboundPrice = () => {
        if (!selectedDeparture) return 0;
        return getPriceForDate(selectedDeparture, "outbound");
    };

    const getReturnPrice = () => {
        if (!selectedReturn) return 0;
        return getPriceForDate(selectedReturn, "return");
    };

    const totalPrice = getOutboundPrice() + getReturnPrice();

    const handleConfirm = () => {
        if (selectedDeparture && selectedReturn) {
            onComplete(selectedDeparture, selectedReturn, duration);
        }
    };

    // Format selected date for display
    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="p-6 space-y-6"
        >
            {/* Header with Duration Control */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                        <Tag className="h-5 w-5 text-white" weight="fill" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-white">Find Best Fares</h2>
                        <p className="text-sm text-text-secondary">
                            {FLIGHT_GRAPH_DATA.baseParams.origin} → {FLIGHT_GRAPH_DATA.baseParams.destination}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3 bg-canvas-surface border border-white/10 rounded-lg px-3 py-2">
                    <label className="text-sm text-text-secondary whitespace-nowrap">
                        Trip Duration
                    </label>
                    <Input
                        type="number"
                        value={duration}
                        onChange={handleDurationChange}
                        min={1}
                        max={30}
                        className="w-20 text-center h-9 bg-canvas-surface border-white/10 focus-visible:ring-brand-indigo"
                    />
                    <span className="text-sm text-text-tertiary">days</span>
                </div>
            </div>

            {/* Outbound Graph */}
            <div className="rounded-xl border border-white/10 bg-canvas-elevated p-4 select-none focus:outline-none" tabIndex={-1}>
                <div className="flex items-center gap-2 mb-4">
                    <Airplane className="h-5 w-5 text-brand-indigo" weight="fill" />
                    <h3 className="font-semibold text-white">Outbound Flight</h3>
                    <input
                        type="date"
                        value={selectedDeparture || ""}
                        onChange={handleDepartureDateChange}
                        className="ml-auto bg-canvas-surface border border-white/10 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-brand-indigo"
                    />
                    {getOutboundPrice() > 0 && (
                        <span className="font-medium text-emerald-400">
                            ${getOutboundPrice()}
                        </span>
                    )}
                </div>

                <ResponsiveContainer width="100%" height={160} className="select-none" style={{ userSelect: 'none' }}>
                    <LineChart
                        data={outboundGraphData}
                        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                        style={{ userSelect: 'none', cursor: 'crosshair' }}
                        onClick={(e) => {
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            const chartEvent = e as any;
                            const index = chartEvent?.activeTooltipIndex;
                            if (index !== undefined && index >= 0 && outboundGraphData[index]) {
                                handleDepartureClick(outboundGraphData[index]);
                            }
                        }}
                        onMouseMove={(e) => {
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            const payload = (e as any)?.activePayload?.[0]?.payload;
                            if (payload) {
                                handleGraphHover(payload);
                            }
                        }}
                        onMouseLeave={handleGraphLeave}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis
                            dataKey="displayDate"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "#64748b", fontSize: 12 }}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "#64748b", fontSize: 12 }}
                            tickFormatter={(value) => `$${value}`}
                            width={50}
                        />
                        <Tooltip
                            content={<CustomTooltip />}
                            cursor={false}
                            allowEscapeViewBox={{ x: true, y: true }}
                            animationDuration={0}
                        />
                        <Line
                            type="monotone"
                            dataKey="price"
                            stroke="#6366f1"
                            strokeWidth={2}
                            dot={(props) => (
                                <CustomDot
                                    {...props}
                                    isSelected={props.payload?.date === selectedDeparture}
                                    isHovered={props.payload?.date === hoveredDate}
                                    onClick={handleDepartureClick}
                                />
                            )}
                            activeDot={false}
                        />
                        {selectedDeparture && (
                            <ReferenceLine
                                x={outboundGraphData.find(d => d.date === selectedDeparture)?.displayDate}
                                stroke="#d946ef"
                                strokeDasharray="3 3"
                            />
                        )}
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Return Graph */}
            <div className="rounded-xl border border-white/10 bg-canvas-elevated p-4 select-none focus:outline-none" tabIndex={-1}>
                <div className="flex items-center gap-2 mb-4">
                    <Airplane className="h-5 w-5 text-amber-400" weight="fill" style={{ transform: "scaleX(-1)" }} />
                    <h3 className="font-semibold text-white">Return Flight</h3>
                    <input
                        type="date"
                        value={selectedReturn || ""}
                        onChange={handleReturnDateChange}
                        className="ml-auto bg-canvas-surface border border-white/10 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                    {getReturnPrice() > 0 && (
                        <span className="font-medium text-emerald-400">
                            ${getReturnPrice()}
                        </span>
                    )}
                </div>

                <ResponsiveContainer width="100%" height={160} className="select-none" style={{ userSelect: 'none' }}>
                    <LineChart
                        data={returnGraphData}
                        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                        style={{ userSelect: 'none', cursor: 'crosshair' }}
                        onClick={(e) => {
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            const chartEvent = e as any;
                            const index = chartEvent?.activeTooltipIndex;
                            if (index !== undefined && index >= 0 && returnGraphData[index]) {
                                handleReturnClick(returnGraphData[index]);
                            }
                        }}
                        onMouseMove={(e) => {
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            const payload = (e as any)?.activePayload?.[0]?.payload;
                            if (payload) {
                                // Return = Outbound + Duration
                                // So Outbound = Return - Duration
                                const hoveredReturn = new Date(payload.date);
                                const correspondingOutbound = new Date(hoveredReturn);
                                correspondingOutbound.setDate(hoveredReturn.getDate() - duration);
                                handleGraphHover({ ...payload, date: correspondingOutbound.toISOString().split("T")[0] });
                            }
                        }}
                        onMouseLeave={handleGraphLeave}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis
                            dataKey="displayDate"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "#64748b", fontSize: 12 }}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "#64748b", fontSize: 12 }}
                            tickFormatter={(value) => `$${value}`}
                            width={50}
                        />
                        <Tooltip
                            content={<CustomTooltip />}
                            cursor={false}
                            allowEscapeViewBox={{ x: true, y: true }}
                            animationDuration={0}
                        />
                        <Line
                            type="monotone"
                            dataKey="price"
                            stroke="#f59e0b"
                            strokeWidth={2}
                            dot={(props) => (
                                <CustomDot
                                    {...props}
                                    isSelected={props.payload?.date === selectedReturn}
                                    isHovered={(function () {
                                        if (!hoveredDate) return false;
                                        const date = new Date(hoveredDate);
                                        date.setDate(date.getDate() + duration);
                                        return props.payload?.date === date.toISOString().split("T")[0];
                                    })()}
                                    onClick={handleReturnClick}
                                />
                            )}
                            activeDot={false}
                        />
                        {selectedReturn && (
                            <ReferenceLine
                                x={returnGraphData.find(d => d.date === selectedReturn)?.displayDate}
                                stroke="#d946ef"
                                strokeDasharray="3 3"
                            />
                        )}
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Cost Summary Footer - Only show if selection made */}
            {selectedDeparture && selectedReturn ? (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <div className="text-sm text-text-secondary">Total Flight Cost</div>
                            <div className="flex items-baseline gap-2">
                                <span className="text-3xl font-bold text-white">${totalPrice}</span>
                                <span className="text-sm text-text-tertiary">for 1 passenger</span>
                            </div>
                            <div className="text-xs text-emerald-400 flex items-center gap-1">
                                <CheckCircle className="h-3 w-3" weight="fill" />
                                Best combination found
                            </div>
                        </div>

                        <button
                            onClick={handleConfirm}
                            className="flex items-center gap-2 px-6 py-3 rounded-xl font-medium bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg"
                        >
                            Confirm Dates & View Flights
                            <ArrowRight className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            ) : (
                <div className="rounded-xl border border-white/5 bg-canvas-elevated p-8 text-center">
                    <p className="text-text-secondary">Select your flight dates to see total cost</p>
                </div>
            )}
        </motion.div>
    );
}
