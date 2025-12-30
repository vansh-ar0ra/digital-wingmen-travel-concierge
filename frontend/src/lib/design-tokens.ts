/**
 * V-OS Design System - TypeScript Design Tokens
 * 
 * This file contains all design tokens as TypeScript constants
 * for use with Framer Motion, dynamic styling, and type-safe theming.
 */

// ============================================
// COLOR TOKENS
// ============================================

export const colors = {
    canvas: {
        base: "#0F0F10",
        surface: "#151516",
        highlight: "#222326",
    },

    text: {
        primary: "#F4F5F8",
        secondary: "#8A8F98",
        tertiary: "#575C66",
    },

    status: {
        error: "#D25E65",
        success: "#46A758",
        warning: "#B8860B",
        info: "#5E6AD2",
    },

    brand: {
        indigo: "#5E6AD2",
        rose: "#A84376",
    },
} as const;

// ============================================
// GRADIENT TOKENS
// ============================================

export const gradients = {
    magic: "linear-gradient(135deg, #5E6AD2 0%, #A84376 100%)",
    magicHover: "linear-gradient(145deg, #6B78E0 0%, #B85084 100%)",
    success: "linear-gradient(135deg, #46A758 0%, #5E6AD2 100%)",
} as const;

// ============================================
// SHADOW TOKENS
// ============================================

export const shadows = {
    sm: "0 1px 2px rgba(0, 0, 0, 0.3)",
    md: "0 4px 12px rgba(0, 0, 0, 0.4)",
    lg: "0 8px 24px rgba(0, 0, 0, 0.5)",
    glow: "0 0 30px rgba(94, 106, 210, 0.4)",
    glowIntense: "0 0 40px rgba(94, 106, 210, 0.6)",
} as const;

// ============================================
// Z-INDEX TOKENS
// ============================================

export const zIndex = {
    base: 0,
    dropdown: 10,
    sticky: 20,
    modal: 30,
    toast: 40,
    cursor: 50,
} as const;

// ============================================
// SPACING TOKENS
// ============================================

export const spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    "2xl": 48,
    "3xl": 64,
} as const;

// ============================================
// BORDER RADIUS TOKENS
// ============================================

export const borderRadius = {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    "2xl": 20,
    full: 9999,
} as const;

// ============================================
// TYPOGRAPHY TOKENS
// ============================================

export const typography = {
    fontFamily: {
        sans: "'Inter', system-ui, sans-serif",
        mono: "'JetBrains Mono', monospace",
    },

    fontSize: {
        xs: 11,
        sm: 13,
        base: 15,
        lg: 18,
        xl: 24,
        "2xl": 32,
        "3xl": 40,
    },

    fontWeight: {
        regular: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
    },

    lineHeight: {
        tight: 1.1,
        normal: 1.5,
        relaxed: 1.625,
    },

    letterSpacing: {
        tighter: "-0.02em",
        normal: "0",
        wide: "0.05em",
    },
} as const;

// ============================================
// ANIMATION TOKENS (Framer Motion)
// ============================================

/**
 * Spring configurations for Framer Motion
 */
export const springs = {
    /**
     * Snappy spring for drops, snaps, layout transitions
     * Fast response, minimal overshoot
     */
    snappy: {
        type: "spring" as const,
        stiffness: 500,
        damping: 30,
        mass: 1,
    },

    /**
     * Smooth spring for modals, drawers
     * Slower, more elegant motion
     */
    smooth: {
        type: "spring" as const,
        stiffness: 200,
        damping: 25,
        mass: 1,
    },

    /**
     * Bouncy spring for celebrations, success states
     * More playful with noticeable overshoot
     */
    bouncy: {
        type: "spring" as const,
        stiffness: 300,
        damping: 15,
        mass: 1,
    },

    /**
     * Stiff spring for micro-interactions
     * Very fast, almost instant
     */
    stiff: {
        type: "spring" as const,
        stiffness: 700,
        damping: 40,
        mass: 1,
    },
} as const;

/**
 * Transition presets for common animation patterns
 */
export const transitions = {
    /** Standard ease-out for micro-interactions */
    micro: {
        duration: 0.15,
        ease: [0.4, 0, 0.2, 1],
    },

    /** Reduced motion fallback */
    reduced: {
        duration: 0.2,
        ease: "linear",
    },

    /** Fade in animation */
    fadeIn: {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: springs.smooth,
    },

    /** Slide up animation */
    slideUp: {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: 10 },
        transition: springs.smooth,
    },

    /** Scale in animation */
    scaleIn: {
        initial: { opacity: 0, scale: 0.95 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.95 },
        transition: springs.snappy,
    },

    /** Warp speed (DNA Quiz completion) */
    warpSpeed: {
        initial: { scale: 1, z: 0 },
        animate: { scale: 0.5, z: 200 },
        exit: { opacity: 0 },
        transition: {
            duration: 0.6,
            ease: [0.4, 0, 1, 1],
        },
    },
} as const;

/**
 * Drag configuration for @dnd-kit
 */
export const dragConfig = {
    /** Activation constraints */
    activation: {
        delay: 100,
        tolerance: 5,
    },

    /** Ghost card transform when dragging */
    ghostCard: {
        scale: 0.95,
        rotate: -2,
        boxShadow: shadows.lg,
    },

    /** Drop animation */
    dropAnimation: {
        duration: 250,
        easing: "cubic-bezier(0.4, 0, 0.2, 1)",
    },
} as const;

// ============================================
// BREAKPOINTS
// ============================================

export const breakpoints = {
    sm: 640,
    md: 768,  // Mobile/Desktop split
    lg: 1024,
    xl: 1280,
    "2xl": 1536,
} as const;

// ============================================
// GLASSMORPHISM
// ============================================

export const glass = {
    background: "rgba(34, 35, 38, 0.8)",
    border: "rgba(255, 255, 255, 0.08)",
    blur: 12,
    blurOmnibar: 24,
} as const;

// ============================================
// AVATAR SIZES
// ============================================

export const avatarSizes = {
    sm: 20,  // Live cursors
    md: 32,  // Chat bubbles
    lg: 48,  // Profile
} as const;

// ============================================
// ICON SIZES
// ============================================

export const iconSizes = {
    inline: 16,
    button: 20,
    feature: 24,
} as const;

// ============================================
// TOAST CONFIGURATION
// ============================================

export const toastConfig = {
    position: {
        desktop: "bottom-right" as const,
        mobile: "top-center" as const,
    },
    maxStack: 3,
    duration: {
        success: 4000,
        info: 4000,
        warning: Infinity, // Requires manual dismiss
        error: Infinity,   // Requires manual dismiss
    },
} as const;

// ============================================
// UNDO CONFIGURATION
// ============================================

export const undoConfig = {
    maxStackSize: 20,
    debounceMs: 500,
} as const;

// ============================================
// CONFLICT DETECTION
// ============================================

export const conflictConfig = {
    /** Debounce time for soft conflict detection */
    debounceMs: 500,

    /** Minimum gap to show "Free Time" block */
    minGapMinutes: 30,

    /** Types of conflicts */
    types: {
        overlap: "overlap",
        travelTime: "travel_time",
        closed: "closed",
        visa: "visa",
    },
} as const;

// ============================================
// TYPE EXPORTS
// ============================================

export type ColorToken = typeof colors;
export type SpringConfig = typeof springs[keyof typeof springs];
export type TransitionPreset = typeof transitions[keyof typeof transitions];
export type Breakpoint = keyof typeof breakpoints;
export type ConflictType = typeof conflictConfig.types[keyof typeof conflictConfig.types];
