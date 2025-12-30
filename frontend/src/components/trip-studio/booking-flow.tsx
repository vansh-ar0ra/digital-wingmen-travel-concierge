/**
 * Booking Flow Components
 * Payment method selection, confirmation, and error handling
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import {
    CreditCard,
    GoogleLogo,
    AppleLogo,
    Check,
    Warning,
    ShieldCheck,
    Airplane,
    Bed,
    Sparkle,
    CircleNotch,
} from '@phosphor-icons/react';
import { motion, AnimatePresence } from 'framer-motion';
import { FlightData } from './flight-selection';
import { HotelData, RoomData } from './hotel-selection';

export type PaymentMethod = 'credit_card' | 'google_pay' | 'apple_pay';

interface PaymentMethodOption {
    id: PaymentMethod;
    name: string;
    icon: React.ElementType;
    description: string;
    disabled?: boolean;
    disabledReason?: string;
}

const paymentMethods: PaymentMethodOption[] = [
    {
        id: 'google_pay',
        name: 'Google Pay',
        icon: GoogleLogo,
        description: 'Pay with your Google account',
    },
    {
        id: 'apple_pay',
        name: 'Apple Pay',
        icon: AppleLogo,
        description: 'Pay with Face ID or Touch ID',
        disabled: true,
        disabledReason: 'Apple Pay unavailable for this transaction',
    },
    {
        id: 'credit_card',
        name: 'Credit Card',
        icon: CreditCard,
        description: 'Visa, Mastercard, Amex',
    },
];

/**
 * Payment Method Selector
 */
interface PaymentMethodSelectorProps {
    selectedMethod?: PaymentMethod;
    onSelect: (method: PaymentMethod) => void;
    className?: string;
}

export function PaymentMethodSelector({
    selectedMethod,
    onSelect,
    className,
}: PaymentMethodSelectorProps) {
    return (
        <div className={cn("space-y-3", className)}>
            <div className="flex items-center gap-2 mb-4">
                <CreditCard className="h-5 w-5 text-brand-indigo" weight="fill" />
                <h3 className="font-semibold text-text-primary">Payment Method</h3>
            </div>

            {paymentMethods.map((method) => {
                const Icon = method.icon;
                const isSelected = selectedMethod === method.id;

                return (
                    <motion.button
                        key={method.id}
                        whileHover={{ scale: method.disabled ? 1 : 1.01 }}
                        whileTap={{ scale: method.disabled ? 1 : 0.99 }}
                        disabled={method.disabled}
                        onClick={() => !method.disabled && onSelect(method.id)}
                        className={cn(
                            "w-full flex items-center gap-4 p-4 rounded-xl transition-all duration-200",
                            "border-2",
                            method.disabled && "opacity-50 cursor-not-allowed",
                            !method.disabled && !isSelected && "border-white/10 bg-canvas-elevated hover:border-white/20",
                            isSelected && "border-brand-indigo bg-brand-indigo/10"
                        )}
                    >
                        <div className={cn(
                            "h-10 w-10 rounded-lg flex items-center justify-center",
                            isSelected ? "bg-brand-indigo" : "bg-canvas-surface"
                        )}>
                            <Icon className={cn(
                                "h-5 w-5",
                                isSelected ? "text-white" : "text-text-primary"
                            )} weight="fill" />
                        </div>

                        <div className="flex-1 text-left">
                            <div className="font-medium text-text-primary">{method.name}</div>
                            <div className="text-xs text-text-secondary">
                                {method.disabled ? method.disabledReason : method.description}
                            </div>
                        </div>

                        {isSelected && (
                            <Check className="h-5 w-5 text-brand-indigo" weight="bold" />
                        )}

                        {method.disabled && (
                            <Warning className="h-5 w-5 text-amber-400" />
                        )}
                    </motion.button>
                );
            })}
        </div>
    );
}

/**
 * Booking Summary Card
 */
interface BookingSummaryProps {
    flight?: FlightData;
    hotel?: HotelData;
    room?: RoomData;
    nights?: number;
    travelers?: number;
    className?: string;
}

export function BookingSummary({
    flight,
    hotel,
    room,
    nights = 1,
    travelers = 1,
    className,
}: BookingSummaryProps) {
    const flightTotal = flight ? flight.price * travelers : 0;
    const hotelTotal = room ? room.pricePerNight * nights : (hotel ? hotel.pricePerNight * nights : 0);
    const total = flightTotal + hotelTotal;

    return (
        <div className={cn(
            "p-4 rounded-xl bg-canvas-elevated border border-white/10",
            className
        )}>
            <h3 className="font-semibold text-text-primary mb-4">Booking Summary</h3>

            <div className="space-y-3">
                {/* Flight */}
                {flight && (
                    <div className="flex items-center justify-between py-2 border-b border-white/5">
                        <div className="flex items-center gap-2">
                            <Airplane className="h-4 w-4 text-brand-indigo" weight="fill" />
                            <div>
                                <div className="text-sm text-text-primary">{flight.airline} {flight.flightNumber}</div>
                                <div className="text-xs text-text-tertiary">
                                    {flight.departureAirport} → {flight.arrivalAirport} • {travelers} traveler{travelers > 1 ? 's' : ''}
                                </div>
                            </div>
                        </div>
                        <div className="text-sm font-medium text-text-primary">${flightTotal}</div>
                    </div>
                )}

                {/* Hotel */}
                {hotel && (
                    <div className="flex items-center justify-between py-2 border-b border-white/5">
                        <div className="flex items-center gap-2">
                            <Bed className="h-4 w-4 text-brand-indigo" weight="fill" />
                            <div>
                                <div className="text-sm text-text-primary">{hotel.name}</div>
                                <div className="text-xs text-text-tertiary">
                                    {room?.name || 'Standard Room'} • {nights} night{nights > 1 ? 's' : ''}
                                </div>
                            </div>
                        </div>
                        <div className="text-sm font-medium text-text-primary">${hotelTotal}</div>
                    </div>
                )}

                {/* Total */}
                <div className="flex items-center justify-between pt-2">
                    <div className="font-semibold text-text-primary">Total</div>
                    <div className="text-xl font-bold text-brand-indigo">${total}</div>
                </div>
            </div>
        </div>
    );
}

/**
 * Booking Confirmation Screen
 */
interface BookingConfirmationProps {
    bookingReference: string;
    onContinue?: () => void;
    onClose?: () => void;
    className?: string;
}

export function BookingConfirmation({
    bookingReference,
    onContinue,
    onClose,
    className,
}: BookingConfirmationProps) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={cn(
                "relative flex flex-col items-center justify-center p-8 rounded-2xl",
                "bg-gradient-to-b from-brand-indigo/20 to-canvas-elevated",
                "border border-brand-indigo/30",
                className
            )}
        >
            {/* Close Button */}
            {onClose && (
                <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 rounded-lg hover:bg-white/10 text-text-tertiary hover:text-white transition-colors"
                    title="Close and continue to Pre-Trip"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </motion.button>
            )}

            {/* Success Animation */}
            <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="h-20 w-20 rounded-full bg-emerald-500/20 flex items-center justify-center mb-6"
            >
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.4 }}
                >
                    <Check className="h-10 w-10 text-emerald-400" weight="bold" />
                </motion.div>
            </motion.div>

            <motion.h2
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="text-2xl font-bold text-text-primary mb-2"
            >
                Booking Confirmed!
            </motion.h2>

            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-text-secondary text-center mb-6"
            >
                Your trip has been successfully booked.
            </motion.p>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="px-4 py-2 rounded-lg bg-canvas-surface border border-white/10 mb-6"
            >
                <div className="text-xs text-text-tertiary mb-1">Booking Reference</div>
                <div className="text-lg font-mono font-bold text-brand-indigo">{bookingReference}</div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="flex items-center gap-2 text-xs text-text-tertiary mb-6"
            >
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>Confirmation email sent to your inbox</span>
            </motion.div>

            <div className="flex flex-col gap-2 items-center">
                {onContinue && (
                    <motion.button
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.9 }}
                        onClick={onContinue}
                        className="px-6 py-3 rounded-xl bg-brand-indigo text-white font-medium hover:bg-brand-rose transition-colors"
                    >
                        View Your Trip
                    </motion.button>
                )}
            </div>
        </motion.div>
    );
}

/**
 * Payment Error Screen
 */
interface PaymentErrorProps {
    error: string;
    onRetry?: () => void;
    onChangeMethod?: () => void;
    className?: string;
}

export function PaymentError({
    error,
    onRetry,
    onChangeMethod,
    className,
}: PaymentErrorProps) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={cn(
                "p-6 rounded-xl bg-red-500/10 border border-red-500/30",
                className
            )}
        >
            <div className="flex items-start gap-3">
                <Warning className="h-6 w-6 text-red-400 flex-shrink-0" weight="fill" />
                <div className="flex-1">
                    <h3 className="font-semibold text-red-400 mb-1">Payment Failed</h3>
                    <p className="text-sm text-text-secondary mb-4">{error}</p>

                    <div className="flex gap-3">
                        {onRetry && (
                            <button
                                onClick={onRetry}
                                className="px-4 py-2 rounded-lg bg-canvas-surface border border-white/10 text-text-primary text-sm hover:bg-canvas-highlight transition-colors"
                            >
                                Try Again
                            </button>
                        )}
                        {onChangeMethod && (
                            <button
                                onClick={onChangeMethod}
                                className="px-4 py-2 rounded-lg bg-brand-indigo text-white text-sm hover:bg-brand-rose transition-colors"
                            >
                                Use Different Method
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

/**
 * Processing Payment Overlay
 */
interface ProcessingPaymentProps {
    isVisible: boolean;
}

export function ProcessingPayment({ isVisible }: ProcessingPaymentProps) {
    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-canvas-base/80 backdrop-blur-sm"
                >
                    <motion.div
                        initial={{ scale: 0.9 }}
                        animate={{ scale: 1 }}
                        className="flex flex-col items-center gap-4 p-8 rounded-2xl bg-canvas-elevated border border-white/10"
                    >
                        <CircleNotch className="h-12 w-12 text-brand-indigo animate-spin" weight="bold" />
                        <div className="text-lg font-semibold text-text-primary">Processing Payment</div>
                        <div className="text-sm text-text-secondary">Please wait...</div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
