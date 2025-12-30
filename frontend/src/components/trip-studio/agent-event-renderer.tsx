/**
 * Agent Event Renderer
 * Renders structured SSE events from backend agents with rich UI
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Sparkle,
    Airplane,
    Bed,
    MapPin,
    Ticket,
    CreditCard,
    CheckCircle,
    Warning,
    Compass,
    Cloud,
    FirstAidKit,
    ShieldCheck,
    Suitcase,
    CaretRight,
    ArrowsClockwise,
} from '@phosphor-icons/react';

// Agent Output Types (matching backend Pydantic schemas)
export interface DestinationIdea {
    name: string;
    country: string;
    description: string;
    highlights: string[];
    best_for: string[];
    image_url?: string;
}

export interface POISuggestion {
    name: string;
    category: string;
    description: string;
    rating?: number;
    price_level?: string;
    duration?: string;
}

export interface FlightOption {
    airline: string;
    flight_number: string;
    departure_time: string;
    arrival_time: string;
    departure_airport: string;
    arrival_airport: string;
    price: number;
    duration: string;
    stops: number;
}

export interface HotelOption {
    name: string;
    address: string;
    rating: number;
    price_per_night: number;
    amenities: string[];
    image_url?: string;
}

export interface MonitorResult {
    type: 'flight' | 'event' | 'weather';
    status: 'ok' | 'warning' | 'alert';
    title: string;
    message: string;
    action?: string;
}

export interface AgentOutput {
    type: 'destinations' | 'pois' | 'flights' | 'hotels' | 'monitor' | 'text' | 'function_call' | 'error';
    agent: string;
    data: unknown;
    timestamp: Date;
}

// Agent Icons Map
const agentIcons: Record<string, { icon: React.ElementType; color: string }> = {
    place_agent: { icon: MapPin, color: 'text-emerald-400' },
    poi_agent: { icon: Compass, color: 'text-amber-400' },
    flight_search_agent: { icon: Airplane, color: 'text-blue-400' },
    flight_seat_selection_agent: { icon: Ticket, color: 'text-indigo-400' },
    hotel_search_agent: { icon: Bed, color: 'text-purple-400' },
    hotel_room_selection_agent: { icon: Bed, color: 'text-pink-400' },
    booking_agent: { icon: CreditCard, color: 'text-green-400' },
    pre_trip_agent: { icon: ShieldCheck, color: 'text-cyan-400' },
    what_to_pack_agent: { icon: Suitcase, color: 'text-orange-400' },
    trip_monitor_agent: { icon: ArrowsClockwise, color: 'text-red-400' },
    in_trip_agent: { icon: Compass, color: 'text-teal-400' },
    day_of_agent: { icon: MapPin, color: 'text-lime-400' },
    post_trip_agent: { icon: Sparkle, color: 'text-rose-400' },
};

/**
 * Destination Cards Renderer
 */
function DestinationsRenderer({ destinations, onSelect }: {
    destinations: DestinationIdea[];
    onSelect?: (dest: DestinationIdea) => void;
}) {
    return (
        <div className="grid gap-3">
            {destinations.map((dest, i) => (
                <motion.div
                    key={dest.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    onClick={() => onSelect?.(dest)}
                    className="group p-4 rounded-xl bg-canvas-elevated border border-white/10 hover:border-brand-indigo/50 cursor-pointer transition-all"
                >
                    <div className="flex items-start gap-4">
                        <div className="h-16 w-16 rounded-lg bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center flex-shrink-0">
                            <MapPin className="h-6 w-6 text-emerald-400" weight="fill" />
                        </div>
                        <div className="flex-1">
                            <h4 className="font-semibold text-text-primary group-hover:text-brand-indigo transition-colors">
                                {dest.name}
                            </h4>
                            <p className="text-sm text-text-secondary">{dest.country}</p>
                            <p className="text-xs text-text-tertiary mt-1 line-clamp-2">{dest.description}</p>
                            {dest.best_for && dest.best_for.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-2">
                                    {dest.best_for.slice(0, 3).map((tag) => (
                                        <span key={tag} className="px-2 py-0.5 rounded-full bg-brand-indigo/10 text-brand-indigo text-xs">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                        <CaretRight className="h-5 w-5 text-text-tertiary group-hover:text-brand-indigo transition-colors" />
                    </div>
                </motion.div>
            ))}
        </div>
    );
}

/**
 * POI Suggestions Renderer
 */
function POIsRenderer({ pois, onSelect }: {
    pois: POISuggestion[];
    onSelect?: (poi: POISuggestion) => void;
}) {
    return (
        <div className="grid gap-2">
            {pois.map((poi, i) => (
                <motion.div
                    key={poi.name}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.2 }}
                    onClick={() => onSelect?.(poi)}
                    className="flex items-center gap-3 p-3 rounded-lg bg-canvas-surface border border-white/5 hover:border-amber-500/30 cursor-pointer transition-all"
                >
                    <Compass className="h-5 w-5 text-amber-400" weight="fill" />
                    <div className="flex-1">
                        <div className="flex items-center gap-2">
                            <span className="font-medium text-text-primary text-sm">{poi.name}</span>
                            <span className="px-1.5 py-0.5 rounded bg-white/5 text-text-tertiary text-xs">{poi.category}</span>
                        </div>
                        {poi.duration && <span className="text-xs text-text-tertiary">{poi.duration}</span>}
                    </div>
                    {poi.rating && (
                        <span className="text-sm text-amber-400 font-medium">{poi.rating}★</span>
                    )}
                </motion.div>
            ))}
        </div>
    );
}

/**
 * Flight Options Renderer
 */
function FlightsRenderer({ flights, onSelect }: {
    flights: FlightOption[];
    onSelect?: (flight: FlightOption) => void;
}) {
    return (
        <div className="space-y-2">
            {flights.map((flight, i) => (
                <motion.div
                    key={flight.flight_number}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => onSelect?.(flight)}
                    className="p-3 rounded-lg bg-canvas-surface border border-white/5 hover:border-blue-500/30 cursor-pointer transition-all"
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Airplane className="h-5 w-5 text-blue-400" weight="fill" />
                            <div>
                                <div className="font-medium text-text-primary text-sm">{flight.airline}</div>
                                <div className="text-xs text-text-tertiary">{flight.flight_number}</div>
                            </div>
                        </div>
                        <div className="text-center">
                            <div className="font-mono text-sm text-text-primary">{flight.departure_time} → {flight.arrival_time}</div>
                            <div className="text-xs text-text-tertiary">{flight.duration} • {flight.stops === 0 ? 'Direct' : `${flight.stops} stop`}</div>
                        </div>
                        <div className="text-right">
                            <div className="font-bold text-blue-400">${flight.price}</div>
                        </div>
                    </div>
                </motion.div>
            ))}
        </div>
    );
}

/**
 * Monitor Results Renderer
 */
function MonitorRenderer({ results }: { results: MonitorResult[] }) {
    const statusColors = {
        ok: 'border-emerald-500/30 bg-emerald-500/10',
        warning: 'border-amber-500/30 bg-amber-500/10',
        alert: 'border-red-500/30 bg-red-500/10',
    };
    const statusIcons = {
        ok: CheckCircle,
        warning: Warning,
        alert: Warning,
    };
    const statusTextColors = {
        ok: 'text-emerald-400',
        warning: 'text-amber-400',
        alert: 'text-red-400',
    };

    return (
        <div className="space-y-2">
            {results.map((result, i) => {
                const Icon = statusIcons[result.status];
                return (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={cn("p-3 rounded-lg border", statusColors[result.status])}
                    >
                        <div className="flex items-start gap-3">
                            <Icon className={cn("h-5 w-5 flex-shrink-0 mt-0.5", statusTextColors[result.status])} weight="fill" />
                            <div className="flex-1">
                                <div className={cn("font-medium text-sm", statusTextColors[result.status])}>{result.title}</div>
                                <p className="text-xs text-text-secondary mt-0.5">{result.message}</p>
                                {result.action && (
                                    <button className="text-xs text-brand-indigo hover:underline mt-1">
                                        {result.action} →
                                    </button>
                                )}
                            </div>
                        </div>
                    </motion.div>
                );
            })}
        </div>
    );
}

/**
 * Function Call Renderer (shows agent actions)
 */
function FunctionCallRenderer({ name, args }: { name: string; args: Record<string, unknown> }) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-canvas-surface border border-white/5"
        >
            <ArrowsClockwise className="h-4 w-4 text-brand-indigo animate-spin" />
            <span className="text-xs text-text-secondary">
                Calling <code className="px-1.5 py-0.5 rounded bg-brand-indigo/10 text-brand-indigo">{name}</code>
            </span>
        </motion.div>
    );
}

/**
 * Main Agent Event Renderer
 */
interface AgentEventRendererProps {
    output: AgentOutput;
    onSelectDestination?: (dest: DestinationIdea) => void;
    onSelectPOI?: (poi: POISuggestion) => void;
    onSelectFlight?: (flight: FlightOption) => void;
}

export function AgentEventRenderer({
    output,
    onSelectDestination,
    onSelectPOI,
    onSelectFlight,
}: AgentEventRendererProps) {
    const agentConfig = agentIcons[output.agent] || { icon: Sparkle, color: 'text-brand-indigo' };
    const Icon = agentConfig.icon;

    return (
        <div className="space-y-3">
            {/* Agent Badge */}
            <div className="flex items-center gap-2">
                <div className={cn("h-6 w-6 rounded-full bg-canvas-surface flex items-center justify-center")}>
                    <Icon className={cn("h-3.5 w-3.5", agentConfig.color)} weight="fill" />
                </div>
                <span className="text-xs font-medium text-text-secondary">
                    {output.agent.replace(/_/g, ' ').replace(/agent$/, '').trim()}
                </span>
            </div>

            {/* Content Renderer */}
            <AnimatePresence mode="wait">
                {output.type === 'destinations' && (
                    <DestinationsRenderer
                        destinations={output.data as DestinationIdea[]}
                        onSelect={onSelectDestination}
                    />
                )}
                {output.type === 'pois' && (
                    <POIsRenderer
                        pois={output.data as POISuggestion[]}
                        onSelect={onSelectPOI}
                    />
                )}
                {output.type === 'flights' && (
                    <FlightsRenderer
                        flights={output.data as FlightOption[]}
                        onSelect={onSelectFlight}
                    />
                )}
                {output.type === 'monitor' && (
                    <MonitorRenderer results={output.data as MonitorResult[]} />
                )}
                {output.type === 'function_call' && (
                    <FunctionCallRenderer
                        name={(output.data as { name: string }).name}
                        args={(output.data as { args: Record<string, unknown> }).args}
                    />
                )}
                {output.type === 'text' && (
                    <p className="text-sm text-text-primary leading-relaxed whitespace-pre-wrap">
                        {output.data as string}
                    </p>
                )}
                {output.type === 'error' && (
                    <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30">
                        <div className="flex items-center gap-2 text-red-400">
                            <Warning className="h-4 w-4" weight="fill" />
                            <span className="text-sm">{output.data as string}</span>
                        </div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

/**
 * Parse SSE event into AgentOutput
 */
export function parseAgentEvent(event: {
    author: string;
    content?: { parts: Array<{ text?: string; functionCall?: { name: string; args: unknown } }> };
    error?: string;
}): AgentOutput | null {
    if (event.error) {
        return {
            type: 'error',
            agent: event.author || 'system',
            data: event.error,
            timestamp: new Date(),
        };
    }

    if (!event.content?.parts) return null;

    for (const part of event.content.parts) {
        if (part.functionCall) {
            return {
                type: 'function_call',
                agent: event.author,
                data: part.functionCall,
                timestamp: new Date(),
            };
        }

        if (part.text) {
            // Try to parse as JSON for structured outputs
            try {
                const parsed = JSON.parse(part.text);
                if (Array.isArray(parsed) && parsed[0]?.name && parsed[0]?.country) {
                    return { type: 'destinations', agent: event.author, data: parsed, timestamp: new Date() };
                }
                if (Array.isArray(parsed) && parsed[0]?.category) {
                    return { type: 'pois', agent: event.author, data: parsed, timestamp: new Date() };
                }
                if (Array.isArray(parsed) && parsed[0]?.flight_number) {
                    return { type: 'flights', agent: event.author, data: parsed, timestamp: new Date() };
                }
                if (Array.isArray(parsed) && parsed[0]?.status && parsed[0]?.type) {
                    return { type: 'monitor', agent: event.author, data: parsed, timestamp: new Date() };
                }
            } catch {
                // Not JSON, treat as text
            }

            return {
                type: 'text',
                agent: event.author,
                data: part.text,
                timestamp: new Date(),
            };
        }
    }

    return null;
}
