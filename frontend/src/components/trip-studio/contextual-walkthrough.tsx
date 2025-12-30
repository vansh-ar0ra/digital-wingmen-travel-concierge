/**
 * Contextual Walkthroughs
 * Progressive onboarding with just-in-time guidance
 */

'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Sparkle,
    Lightbulb,
    ArrowRight,
    X,
    Check,
    Question,
    Target,
    Compass,
    Airplane,
    MapPin,
    Brain,
    Lightning,
    CaretRight,
    CaretLeft,
} from '@phosphor-icons/react';

// Walkthrough Types
export interface WalkthroughStep {
    id: string;
    title: string;
    description: string;
    targetSelector?: string; // CSS selector for spotlight
    position?: 'top' | 'bottom' | 'left' | 'right' | 'center';
    action?: {
        label: string;
        onClick: () => void;
    };
    tip?: string;
}

export interface Walkthrough {
    id: string;
    name: string;
    trigger: 'first_visit' | 'feature_discovery' | 'manual';
    steps: WalkthroughStep[];
}

// Feature Tips
export interface FeatureTip {
    id: string;
    feature: string;
    title: string;
    description: string;
    icon: React.ElementType;
    learnMoreUrl?: string;
    dismissed?: boolean;
}

/**
 * Spotlight Overlay
 */
interface SpotlightProps {
    targetRect?: DOMRect;
    isVisible: boolean;
}

function SpotlightOverlay({ targetRect, isVisible }: SpotlightProps) {
    if (!isVisible || !targetRect) return null;

    const padding = 8;
    const spotlightStyle = {
        top: targetRect.top - padding,
        left: targetRect.left - padding,
        width: targetRect.width + padding * 2,
        height: targetRect.height + padding * 2,
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] pointer-events-none"
        >
            {/* Overlay with hole */}
            <svg className="absolute inset-0 w-full h-full">
                <defs>
                    <mask id="spotlight-mask">
                        <rect width="100%" height="100%" fill="white" />
                        <rect
                            x={spotlightStyle.left}
                            y={spotlightStyle.top}
                            width={spotlightStyle.width}
                            height={spotlightStyle.height}
                            rx="12"
                            fill="black"
                        />
                    </mask>
                </defs>
                <rect
                    width="100%"
                    height="100%"
                    fill="rgba(0,0,0,0.75)"
                    mask="url(#spotlight-mask)"
                />
            </svg>

            {/* Spotlight ring */}
            <motion.div
                className="absolute rounded-xl ring-2 ring-brand-indigo ring-offset-2 ring-offset-transparent"
                style={spotlightStyle}
                animate={{ boxShadow: ['0 0 0 0 rgba(99, 102, 241, 0.4)', '0 0 0 8px rgba(99, 102, 241, 0)'] }}
                transition={{ duration: 1.5, repeat: Infinity }}
            />
        </motion.div>
    );
}

/**
 * Walkthrough Tooltip
 */
interface WalkthroughTooltipProps {
    step: WalkthroughStep;
    currentStep: number;
    totalSteps: number;
    targetRect?: DOMRect;
    onNext: () => void;
    onPrev: () => void;
    onSkip: () => void;
    onComplete: () => void;
}

function WalkthroughTooltip({
    step,
    currentStep,
    totalSteps,
    targetRect,
    onNext,
    onPrev,
    onSkip,
    onComplete,
}: WalkthroughTooltipProps) {
    const isLast = currentStep === totalSteps - 1;
    const isFirst = currentStep === 0;

    // Calculate position
    const getPosition = (): React.CSSProperties => {
        if (!targetRect || step.position === 'center') {
            return {
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
            };
        }

        const offset = 16;
        switch (step.position) {
            case 'top':
                return {
                    bottom: window.innerHeight - targetRect.top + offset,
                    left: targetRect.left + targetRect.width / 2,
                    transform: 'translateX(-50%)',
                };
            case 'bottom':
                return {
                    top: targetRect.bottom + offset,
                    left: targetRect.left + targetRect.width / 2,
                    transform: 'translateX(-50%)',
                };
            case 'left':
                return {
                    top: targetRect.top + targetRect.height / 2,
                    right: window.innerWidth - targetRect.left + offset,
                    transform: 'translateY(-50%)',
                };
            case 'right':
                return {
                    top: targetRect.top + targetRect.height / 2,
                    left: targetRect.right + offset,
                    transform: 'translateY(-50%)',
                };
            default:
                return {
                    top: targetRect.bottom + offset,
                    left: targetRect.left + targetRect.width / 2,
                    transform: 'translateX(-50%)',
                };
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed z-[101] max-w-sm w-full p-4 rounded-xl bg-canvas-elevated border border-brand-indigo/30 shadow-xl"
            style={getPosition()}
        >
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-brand-indigo/20 flex items-center justify-center">
                        <Lightbulb className="h-4 w-4 text-brand-indigo" weight="fill" />
                    </div>
                    <div>
                        <h4 className="font-semibold text-text-primary">{step.title}</h4>
                        <span className="text-xs text-text-tertiary">
                            Step {currentStep + 1} of {totalSteps}
                        </span>
                    </div>
                </div>
                <button onClick={onSkip} className="text-text-tertiary hover:text-text-primary">
                    <X className="h-4 w-4" />
                </button>
            </div>

            {/* Content */}
            <p className="text-sm text-text-secondary mb-4">{step.description}</p>

            {/* Tip */}
            {step.tip && (
                <div className="flex items-start gap-2 p-2 rounded-lg bg-brand-indigo/5 mb-4">
                    <Sparkle className="h-4 w-4 text-brand-indigo flex-shrink-0 mt-0.5" weight="fill" />
                    <p className="text-xs text-brand-indigo">{step.tip}</p>
                </div>
            )}

            {/* Progress Dots */}
            <div className="flex justify-center gap-1 mb-4">
                {Array.from({ length: totalSteps }).map((_, i) => (
                    <div
                        key={i}
                        className={cn(
                            "h-1.5 rounded-full transition-all",
                            i === currentStep ? "w-4 bg-brand-indigo" : "w-1.5 bg-white/20"
                        )}
                    />
                ))}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between">
                <button
                    onClick={onPrev}
                    disabled={isFirst}
                    className={cn(
                        "flex items-center gap-1 text-sm",
                        isFirst ? "text-text-tertiary" : "text-text-secondary hover:text-text-primary"
                    )}
                >
                    <CaretLeft className="h-4 w-4" />
                    Back
                </button>

                <button
                    onClick={isLast ? onComplete : onNext}
                    className="flex items-center gap-1 px-4 py-2 rounded-lg bg-brand-indigo text-white text-sm font-medium hover:bg-brand-indigo/90 transition-colors"
                >
                    {isLast ? (
                        <>
                            <Check className="h-4 w-4" />
                            Got it!
                        </>
                    ) : (
                        <>
                            Next
                            <CaretRight className="h-4 w-4" />
                        </>
                    )}
                </button>
            </div>
        </motion.div>
    );
}

/**
 * Walkthrough Provider
 */
interface WalkthroughProviderProps {
    walkthrough: Walkthrough;
    isActive: boolean;
    onComplete: () => void;
    onSkip: () => void;
    children?: React.ReactNode;
}

export function WalkthroughProvider({
    walkthrough,
    isActive,
    onComplete,
    onSkip,
    children,
}: WalkthroughProviderProps) {
    const [currentStep, setCurrentStep] = React.useState(0);
    const [targetRect, setTargetRect] = React.useState<DOMRect>();

    const step = walkthrough.steps[currentStep];

    // Find target element
    React.useEffect(() => {
        if (!isActive || !step?.targetSelector) {
            setTargetRect(undefined);
            return;
        }

        const target = document.querySelector(step.targetSelector);
        if (target) {
            setTargetRect(target.getBoundingClientRect());
        }
    }, [isActive, step, currentStep]);

    const handleNext = () => {
        if (currentStep < walkthrough.steps.length - 1) {
            setCurrentStep(currentStep + 1);
        }
    };

    const handlePrev = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    const handleComplete = () => {
        setCurrentStep(0);
        onComplete();
    };

    const handleSkip = () => {
        setCurrentStep(0);
        onSkip();
    };

    return (
        <>
            {children}
            <AnimatePresence>
                {isActive && step && (
                    <>
                        <SpotlightOverlay targetRect={targetRect} isVisible={!!step.targetSelector} />
                        <WalkthroughTooltip
                            step={step}
                            currentStep={currentStep}
                            totalSteps={walkthrough.steps.length}
                            targetRect={targetRect}
                            onNext={handleNext}
                            onPrev={handlePrev}
                            onSkip={handleSkip}
                            onComplete={handleComplete}
                        />
                    </>
                )}
            </AnimatePresence>
        </>
    );
}

/**
 * Feature Discovery Card
 */
interface FeatureDiscoveryCardProps {
    tip: FeatureTip;
    onDismiss: () => void;
    onLearnMore?: () => void;
}

export function FeatureDiscoveryCard({ tip, onDismiss, onLearnMore }: FeatureDiscoveryCardProps) {
    const Icon = tip.icon;

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 rounded-xl bg-gradient-to-r from-brand-indigo/20 to-brand-rose/10 border border-brand-indigo/30"
        >
            <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-xl bg-brand-indigo/20 flex items-center justify-center flex-shrink-0">
                    <Icon className="h-5 w-5 text-brand-indigo" weight="fill" />
                </div>
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-text-primary">{tip.title}</h4>
                        <span className="px-1.5 py-0.5 rounded bg-brand-indigo/20 text-brand-indigo text-[10px] font-medium uppercase">
                            New
                        </span>
                    </div>
                    <p className="text-sm text-text-secondary">{tip.description}</p>
                    {onLearnMore && (
                        <button
                            onClick={onLearnMore}
                            className="flex items-center gap-1 text-sm text-brand-indigo hover:underline mt-2"
                        >
                            Learn more
                            <ArrowRight className="h-3 w-3" />
                        </button>
                    )}
                </div>
                <button onClick={onDismiss} className="text-text-tertiary hover:text-text-primary">
                    <X className="h-4 w-4" />
                </button>
            </div>
        </motion.div>
    );
}

/**
 * Contextual Help Button
 */
interface ContextualHelpProps {
    hints: string[];
    className?: string;
}

export function ContextualHelp({ hints, className }: ContextualHelpProps) {
    const [isOpen, setIsOpen] = React.useState(false);
    const [currentHint, setCurrentHint] = React.useState(0);

    return (
        <div className={cn("relative", className)}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "h-8 w-8 rounded-full flex items-center justify-center transition-all",
                    isOpen ? "bg-brand-indigo text-white" : "bg-canvas-surface text-text-secondary hover:text-text-primary"
                )}
            >
                <Question className="h-4 w-4" weight="bold" />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 10 }}
                        className="absolute bottom-full right-0 mb-2 w-64 p-3 rounded-xl bg-canvas-elevated border border-white/10 shadow-xl"
                    >
                        <div className="flex items-center gap-2 mb-2">
                            <Lightbulb className="h-4 w-4 text-brand-indigo" weight="fill" />
                            <span className="text-xs font-medium text-text-primary">Quick Tip</span>
                        </div>
                        <p className="text-sm text-text-secondary">{hints[currentHint]}</p>
                        {hints.length > 1 && (
                            <button
                                onClick={() => setCurrentHint((currentHint + 1) % hints.length)}
                                className="text-xs text-brand-indigo hover:underline mt-2"
                            >
                                Next tip →
                            </button>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

/**
 * Welcome Modal (first-time users)
 */
interface WelcomeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onStartTour: () => void;
    userName?: string;
}

export function WelcomeModal({ isOpen, onClose, onStartTour, userName }: WelcomeModalProps) {
    if (!isOpen) return null;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
        >
            <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="max-w-md w-full mx-4 p-6 rounded-2xl bg-canvas-elevated border border-white/10 shadow-2xl"
            >
                {/* Header */}
                <div className="text-center mb-6">
                    <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-brand-indigo to-brand-rose mx-auto mb-4 flex items-center justify-center">
                        <Compass className="h-8 w-8 text-white" weight="fill" />
                    </div>
                    <h2 className="text-xl font-bold text-text-primary">
                        Welcome{userName ? `, ${userName}` : ''} to Digital Wingmen
                    </h2>
                    <p className="text-text-secondary mt-2">
                        Your AI-powered travel companion. Let's take a quick tour of what's possible.
                    </p>
                </div>

                {/* Features */}
                <div className="space-y-3 mb-6">
                    {[
                        { icon: Brain, label: 'AI learns your preferences' },
                        { icon: Lightning, label: 'Real-time trip monitoring' },
                        { icon: Target, label: 'Personalized recommendations' },
                    ].map(({ icon: Icon, label }) => (
                        <div key={label} className="flex items-center gap-3 p-2 rounded-lg bg-canvas-surface">
                            <Icon className="h-5 w-5 text-brand-indigo" weight="fill" />
                            <span className="text-sm text-text-primary">{label}</span>
                        </div>
                    ))}
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-2 rounded-lg bg-canvas-surface text-text-secondary text-sm font-medium hover:text-text-primary transition-colors"
                    >
                        Skip for now
                    </button>
                    <button
                        onClick={onStartTour}
                        className="flex-1 flex items-center justify-center gap-1 px-4 py-2 rounded-lg bg-brand-indigo text-white text-sm font-medium hover:bg-brand-indigo/90 transition-colors"
                    >
                        Take the tour
                        <ArrowRight className="h-4 w-4" />
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
}

/**
 * Predefined walkthroughs
 */
export const onboardingWalkthrough: Walkthrough = {
    id: 'onboarding',
    name: 'Getting Started',
    trigger: 'first_visit',
    steps: [
        {
            id: 'step-1',
            title: 'Start with a conversation',
            description: 'Tell Digital Wingmen where you want to go or what kind of trip you\'re dreaming of. Our AI understands natural language.',
            position: 'center',
            tip: 'Try: "Plan a week in Tokyo for a foodie who loves hidden gems"',
        },
        {
            id: 'step-2',
            title: 'Discover destinations',
            description: 'Based on your preferences, Digital Wingmen suggests personalized destinations with curated activities.',
            targetSelector: '[data-tour="destinations"]',
            position: 'bottom',
        },
        {
            id: 'step-3',
            title: 'Build your itinerary',
            description: 'Drag activities to your calendar or let AI create a perfect day-by-day plan for you.',
            targetSelector: '[data-tour="calendar"]',
            position: 'left',
        },
        {
            id: 'step-4',
            title: 'Stay informed',
            description: 'Real-time flight status, weather alerts, and proactive notifications keep your trip on track.',
            targetSelector: '[data-tour="alerts"]',
            position: 'bottom',
            tip: 'Digital Wingmen monitors your trip 24/7 and alerts you to any changes',
        },
    ],
};

export const mockFeatureTips: FeatureTip[] = [
    {
        id: 'tip-1',
        feature: 'ai_learning',
        title: 'Digital Wingmen learns from you',
        description: 'The more you plan, the smarter recommendations become. We remember your preferences for future trips.',
        icon: Brain,
    },
    {
        id: 'tip-2',
        feature: 'drag_drop',
        title: 'Drag activities to your calendar',
        description: 'Build the perfect day by dragging POIs directly onto your itinerary timeline.',
        icon: Target,
    },
];
