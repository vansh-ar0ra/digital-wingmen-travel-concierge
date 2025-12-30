/**
 * Journey Controls
 * Backtracking, skip/defer, cancel, and recovery flow components
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowLeft,
    ArrowRight,
    X,
    ArrowsClockwise,
    Clock,
    Check,
    Warning,
    CaretRight,
} from '@phosphor-icons/react';

/**
 * Back Button - Return to previous step
 */
interface BackButtonProps {
    label?: string;
    onClick: () => void;
    disabled?: boolean;
    className?: string;
}

export function BackButton({ label = 'Go Back', onClick, disabled, className }: BackButtonProps) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={cn(
                "flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary transition-colors",
                disabled && "opacity-50 cursor-not-allowed",
                className
            )}
        >
            <ArrowLeft className="h-4 w-4" />
            {label}
        </button>
    );
}

/**
 * Skip Button - Defer action for later
 */
interface SkipButtonProps {
    label?: string;
    reason?: string;
    onClick: () => void;
    className?: string;
}

export function SkipButton({ label = 'Decide Later', reason, onClick, className }: SkipButtonProps) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-text-tertiary hover:text-text-secondary hover:bg-white/5 transition-colors",
                className
            )}
        >
            <Clock className="h-4 w-4" />
            {label}
            {reason && (
                <span className="text-xs text-text-tertiary">({reason})</span>
            )}
        </button>
    );
}

/**
 * Cancel Button - Abort current flow
 */
interface CancelButtonProps {
    label?: string;
    confirmMessage?: string;
    onClick: () => void;
    className?: string;
}

export function CancelButton({ label = 'Cancel', confirmMessage, onClick, className }: CancelButtonProps) {
    const [showConfirm, setShowConfirm] = React.useState(false);

    const handleClick = () => {
        if (confirmMessage && !showConfirm) {
            setShowConfirm(true);
        } else {
            onClick();
            setShowConfirm(false);
        }
    };

    return (
        <div className="relative">
            <button
                onClick={handleClick}
                className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors",
                    showConfirm
                        ? "bg-red-500/20 text-red-400"
                        : "text-text-tertiary hover:text-red-400 hover:bg-red-500/10",
                    className
                )}
            >
                <X className="h-4 w-4" />
                {showConfirm ? 'Confirm Cancel' : label}
            </button>

            {/* Cancel confirmation dropdown */}
            <AnimatePresence>
                {showConfirm && confirmMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute top-full left-0 mt-2 p-3 rounded-lg bg-canvas-elevated border border-red-500/30 shadow-xl z-10 min-w-[200px]"
                    >
                        <p className="text-sm text-text-secondary mb-3">{confirmMessage}</p>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setShowConfirm(false)}
                                className="flex-1 px-2 py-1 rounded bg-canvas-surface text-text-secondary text-xs hover:text-text-primary"
                            >
                                Keep Going
                            </button>
                            <button
                                onClick={onClick}
                                className="flex-1 px-2 py-1 rounded bg-red-500/20 text-red-400 text-xs hover:bg-red-500/30"
                            >
                                Yes, Cancel
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

/**
 * Recovery Flow - Handle errors with retry options
 */
interface RecoveryOption {
    id: string;
    label: string;
    description?: string;
    icon?: React.ElementType;
    action: () => void;
    primary?: boolean;
}

interface RecoveryFlowProps {
    title: string;
    message: string;
    options: RecoveryOption[];
    className?: string;
}

export function RecoveryFlow({ title, message, options, className }: RecoveryFlowProps) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={cn(
                "p-6 rounded-xl bg-canvas-elevated border border-red-500/30 shadow-xl",
                className
            )}
        >
            <div className="flex items-start gap-4 mb-6">
                <div className="h-12 w-12 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
                    <Warning className="h-6 w-6 text-red-400" weight="fill" />
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
                    <p className="text-sm text-text-secondary mt-1">{message}</p>
                </div>
            </div>

            <div className="space-y-2">
                {options.map((option) => {
                    const Icon = option.icon || ArrowRight;
                    return (
                        <button
                            key={option.id}
                            onClick={option.action}
                            className={cn(
                                "w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors",
                                option.primary
                                    ? "bg-brand-indigo text-white hover:bg-brand-indigo/90"
                                    : "bg-canvas-surface text-text-primary hover:bg-white/10"
                            )}
                        >
                            <Icon className="h-5 w-5 flex-shrink-0" />
                            <div className="flex-1">
                                <p className="font-medium">{option.label}</p>
                                {option.description && (
                                    <p className={cn(
                                        "text-xs mt-0.5",
                                        option.primary ? "text-white/70" : "text-text-tertiary"
                                    )}>
                                        {option.description}
                                    </p>
                                )}
                            </div>
                            <CaretRight className="h-4 w-4 flex-shrink-0" />
                        </button>
                    );
                })}
            </div>
        </motion.div>
    );
}

/**
 * Action Bar - Common controls for phase views
 */
interface ActionBarProps {
    showBack?: boolean;
    backLabel?: string;
    onBack?: () => void;
    showSkip?: boolean;
    skipLabel?: string;
    onSkip?: () => void;
    showCancel?: boolean;
    cancelLabel?: string;
    cancelConfirm?: string;
    onCancel?: () => void;
    primaryAction?: {
        label: string;
        onClick: () => void;
        disabled?: boolean;
    };
    className?: string;
}

export function ActionBar({
    showBack,
    backLabel,
    onBack,
    showSkip,
    skipLabel,
    onSkip,
    showCancel,
    cancelLabel,
    cancelConfirm,
    onCancel,
    primaryAction,
    className,
}: ActionBarProps) {
    return (
        <div className={cn("flex items-center justify-between py-4 border-t border-white/10", className)}>
            <div className="flex items-center gap-4">
                {showBack && onBack && (
                    <BackButton label={backLabel} onClick={onBack} />
                )}
                {showSkip && onSkip && (
                    <SkipButton label={skipLabel} onClick={onSkip} />
                )}
            </div>

            <div className="flex items-center gap-4">
                {showCancel && onCancel && (
                    <CancelButton label={cancelLabel} confirmMessage={cancelConfirm} onClick={onCancel} />
                )}
                {primaryAction && (
                    <button
                        onClick={primaryAction.onClick}
                        disabled={primaryAction.disabled}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-indigo text-white font-medium transition-colors",
                            primaryAction.disabled
                                ? "opacity-50 cursor-not-allowed"
                                : "hover:bg-brand-indigo/90"
                        )}
                    >
                        {primaryAction.label}
                        <ArrowRight className="h-4 w-4" />
                    </button>
                )}
            </div>
        </div>
    );
}

/**
 * Deferred Items List
 * Shows items user skipped for later
 */
interface DeferredItem {
    id: string;
    label: string;
    phase: string;
    action: () => void;
}

interface DeferredItemsProps {
    items: DeferredItem[];
    className?: string;
}

export function DeferredItemsList({ items, className }: DeferredItemsProps) {
    if (items.length === 0) return null;

    return (
        <div className={cn("p-4 rounded-xl bg-amber-500/10 border border-amber-500/20", className)}>
            <div className="flex items-center gap-2 mb-3">
                <Clock className="h-4 w-4 text-amber-400" />
                <h4 className="font-medium text-amber-400">Decide Later ({items.length})</h4>
            </div>
            <ul className="space-y-2">
                {items.map((item) => (
                    <li key={item.id} className="flex items-center justify-between">
                        <div>
                            <span className="text-sm text-text-primary">{item.label}</span>
                            <span className="text-xs text-text-tertiary ml-2">({item.phase})</span>
                        </div>
                        <button
                            onClick={item.action}
                            className="text-xs text-brand-indigo hover:underline"
                        >
                            Complete now
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}
