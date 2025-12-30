/**
 * In-Trip Components
 * Trip monitor dashboard, transit guide, map view, and alerts
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import {
    Airplane,
    Cloud,
    Sun,
    CloudRain,
    Ticket,
    MapPin,
    Clock,
    Warning,
    CheckCircle,
    CaretRight,
    NavigationArrow,
    Car,
    Train,
    Bus,
    Taxi,
    PersonSimpleWalk,
    X,
} from '@phosphor-icons/react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Flight Status Types
 */
export type FlightStatus = 'on_time' | 'delayed' | 'cancelled' | 'boarding' | 'departed' | 'arrived';

export interface FlightStatusData {
    flightNumber: string;
    airline: string;
    departureAirport: string;
    arrivalAirport: string;
    scheduledDeparture: string;
    actualDeparture?: string;
    scheduledArrival: string;
    actualArrival?: string;
    status: FlightStatus;
    gate?: string;
    terminal?: string;
    delayMinutes?: number;
}

const flightStatusConfig: Record<FlightStatus, { label: string; color: string; bgColor: string }> = {
    on_time: { label: 'On Time', color: 'text-emerald-400', bgColor: 'bg-emerald-500/20' },
    delayed: { label: 'Delayed', color: 'text-amber-400', bgColor: 'bg-amber-500/20' },
    cancelled: { label: 'Cancelled', color: 'text-red-400', bgColor: 'bg-red-500/20' },
    boarding: { label: 'Boarding', color: 'text-brand-indigo', bgColor: 'bg-brand-indigo/20' },
    departed: { label: 'Departed', color: 'text-blue-400', bgColor: 'bg-blue-500/20' },
    arrived: { label: 'Arrived', color: 'text-emerald-400', bgColor: 'bg-emerald-500/20' },
};

/**
 * Flight Status Card
 */
interface FlightStatusCardProps {
    flight: FlightStatusData;
    className?: string;
}

export function FlightStatusCard({ flight, className }: FlightStatusCardProps) {
    const config = flightStatusConfig[flight.status];

    return (
        <div className={cn(
            "p-4 rounded-xl bg-canvas-elevated border border-white/10",
            className
        )}>
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Airplane className="h-5 w-5 text-brand-indigo" weight="fill" />
                    <div>
                        <div className="font-semibold text-text-primary">{flight.flightNumber}</div>
                        <div className="text-xs text-text-tertiary">{flight.airline}</div>
                    </div>
                </div>
                <div className={cn("px-2 py-1 rounded-full text-xs font-medium", config.bgColor, config.color)}>
                    {config.label}
                    {flight.delayMinutes && flight.status === 'delayed' && ` (+${flight.delayMinutes}min)`}
                </div>
            </div>

            <div className="flex items-center justify-between">
                <div className="text-center">
                    <div className="text-2xl font-bold text-text-primary">{flight.scheduledDeparture}</div>
                    <div className="text-sm text-text-secondary">{flight.departureAirport}</div>
                    {flight.gate && <div className="text-xs text-text-tertiary mt-1">Gate {flight.gate}</div>}
                </div>

                <div className="flex-1 flex flex-col items-center px-4">
                    <div className="w-full h-px bg-white/20 relative">
                        <Airplane className="absolute left-1/2 -translate-x-1/2 -top-2 h-4 w-4 text-brand-indigo rotate-90" weight="fill" />
                    </div>
                </div>

                <div className="text-center">
                    <div className="text-2xl font-bold text-text-primary">{flight.scheduledArrival}</div>
                    <div className="text-sm text-text-secondary">{flight.arrivalAirport}</div>
                    {flight.terminal && <div className="text-xs text-text-tertiary mt-1">Terminal {flight.terminal}</div>}
                </div>
            </div>

            {flight.status === 'delayed' && flight.actualDeparture && (
                <div className="mt-3 pt-3 border-t border-white/5 text-sm text-amber-400">
                    New departure: {flight.actualDeparture}
                </div>
            )}
        </div>
    );
}

/**
 * Weather Widget
 */
export interface WeatherData {
    condition: 'sunny' | 'cloudy' | 'rainy' | 'stormy';
    temperature: number;
    location: string;
    forecast?: string;
}

const weatherIcons: Record<string, React.ElementType> = {
    sunny: Sun,
    cloudy: Cloud,
    rainy: CloudRain,
    stormy: CloudRain,
};

interface WeatherWidgetProps {
    weather: WeatherData;
    className?: string;
}

export function WeatherWidget({ weather, className }: WeatherWidgetProps) {
    const Icon = weatherIcons[weather.condition] || Cloud;

    return (
        <div className={cn(
            "p-4 rounded-xl bg-canvas-elevated border border-white/10",
            className
        )}>
            <div className="flex items-center justify-between">
                <div>
                    <div className="text-xs text-text-tertiary mb-1">{weather.location}</div>
                    <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-bold text-text-primary">{weather.temperature}°</span>
                        <span className="text-text-tertiary capitalize">{weather.condition}</span>
                    </div>
                    {weather.forecast && (
                        <div className="text-xs text-text-secondary mt-1">{weather.forecast}</div>
                    )}
                </div>
                <Icon className={cn(
                    "h-12 w-12",
                    weather.condition === 'sunny' && "text-amber-400",
                    weather.condition === 'cloudy' && "text-gray-400",
                    weather.condition === 'rainy' && "text-blue-400",
                    weather.condition === 'stormy' && "text-purple-400"
                )} weight="fill" />
            </div>
        </div>
    );
}

/**
 * Transit Guide
 */
export type TransitMode = 'walk' | 'drive' | 'taxi' | 'train' | 'bus';

export interface TransitStep {
    id: string;
    mode: TransitMode;
    instruction: string;
    duration: string;
    distance?: string;
}

const transitIcons: Record<TransitMode, React.ElementType> = {
    walk: PersonSimpleWalk,
    drive: Car,
    taxi: Taxi,
    train: Train,
    bus: Bus,
};

interface TransitGuideProps {
    from: string;
    to: string;
    departBy?: string;
    arriveBy?: string;
    steps: TransitStep[];
    className?: string;
}

export function TransitGuide({ from, to, departBy, arriveBy, steps, className }: TransitGuideProps) {
    return (
        <div className={cn(
            "p-4 rounded-xl bg-canvas-elevated border border-white/10",
            className
        )}>
            <div className="flex items-center gap-2 mb-4">
                <NavigationArrow className="h-5 w-5 text-brand-indigo" weight="fill" />
                <h3 className="font-semibold text-text-primary">Transit Guide</h3>
            </div>

            {/* Route Header */}
            <div className="flex items-center gap-3 mb-4 p-3 rounded-lg bg-canvas-surface">
                <div className="flex-1">
                    <div className="text-xs text-text-tertiary">From</div>
                    <div className="text-sm font-medium text-text-primary">{from}</div>
                </div>
                <CaretRight className="h-4 w-4 text-text-tertiary" />
                <div className="flex-1">
                    <div className="text-xs text-text-tertiary">To</div>
                    <div className="text-sm font-medium text-text-primary">{to}</div>
                </div>
            </div>

            {/* Time Info */}
            {(departBy || arriveBy) && (
                <div className="flex items-center gap-4 mb-4 text-sm">
                    {departBy && (
                        <div className="flex items-center gap-1 text-text-secondary">
                            <Clock className="h-4 w-4" />
                            <span>Depart by {departBy}</span>
                        </div>
                    )}
                    {arriveBy && (
                        <div className="flex items-center gap-1 text-emerald-400">
                            <CheckCircle className="h-4 w-4" weight="fill" />
                            <span>Arrive by {arriveBy}</span>
                        </div>
                    )}
                </div>
            )}

            {/* Steps */}
            <div className="space-y-2">
                {steps.map((step, index) => {
                    const Icon = transitIcons[step.mode];
                    return (
                        <div key={step.id} className="flex items-start gap-3">
                            <div className="flex flex-col items-center">
                                <div className="h-8 w-8 rounded-lg bg-brand-indigo/20 flex items-center justify-center">
                                    <Icon className="h-4 w-4 text-brand-indigo" weight="fill" />
                                </div>
                                {index < steps.length - 1 && (
                                    <div className="w-px h-6 bg-white/10 mt-1" />
                                )}
                            </div>
                            <div className="flex-1 py-1">
                                <div className="text-sm text-text-primary">{step.instruction}</div>
                                <div className="text-xs text-text-tertiary">
                                    {step.duration}{step.distance && ` • ${step.distance}`}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

/**
 * Alert Banner
 */
export type AlertType = 'info' | 'warning' | 'error' | 'success';

interface AlertBannerProps {
    type: AlertType;
    title: string;
    message: string;
    onDismiss?: () => void;
    action?: {
        label: string;
        onClick: () => void;
    };
}

const alertConfig: Record<AlertType, { bgColor: string; borderColor: string; textColor: string; icon: React.ElementType }> = {
    info: { bgColor: 'bg-blue-500/10', borderColor: 'border-blue-500/30', textColor: 'text-blue-400', icon: Airplane },
    warning: { bgColor: 'bg-amber-500/10', borderColor: 'border-amber-500/30', textColor: 'text-amber-400', icon: Warning },
    error: { bgColor: 'bg-red-500/10', borderColor: 'border-red-500/30', textColor: 'text-red-400', icon: Warning },
    success: { bgColor: 'bg-emerald-500/10', borderColor: 'border-emerald-500/30', textColor: 'text-emerald-400', icon: CheckCircle },
};

export function AlertBanner({ type, title, message, onDismiss, action }: AlertBannerProps) {
    const config = alertConfig[type];
    const Icon = config.icon;

    return (
        <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={cn(
                "p-4 rounded-xl border",
                config.bgColor,
                config.borderColor
            )}
        >
            <div className="flex items-start gap-3">
                <Icon className={cn("h-5 w-5 flex-shrink-0 mt-0.5", config.textColor)} weight="fill" />
                <div className="flex-1">
                    <h4 className={cn("font-medium", config.textColor)}>{title}</h4>
                    <p className="text-sm text-text-secondary mt-0.5">{message}</p>
                    {action && (
                        <button
                            onClick={action.onClick}
                            className={cn("mt-2 text-sm font-medium hover:underline", config.textColor)}
                        >
                            {action.label} →
                        </button>
                    )}
                </div>
                {onDismiss && (
                    <button onClick={onDismiss} className="text-text-tertiary hover:text-text-primary">
                        <X className="h-4 w-4" />
                    </button>
                )}
            </div>
        </motion.div>
    );
}

/**
 * Trip Monitor Dashboard
 */
interface TripMonitorProps {
    flights?: FlightStatusData[];
    weather?: WeatherData;
    alerts?: Array<{
        id: string;
        type: AlertType;
        title: string;
        message: string;
    }>;
    onDismissAlert?: (id: string) => void;
    className?: string;
}

export function TripMonitor({ flights, weather, alerts, onDismissAlert, className }: TripMonitorProps) {
    return (
        <div className={cn("space-y-4", className)}>
            {/* Alerts */}
            <AnimatePresence>
                {alerts?.map((alert) => (
                    <AlertBanner
                        key={alert.id}
                        type={alert.type}
                        title={alert.title}
                        message={alert.message}
                        onDismiss={() => onDismissAlert?.(alert.id)}
                    />
                ))}
            </AnimatePresence>

            {/* Weather */}
            {weather && <WeatherWidget weather={weather} />}

            {/* Flight Status */}
            {flights?.map((flight) => (
                <FlightStatusCard key={flight.flightNumber} flight={flight} />
            ))}
        </div>
    );
}
